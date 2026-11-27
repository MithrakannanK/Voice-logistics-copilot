from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from enum import Enum
from datetime import datetime

class OrderStatus(str, Enum):
    PENDING = "pending"
    IN_TRANSIT = "in_transit"
    DELIVERED = "delivered"
    FAILED = "failed"
    CANCELLED = "cancelled"

class Order(BaseModel):
    id: str
    tracking_number: Optional[str] = None
    barcode_data: Optional[str] = None
    customer_name: str
    customer_phone: str
    delivery_address: str
    lat: float = 39.7817
    lng: float = -89.6501
    status: OrderStatus
    items: List[Any] = []
    eta: Optional[str] = "15 mins"
    time_window: Optional[str] = "09:30 - 11:00"
    delivery_notes: Optional[str] = None
    gate_code: Optional[str] = None
    is_fragile: bool = False
    signature_required: bool = False
    proof_of_delivery: Optional[str] = None
    delivered_at: Optional[datetime] = None
    sequence_order: int = 1
    payout_inr: float = 65.0 # Indian Rupees payout per drop
    total_amount_inr: float = 0.0
    payment_type: str = "PREPAID" # PREPAID or COD
    cod_amount_to_collect: float = 0.0
    items_detail: List[Dict[str, Any]] = []

    class Config:
        from_attributes = True

class DriverProfile(BaseModel):
    id: str
    name: str
    phone: str
    email: str
    is_online: bool = True
    vehicle_type: str = "EV Cargo Van"
    battery_level: str = "88%"
    current_lat: float = 39.7817
    current_lng: float = -89.6501
    current_speed_kmph: float = 0.0
    rating: float = 4.95

class DashboardStats(BaseModel):
    driver: DriverProfile
    total_assigned: int
    completed: int
    pending: int
    failed: int
    todays_earnings: float # In Indian Rupees (INR ₹)
    currency: str = "INR"
    currency_symbol: str = "₹"
    vehicle_battery: str
    current_speed: float
    weather: str
    active_order: Optional[Order] = None

class VoiceCommandRequest(BaseModel):
    transcription: str
    driver_id: str = "DRV-001"
    driver_speed: float = 0.0
    current_lat: Optional[float] = None
    current_lng: Optional[float] = None
    language: Optional[str] = "en-IN" # en-IN, ta-IN, hi-IN, te-IN, ml-IN

class VoiceCommandResponse(BaseModel):
    reply_text: str
    action_type: str # NAVIGATE, START_NAV, CALL, UPDATE_SUCCESS, SAFETY_LOCK, SCAN_READY, RAG_INFO, INFO, ERROR
    language: str = "en-IN"
    currency: str = "INR"
    data: Optional[Dict[str, Any]] = None
    audio_url: Optional[str] = None

class BarcodeScanRequest(BaseModel):
    barcode: str
    order_id: Optional[str] = None
    driver_id: str = "DRV-001"

class BarcodeScanResponse(BaseModel):
    verified: bool
    order_id: Optional[str] = None
    customer_name: Optional[str] = None
    delivery_address: Optional[str] = None
    status: str
    message: str

class RouteOptimizationRequest(BaseModel):
    driver_id: str = "DRV-001"
    start_lat: float = 39.7817
    start_lng: float = -89.6501
    consider_traffic: bool = True

class RouteStep(BaseModel):
    order_id: str
    stop_number: int
    customer_name: str
    address: str
    distance_km: float
    estimated_mins: int
    lat: float
    lng: float

class RouteOptimizationResponse(BaseModel):
    total_stops: int
    total_distance_km: float
    total_duration_mins: int
    route_steps: List[RouteStep]
    optimization_method: str
