from fastapi import APIRouter, HTTPException
from app.models.domain import VoiceCommandRequest, VoiceCommandResponse
from app.agents.graph import copilot_graph
from app.db.session import SessionLocal
from app.models.orm_models import ConversationLogModel

router = APIRouter()

@router.post("/command", response_model=VoiceCommandResponse)
async def process_voice_command(request: VoiceCommandRequest):
    try:
        initial_state = {
            "transcription": request.transcription,
            "driver_id": request.driver_id,
            "driver_speed": request.driver_speed,
            "current_lat": request.current_lat,
            "current_lng": request.current_lng,
            "language": request.language or "en-IN",
            "intent": None,
            "confidence": 1.0,
            "plan": [],
            "current_order": None,
            "reply_text": "",
            "action_type": "INFO",
            "data": None,
            "is_safe_to_interact": True
        }

        # Execute LangGraph Multi-Agent Workflow with Multilingual Parsing
        result = copilot_graph.invoke(initial_state)

        # Log conversation in DB
        db = SessionLocal()
        try:
            log_user = ConversationLogModel(
                driver_id=request.driver_id,
                sender="user",
                text=request.transcription,
                intent=result.get("intent"),
                action_type=result.get("action_type")
            )
            log_bot = ConversationLogModel(
                driver_id=request.driver_id,
                sender="assistant",
                text=result.get("reply_text", ""),
                intent=result.get("intent"),
                action_type=result.get("action_type")
            )
            db.add_all([log_user, log_bot])
            db.commit()
        except Exception:
            db.rollback()
        finally:
            db.close()

        return VoiceCommandResponse(
            reply_text=result.get("reply_text", "I did not catch that. Please repeat."),
            action_type=result.get("action_type", "INFO"),
            language=result.get("language", request.language or "en-IN"),
            currency="INR",
            data={
                "intent": result.get("intent"),
                "confidence": result.get("confidence", 0.98),
                "plan": result.get("plan", []),
                "payload": result.get("data"),
                "is_safe_to_interact": result.get("is_safe_to_interact", True),
                "currency_symbol": "₹"
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/history")
async def get_conversation_history(driver_id: str = "DRV-001"):
    db = SessionLocal()
    try:
        logs = db.query(ConversationLogModel).filter(
            ConversationLogModel.driver_id == driver_id
        ).order_by(ConversationLogModel.id.desc()).limit(20).all()
        return [
            {
                "id": l.id,
                "sender": l.sender,
                "text": l.text,
                "intent": l.intent,
                "action_type": l.action_type,
                "timestamp": l.timestamp.isoformat()
            }
            for l in reversed(logs)
        ]
    finally:
        db.close()
