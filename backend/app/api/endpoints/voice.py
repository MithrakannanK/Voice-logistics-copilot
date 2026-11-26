from fastapi import APIRouter, HTTPException
from app.models.domain import VoiceCommandRequest, VoiceCommandResponse
from app.agents.graph import copilot_graph

router = APIRouter()

@router.post("/command", response_model=VoiceCommandResponse)
async def process_voice_command(request: VoiceCommandRequest):
    try:
        initial_state = {
            "transcription": request.transcription,
            "driver_speed": 0.0,
        }
        
        # Run LangGraph
        result = copilot_graph.invoke(initial_state)
        
        current_order = result.get("current_order")
        order_id = current_order.id if current_order else None
        
        return VoiceCommandResponse(
            reply_text=result.get("reply_text", "I did not understand that."),
            action_type=result.get("action_type", "INFO"),
            data={
                "intent": result.get("intent"), 
                "order_id": order_id,
                "plan": result.get("plan")
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
