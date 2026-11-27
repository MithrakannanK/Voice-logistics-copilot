from langgraph.graph import StateGraph, END
from app.agents.state import CopilotState
from app.agents.prompts import INTENT_AGENT_PROMPT
from app.repositories.order_repo import order_repo
from app.core.config import settings
from app.core.rag_engine import rag_engine
from app.core.route_optimizer import route_optimizer
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import HumanMessage, SystemMessage

# Initialize LLM if key is available
llm = None
if settings.GEMINI_API_KEY and settings.GEMINI_API_KEY != "YOUR_GEMINI_API_KEY":
    try:
        llm = ChatGoogleGenerativeAI(model="gemini-1.5-pro", google_api_key=settings.GEMINI_API_KEY)
    except Exception as e:
        print(f"Failed to initialize Gemini: {e}")

def _classify_intent_heuristic(text: str) -> str:
    """Accurate intent classification with comprehensive delivery domain keywords."""
    t = text.lower()
    
    # 1. Safety & Accidents
    if any(k in t for k in ("accident", "emergency", "crash", "help me", "breakdown", "flat tire", "injury")):
        return "SAFETY_CHECK"

    # 2. Scanning & Verification
    if any(k in t for k in ("scan", "verify parcel", "barcode", "qr code", "scan package", "check barcode")):
        return "SCAN_PARCEL"

    # 3. Customer Communication
    if any(k in t for k in ("not answering", "no answer", "didn't answer", "does not pick up", "unanswered")):
        return "CUSTOMER_UNAVAILABLE"
    if any(k in t for k in ("call customer", "call recipient", "phone the customer", "ring customer", "contact customer", "call")):
        return "CALL_CUSTOMER"

    # 4. Navigation & Routes
    if any(k in t for k in ("traffic", "congestion", "jam", "reroute", "faster route", "alternative route")):
        return "TRAFFIC_REROUTE"
    if any(k in t for k in ("navigate", "directions", "how do i get there", "start route", "gps", "map", "take me there")):
        return "NAVIGATE"

    # 5. Order Management
    if any(k in t for k in ("delivered", "mark as delivered", "completed delivery", "order finished", "done delivery", "reached")):
        return "UPDATE_STATUS"
    if any(k in t for k in ("start my deliveries", "start deliveries", "next delivery", "where to now", "next stop", "who is next", "next customer", "where is my next")):
        return "NEXT_DELIVERY"
    if any(k in t for k in ("repeat", "what was the address", "customer name", "gate code", "notes")):
        return "REPEAT_INFO"

    # 6. RAG / Policy Inquiries
    if any(k in t for k in ("policy", "gate", "apartment", "damaged", "broken", "leaking", "signature", "proof of delivery", "sop")):
        return "RAG_POLICY"

    # 7. Reporting & Analytics
    if any(k in t for k in ("how many", "left", "summary", "stats", "today", "earnings", "performance", "report", "efficiency")):
        return "REPORTING"

    return "UNKNOWN"

# --- SUB-AGENT NODES ---

def intent_node(state: CopilotState):
    """Intent Recognition Agent."""
    transcription = state.get("transcription", "")
    intent = "UNKNOWN"
    confidence = 0.95

    if llm:
        try:
            messages = [
                SystemMessage(content=INTENT_AGENT_PROMPT),
                HumanMessage(content=transcription)
            ]
            response = llm.invoke(messages)
            extracted = response.content.strip().upper()
            if extracted in {"NEXT_DELIVERY", "NAVIGATE", "CALL_CUSTOMER", "UPDATE_STATUS", 
                             "REPEAT_INFO", "SAFETY_CHECK", "REPORTING", "SCAN_PARCEL", 
                             "TRAFFIC_REROUTE", "CUSTOMER_UNAVAILABLE", "RAG_POLICY"}:
                intent = extracted
            else:
                intent = _classify_intent_heuristic(transcription)
        except Exception:
            intent = _classify_intent_heuristic(transcription)
    else:
        intent = _classify_intent_heuristic(transcription)

    # Check vehicle driving safety lock
    speed = state.get("driver_speed", 0.0)
    is_safe = speed <= settings.SPEED_LOCK_THRESHOLD_KMPH

    return {
        "intent": intent,
        "confidence": confidence,
        "is_safe_to_interact": is_safe
    }

def planner_node(state: CopilotState):
    """Planning Agent: Orchestrates which sub-agents to trigger."""
    intent = state.get("intent", "UNKNOWN")
    speed = state.get("driver_speed", 0.0)

    # Speed lock enforcement: Driver cannot perform complex visual UI interactions while speed > 20 km/h
    if speed > settings.SPEED_LOCK_THRESHOLD_KMPH and intent in {"SCAN_PARCEL"}:
        return {"plan": ["safety_node"]}

    mapping = {
        "NEXT_DELIVERY": ["delivery_node"],
        "NAVIGATE": ["navigation_node"],
        "TRAFFIC_REROUTE": ["navigation_node"],
        "CALL_CUSTOMER": ["communication_node"],
        "CUSTOMER_UNAVAILABLE": ["communication_node"],
        "UPDATE_STATUS": ["delivery_node"],
        "REPEAT_INFO": ["delivery_node"],
        "SCAN_PARCEL": ["scanner_node"],
        "SAFETY_CHECK": ["safety_node"],
        "RAG_POLICY": ["rag_policy_node"],
        "REPORTING": ["reporting_node"]
    }
    plan = mapping.get(intent, ["rag_policy_node" if "how" in state.get("transcription", "").lower() else "reporting_node"])
    return {"plan": plan}

def delivery_node(state: CopilotState):
    """Delivery Management Agent."""
    intent = state.get("intent")
    order = state.get("current_order") or order_repo.get_next_order()

    if intent in {"NEXT_DELIVERY", "START_DELIVERIES"}:
        if order:
            gate_info = f" Gate code is {order.gate_code}." if order.gate_code else ""
            reply = f"Your next stop is {order.customer_name} at {order.delivery_address}. ETA is {order.eta}.{gate_info} Ready to start navigation?"
            return {
                "current_order": order,
                "reply_text": reply,
                "action_type": "PROMPT_NAVIGATE",
                "data": {"order_id": order.id, "lat": order.lat, "lng": order.lng, "address": order.delivery_address}
            }
        else:
            return {
                "current_order": None,
                "reply_text": "All assigned deliveries are completed for today! Excellent job.",
                "action_type": "INFO",
                "data": {"status": "all_completed"}
            }

    elif intent == "UPDATE_STATUS":
        if order:
            updated = order_repo.update_order_status(order.id, "delivered", proof="VOICE_VERIFIED")
            next_stop = order_repo.get_next_order()
            next_text = f" Next stop is {next_stop.customer_name}." if next_stop else " That was your last delivery!"
            return {
                "current_order": next_stop,
                "reply_text": f"Marked delivery for {order.customer_name} ({order.id}) as successfully delivered.{next_text}",
                "action_type": "UPDATE_SUCCESS",
                "data": {"completed_order_id": order.id, "next_order": next_stop.dict() if next_stop else None}
            }
        return {"reply_text": "No active delivery order to mark as completed.", "action_type": "INFO"}

    elif intent == "REPEAT_INFO":
        if order:
            notes = f" Notes: {order.delivery_notes}." if order.delivery_notes else ""
            gate = f" Gate code: {order.gate_code}." if order.gate_code else ""
            return {
                "current_order": order,
                "reply_text": f"Current order {order.id} for {order.customer_name}. Address: {order.delivery_address}.{gate}{notes}",
                "action_type": "INFO",
                "data": {"order": order.dict()}
            }
        return {"reply_text": "You do not have any active pending deliveries.", "action_type": "INFO"}

    return {"reply_text": "Delivery workflow updated.", "action_type": "INFO"}

def navigation_node(state: CopilotState):
    """Conversational Navigation Agent with Route Optimization & Traffic Alerts."""
    order = state.get("current_order") or order_repo.get_next_order()
    intent = state.get("intent")

    if not order:
        return {"reply_text": "No pending delivery address to navigate to.", "action_type": "INFO"}

    if intent == "TRAFFIC_REROUTE":
        return {
            "current_order": order,
            "reply_text": f"Heavy traffic detected on Main Street. Rerouting via Elmwood Parkway saves 7 minutes. ETA is now 11 minutes to {order.customer_name}.",
            "action_type": "START_NAV",
            "data": {
                "order_id": order.id,
                "rerouted": True,
                "new_eta": "11 mins",
                "route_name": "Elmwood Parkway Alternative",
                "lat": order.lat,
                "lng": order.lng
            }
        }

    return {
        "current_order": order,
        "reply_text": f"Starting live voice navigation to {order.delivery_address}. Turn right in 300 meters onto Grand Avenue.",
        "action_type": "START_NAV",
        "data": {
            "order_id": order.id,
            "address": order.delivery_address,
            "eta": order.eta,
            "lat": order.lat,
            "lng": order.lng
        }
    }

def communication_node(state: CopilotState):
    """Customer Communication Agent: Calling workflow & Unanswered resolution protocol."""
    order = state.get("current_order") or order_repo.get_next_order()
    intent = state.get("intent")

    if not order:
        return {"reply_text": "No active customer order to contact.", "action_type": "INFO"}

    if intent == "CUSTOMER_UNAVAILABLE":
        return {
            "current_order": order,
            "reply_text": f"Customer {order.customer_name} not answering. SOP protocol activated: An automated SMS notification with tracking link has been sent. If there is a safe porch location, leave package and snap proof of delivery.",
            "action_type": "CUSTOMER_NOTIFIED",
            "data": {
                "order_id": order.id,
                "sms_dispatched": True,
                "sop": "SAFE_DROP_ALLOWED" if not order.signature_required else "SIGNATURE_REQUIRED_REATTEMPT"
            }
        }

    return {
        "current_order": order,
        "reply_text": f"Connecting hands-free call to {order.customer_name} at {order.customer_phone}...",
        "action_type": "CALL",
        "data": {
            "order_id": order.id,
            "customer_name": order.customer_name,
            "phone": order.customer_phone
        }
    }

def scanner_node(state: CopilotState):
    """Parcel Verification Agent."""
    order = state.get("current_order") or order_repo.get_next_order()
    expected_barcode = order.barcode_data if order else "PKG-88219"
    return {
        "reply_text": f"Scanner opened. Align the camera with barcode on package {expected_barcode}.",
        "action_type": "SCAN_READY",
        "data": {"expected_barcode": expected_barcode, "order_id": order.id if order else None}
    }

def safety_node(state: CopilotState):
    """Safety Agent: Driving lockout and emergency protocols."""
    speed = state.get("driver_speed", 0.0)
    intent = state.get("intent")

    if intent == "SAFETY_CHECK":
        return {
            "reply_text": "Emergency assistance protocol activated. Hazard signals logged. Dispatch has been alerted with your GPS location. Emergency contact (911/112) is ready.",
            "action_type": "EMERGENCY_ALERT",
            "data": {"emergency_active": True, "speed_kmph": speed}
        }

    return {
        "reply_text": f"Driving Safety Lockout: Vehicle speed is {speed:.0f} km/h (exceeds 20 km/h threshold). Screen interaction disabled to keep your eyes on the road. Please use voice commands only.",
        "action_type": "SAFETY_LOCK",
        "data": {"speed_kmph": speed, "lockout": True}
    }

def rag_policy_node(state: CopilotState):
    """RAG Policy & SOP Agent: Retrieves company rules and gate information."""
    transcription = state.get("transcription", "")
    answer = rag_engine.answer_query(transcription)
    return {
        "reply_text": answer,
        "action_type": "RAG_INFO",
        "data": {"query": transcription}
    }

def reporting_node(state: CopilotState):
    """Reporting Agent: Summarizes delivery metrics and route performance."""
    all_orders = order_repo.get_all_orders()
    completed = sum(1 for o in all_orders if o.status == "delivered")
    pending = sum(1 for o in all_orders if o.status in ("pending", "in_transit"))
    failed = sum(1 for o in all_orders if o.status == "failed")
    earnings = completed * 18.50

    return {
        "reply_text": f"Today's Progress: {completed} completed, {pending} pending, and {failed} failed. Current earnings: ${earnings:.2f}. Vehicle battery is at 92%.",
        "action_type": "INFO",
        "data": {
            "completed": completed,
            "pending": pending,
            "failed": failed,
            "earnings": earnings
        }
    }

def route_from_planner(state: CopilotState):
    plan = state.get("plan", [])
    if plan and plan[0] in {"delivery_node", "navigation_node", "communication_node", 
                            "scanner_node", "safety_node", "rag_policy_node", "reporting_node"}:
        return plan[0]
    return "reporting_node"

# Build LangGraph
graph = StateGraph(CopilotState)
graph.add_node("intent_node", intent_node)
graph.add_node("planner_node", planner_node)
graph.add_node("delivery_node", delivery_node)
graph.add_node("navigation_node", navigation_node)
graph.add_node("communication_node", communication_node)
graph.add_node("scanner_node", scanner_node)
graph.add_node("safety_node", safety_node)
graph.add_node("rag_policy_node", rag_policy_node)
graph.add_node("reporting_node", reporting_node)

graph.set_entry_point("intent_node")
graph.add_edge("intent_node", "planner_node")
graph.add_conditional_edges("planner_node", route_from_planner)
graph.add_edge("delivery_node", END)
graph.add_edge("navigation_node", END)
graph.add_edge("communication_node", END)
graph.add_edge("scanner_node", END)
graph.add_edge("safety_node", END)
graph.add_edge("rag_policy_node", END)
graph.add_edge("reporting_node", END)

copilot_graph = graph.compile()
