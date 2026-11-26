from langgraph.graph import StateGraph, END
from app.agents.state import CopilotState
from app.agents.prompts import INTENT_AGENT_PROMPT
from app.models.domain import OrderStatus
from app.repositories.order_repo import order_repo
from app.core.config import settings
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage, SystemMessage

# Initialize LLM if key is available
llm = None
if settings.GEMINI_API_KEY and settings.GEMINI_API_KEY != "YOUR_GEMINI_API_KEY":
    try:
        llm = ChatGoogleGenerativeAI(model="gemini-1.5-pro", google_api_key=settings.GEMINI_API_KEY)
    except Exception as e:
        print(f"Failed to initialize Gemini: {e}")

def _fallback_intent(transcription: str) -> str:
    """Classify driver command keywords when Gemini API key is not configured."""
    text = transcription.lower()
    if any(k in text for k in ("how many", "left", "summary", "stats", "earnings", "report")):
        return "REPORTING"
    if any(k in text for k in ("help", "accident", "emergency", "safety")):
        return "SAFETY_CHECK"
    if any(k in text for k in ("next", "where to", "next order", "next stop")):
        return "NEXT_DELIVERY"
    if any(k in text for k in ("navigate", "route", "directions", "map")):
        return "NAVIGATE"
    if any(k in text for k in ("call", "phone", "ring", "contact")):
        return "CALL_CUSTOMER"
    if any(k in text for k in ("delivered", "completed", "done", "cancel", "mark")):
        return "UPDATE_STATUS"
    if any(k in text for k in ("repeat", "address", "name again", "what was")):
        return "REPEAT_INFO"
    return "UNKNOWN"

def intent_node(state: CopilotState):
    transcription = state.get("transcription", "")
    intent = "UNKNOWN"
    
    if llm:
        try:
            messages = [
                SystemMessage(content=INTENT_AGENT_PROMPT),
                HumanMessage(content=transcription)
            ]
            response = llm.invoke(messages)
            intent = response.content.strip()
        except Exception:
            intent = _fallback_intent(transcription)
    else:
        intent = _fallback_intent(transcription)
    
    return {"intent": intent}

def planner_node(state: CopilotState):
    intent = state.get("intent", "UNKNOWN")
    
    if intent == "NEXT_DELIVERY":
        plan = ["delivery_node"]
    elif intent == "REPEAT_INFO":
        plan = ["delivery_node"]
    elif intent == "NAVIGATE":
        plan = ["navigation_node"]
    elif intent == "CALL_CUSTOMER":
        plan = ["communication_node"]
    elif intent == "UPDATE_STATUS":
        plan = ["delivery_node"]
    elif intent == "SAFETY_CHECK":
        plan = ["safety_node"]
    else:
        plan = ["reporting_node"]
        
    return {"plan": plan}

def delivery_node(state: CopilotState):
    intent = state.get("intent")
    next_order = order_repo.get_next_order()
    
    reply_text = state.get("reply_text", "")
    action = state.get("action_type", "INFO")
    
    if intent == "NEXT_DELIVERY":
        if next_order:
            reply_text = f"Your next delivery is to {next_order.customer_name} at {next_order.delivery_address}. Should I start navigation?"
            action = "PROMPT_NAVIGATE"
        else:
            reply_text = "You have no pending deliveries."
            action = "INFO"
    elif intent == "REPEAT_INFO":
        if next_order:
            reply_text = f"Current stop is {next_order.customer_name} at {next_order.delivery_address}."
            action = "INFO"
        else:
            reply_text = "There is no active pending order right now."
            action = "INFO"
    elif intent == "UPDATE_STATUS":
        if next_order:
            order_repo.update_order_status(next_order.id, OrderStatus.DELIVERED)
            reply_text = f"Marked order {next_order.id} for {next_order.customer_name} as delivered."
            action = "UPDATE_SUCCESS"
        else:
            reply_text = "No active order to update."
            action = "INFO"
            
    return {"current_order": next_order, "reply_text": reply_text, "action_type": action}

def navigation_node(state: CopilotState):
    order = state.get("current_order") or order_repo.get_next_order()
    if order:
        return {
            "current_order": order,
            "reply_text": f"Starting navigation to {order.delivery_address} for {order.customer_name}.",
            "action_type": "START_NAV",
        }
    return {
        "reply_text": "No pending delivery address to navigate to.",
        "action_type": "INFO",
    }

def communication_node(state: CopilotState):
    order = state.get("current_order") or order_repo.get_next_order()
    if order:
        return {
            "current_order": order,
            "reply_text": f"Calling {order.customer_name} at {order.customer_phone}.",
            "action_type": "CALL",
        }
    return {
        "reply_text": "There is no pending customer to call.",
        "action_type": "INFO",
    }

def safety_node(state: CopilotState):
    speed = state.get("driver_speed", 0.0)
    if speed > 20.0:
        return {
            "reply_text": "Safety alert: keep your eyes on the road. Manual screen interaction is disabled while driving.",
            "action_type": "SAFETY_LOCK",
        }
    return {
        "reply_text": "If this is an emergency, please pull over safely. Emergency assistance options are ready.",
        "action_type": "SAFETY_INFO",
    }

def reporting_node(state: CopilotState):
    intent = state.get("intent")
    if intent == "REPORTING":
        orders = list(order_repo.orders.values())
        completed = sum(1 for o in orders if o.status == OrderStatus.DELIVERED)
        pending = sum(1 for o in orders if o.status == OrderStatus.PENDING)
        return {
            "reply_text": f"You have {completed} completed and {pending} pending deliveries today. Estimated earnings: ${completed * 15:.2f}.",
            "action_type": "INFO",
        }
    return {
        "reply_text": "Try asking for your next delivery, starting navigation, calling the customer, marking an order delivered, or checking today's summary.",
        "action_type": "INFO",
    }

def route_from_planner(state: CopilotState):
    plan = state.get("plan", [])
    if plan and plan[0] in {"delivery_node", "navigation_node", "communication_node", "safety_node", "reporting_node"}:
        return plan[0]
    return "reporting_node"

# Build Graph
graph = StateGraph(CopilotState)
graph.add_node("intent_node", intent_node)
graph.add_node("planner_node", planner_node)
graph.add_node("delivery_node", delivery_node)
graph.add_node("navigation_node", navigation_node)
graph.add_node("communication_node", communication_node)
graph.add_node("safety_node", safety_node)
graph.add_node("reporting_node", reporting_node)

graph.set_entry_point("intent_node")
graph.add_edge("intent_node", "planner_node")
graph.add_conditional_edges("planner_node", route_from_planner)
graph.add_edge("delivery_node", END)
graph.add_edge("navigation_node", END)
graph.add_edge("communication_node", END)
graph.add_edge("safety_node", END)
graph.add_edge("reporting_node", END)

copilot_graph = graph.compile()
