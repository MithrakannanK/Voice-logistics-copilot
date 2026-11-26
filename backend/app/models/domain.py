from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from enum import Enum

class OrderStatus(str, Enum):
    PENDING = "pending"
    IN_TRANSIT = "in_transit"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"
    FAILED = "failed"

class Order(BaseModel):
    id: str
    customer_name: str
    customer_phone: str
    delivery_address: str
    status: OrderStatus
    items: List[str]
    eta: Optional[str] = None
    
class DriverStatus(BaseModel):
    driver_id: str
    is_active: bool
    current_location: Optional[str] = None
    speed_kmph: float = 0.0

class VoiceCommandRequest(BaseModel):
    transcription: str
    driver_id: str
    
class VoiceCommandResponse(BaseModel):
    reply_text: str
    action_type: str # e.g., "NAVIGATE", "CALL", "UPDATE_STATUS", "INFO"
    data: Optional[Dict[str, Any]] = None
    audio_url: Optional[str] = None
