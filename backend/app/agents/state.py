from typing import TypedDict, List, Optional, Any, Dict
from app.models.domain import Order

class CopilotState(TypedDict):
    transcription: str                # Voice or text input transcription
    driver_id: str                    # Current driver identifier
    driver_speed: float               # Current vehicle speed (km/h)
    current_lat: Optional[float]      # Current GPS latitude
    current_lng: Optional[float]      # Current GPS longitude
    language: str                     # Language locale: en-IN, ta-IN (Tamil), hi-IN (Hindi), te-IN (Telugu), ml-IN (Malayalam)
    intent: Optional[str]             # Classified driver intent
    confidence: float                 # Intent recognition confidence
    plan: List[str]                   # Multi-agent action workflow execution plan
    current_order: Optional[Order]    # Contextual order for current operation
    reply_text: str                   # Spoken / displayed natural language response
    action_type: str                  # Frontend action trigger (NAVIGATE, CALL, SCAN_READY, etc.)
    data: Optional[Dict[str, Any]]    # Structured payload for frontend or mobile consumption
    is_safe_to_interact: bool         # Driving safety status based on speed limit threshold
