from typing import TypedDict, List, Optional, Any
from app.models.domain import Order

class CopilotState(TypedDict):
    transcription: str          # Original voice input
    intent: Optional[str]       # Classified intent
    plan: List[str]             # List of agent actions
    current_order: Optional[Order] # Current order in context
    driver_speed: float         # Driver's current speed
    reply_text: str             # Final text to be spoken to the driver
    action_type: str            # UI action to trigger (e.g., "NAVIGATE")
    data: Optional[dict]        # Extra payload (e.g., coords, order details)
