from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, Text, Enum as SQLEnum, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from app.db.session import Base

class OrderStatusEnum(str, enum.Enum):
    PENDING = "pending"
    IN_TRANSIT = "in_transit"
    DELIVERED = "delivered"
    FAILED = "failed"
    CANCELLED = "cancelled"

class DriverModel(Base):
    __tablename__ = "drivers"

    id = Column(String(50), primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    phone = Column(String(30), nullable=False)
    email = Column(String(100), unique=True, index=True)
    is_online = Column(Boolean, default=True)
    vehicle_type = Column(String(50), default="EV Cargo Van")
    battery_level = Column(String(20), default="88%")
    current_lat = Column(Float, default=39.7817)
    current_lng = Column(Float, default=-89.6501)
    current_speed_kmph = Column(Float, default=0.0)
    rating = Column(Float, default=4.95)
    created_at = Column(DateTime, default=datetime.utcnow)

class OrderModel(Base):
    __tablename__ = "orders"

    id = Column(String(50), primary_key=True, index=True) # e.g. ORD-001
    tracking_number = Column(String(50), unique=True, index=True) # e.g. TRK-98214
    barcode_data = Column(String(100), index=True) # e.g. PKG-88219
    customer_name = Column(String(100), nullable=False)
    customer_phone = Column(String(30), nullable=False)
    delivery_address = Column(String(255), nullable=False)
    lat = Column(Float, nullable=False)
    lng = Column(Float, nullable=False)
    status = Column(SQLEnum(OrderStatusEnum), default=OrderStatusEnum.PENDING, index=True)
    items_json = Column(Text, default="[]") # JSON list of items
    eta = Column(String(50), default="15 mins")
    time_window = Column(String(50), default="09:00 - 11:00")
    delivery_notes = Column(Text, default="")
    gate_code = Column(String(30), default="")
    is_fragile = Column(Boolean, default=False)
    signature_required = Column(Boolean, default=False)
    proof_of_delivery = Column(String(255), nullable=True)
    delivered_at = Column(DateTime, nullable=True)
    driver_id = Column(String(50), ForeignKey("drivers.id"), nullable=True)
    sequence_order = Column(Integer, default=1)
    created_at = Column(DateTime, default=datetime.utcnow)

class DeliveryLogModel(Base):
    __tablename__ = "delivery_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    order_id = Column(String(50), index=True)
    driver_id = Column(String(50), index=True)
    event_type = Column(String(50)) # STATUS_CHANGE, VOICE_COMMAND, SCAN_VERIFIED, CALL_ATTEMPT, REROUTE
    details = Column(Text)
    timestamp = Column(DateTime, default=datetime.utcnow)

class ConversationLogModel(Base):
    __tablename__ = "conversation_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    driver_id = Column(String(50), index=True)
    sender = Column(String(20)) # user, assistant
    text = Column(Text, nullable=False)
    intent = Column(String(50), nullable=True)
    action_type = Column(String(50), nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

class PolicyDocumentModel(Base):
    __tablename__ = "policy_documents"

    id = Column(Integer, primary_key=True, autoincrement=True)
    category = Column(String(50), index=True) # SAFETY, UNATTENDED_DELIVERY, DAMAGED_GOODS, GATED_COMMUNITY
    title = Column(String(150), nullable=False)
    content = Column(Text, nullable=False)
    keywords = Column(String(255))
