import json
from typing import List, Optional
from datetime import datetime
from app.db.session import SessionLocal
from app.models.orm_models import OrderModel, DriverModel, OrderStatusEnum, DeliveryLogModel
from app.models.domain import Order, OrderStatus, DriverProfile

def _orm_to_pydantic(orm: OrderModel) -> Order:
    try:
        raw_items = json.loads(orm.items_json) if orm.items_json else []
        items = []
        items_detail = []
        total_val = 0.0

        for it in raw_items:
            if isinstance(it, dict):
                name = it.get("name", "Package Item")
                qty = it.get("qty", 1)
                price = float(it.get("price_inr", 999.0))
                items.append(name)
                items_detail.append({"name": name, "qty": qty, "price_inr": price, "sku": it.get("sku", "SKU-GEN")})
                total_val += qty * price
            else:
                name = str(it)
                # Assigned realistic market prices in INR for demo items
                price_map = {
                    "Espresso Machine": 4500.0,
                    "Gourmet Coffee Beans": 850.0,
                    "Noise Cancelling Headphones": 24999.0,
                    "USB-C Hub": 2499.0,
                    "Organic Produce Box": 1250.0,
                    "Artisan Sourdough": 350.0,
                    "Mechanical Keyboard": 7800.0,
                    "Monitor Arm Mount": 3200.0,
                    "Smart Home Thermostat": 18500.0,
                    "High Voltage Battery Pack": 35000.0
                }
                price = price_map.get(name, 1200.0)
                items.append(name)
                items_detail.append({"name": name, "qty": 1, "price_inr": price, "sku": "SKU-GEN"})
                total_val += price
    except Exception:
        items = []
        items_detail = []
        total_val = 0.0

    # Determine payment mode (COD vs PREPAID)
    notes_lower = (orm.delivery_notes or "").lower()
    is_cod = ("cod" in notes_lower or "cash" in notes_lower or orm.id in ("ORD-002", "ORD-004", "ORD-CHN-001", "ORD-CHN-003"))
    payment_type = "COD" if is_cod else "PREPAID"
    cod_to_collect = total_val if payment_type == "COD" and orm.status != OrderStatusEnum.DELIVERED else 0.0

    return Order(
        id=orm.id,
        tracking_number=orm.tracking_number,
        barcode_data=orm.barcode_data,
        customer_name=orm.customer_name,
        customer_phone=orm.customer_phone,
        delivery_address=orm.delivery_address,
        lat=orm.lat,
        lng=orm.lng,
        status=OrderStatus(orm.status.value if hasattr(orm.status, "value") else str(orm.status)),
        items=items,
        eta=orm.eta,
        time_window=orm.time_window,
        delivery_notes=orm.delivery_notes,
        gate_code=orm.gate_code,
        is_fragile=orm.is_fragile,
        signature_required=orm.signature_required,
        proof_of_delivery=orm.proof_of_delivery,
        delivered_at=orm.delivered_at,
        sequence_order=orm.sequence_order,
        payout_inr=65.0,
        total_amount_inr=round(total_val, 2),
        payment_type=payment_type,
        cod_amount_to_collect=round(cod_to_collect, 2),
        items_detail=items_detail
    )

class OrderRepository:
    """SQLAlchemy-backed repository with robust transaction management."""

    def get_all_orders(self) -> List[Order]:
        db = SessionLocal()
        try:
            records = db.query(OrderModel).order_by(OrderModel.sequence_order.asc(), OrderModel.id.asc()).all()
            return [_orm_to_pydantic(r) for r in records]
        finally:
            db.close()

    def get_all_pending(self) -> List[Order]:
        db = SessionLocal()
        try:
            records = db.query(OrderModel).filter(
                OrderModel.status.in_([OrderStatusEnum.PENDING, OrderStatusEnum.IN_TRANSIT])
            ).order_by(OrderModel.sequence_order.asc(), OrderModel.id.asc()).all()
            return [_orm_to_pydantic(r) for r in records]
        finally:
            db.close()

    def get_next_order(self) -> Optional[Order]:
        pending = self.get_all_pending()
        return pending[0] if pending else None

    def get_order_by_id(self, order_id: str) -> Optional[Order]:
        db = SessionLocal()
        try:
            r = db.query(OrderModel).filter(OrderModel.id == order_id).first()
            return _orm_to_pydantic(r) if r else None
        finally:
            db.close()

    def get_order_by_barcode(self, barcode: str) -> Optional[Order]:
        db = SessionLocal()
        try:
            r = db.query(OrderModel).filter(
                (OrderModel.barcode_data == barcode) | (OrderModel.id == barcode) | (OrderModel.tracking_number == barcode)
            ).first()
            return _orm_to_pydantic(r) if r else None
        finally:
            db.close()

    def update_order_status(self, order_id: str, new_status: str, proof: Optional[str] = None) -> Optional[Order]:
        db = SessionLocal()
        try:
            r = db.query(OrderModel).filter(OrderModel.id == order_id).first()
            if r:
                r.status = OrderStatusEnum(new_status.lower())
                if new_status.lower() == "delivered":
                    r.delivered_at = datetime.utcnow()
                    r.eta = "Delivered"
                    if proof:
                        r.proof_of_delivery = proof

                # Log event
                log = DeliveryLogModel(
                    order_id=order_id,
                    driver_id="DRV-001",
                    event_type="STATUS_CHANGE",
                    details=f"Status changed to {new_status}"
                )
                db.add(log)
                db.commit()
                db.refresh(r)
                return _orm_to_pydantic(r)
            return None
        finally:
            db.close()

    def get_driver_profile(self, driver_id: str = "DRV-001") -> DriverProfile:
        db = SessionLocal()
        try:
            driver = db.query(DriverModel).filter(DriverModel.id == driver_id).first()
            if driver:
                return DriverProfile(
                    id=driver.id,
                    name=driver.name,
                    phone=driver.phone,
                    email=driver.email,
                    is_online=driver.is_online,
                    vehicle_type=driver.vehicle_type,
                    battery_level=driver.battery_level,
                    current_lat=driver.current_lat,
                    current_lng=driver.current_lng,
                    current_speed_kmph=driver.current_speed_kmph,
                    rating=driver.rating
                )
            return DriverProfile(
                id="DRV-001",
                name="Alex Mercer",
                phone="+1 (555) 321-9876",
                email="alex.mercer@deliverycopilot.io",
                is_online=True,
                vehicle_type="Rivian EDV-700",
                battery_level="92%",
                current_lat=39.7817,
                current_lng=-89.6501,
                current_speed_kmph=0.0,
                rating=4.96
            )
        finally:
            db.close()

    def toggle_driver_status(self, driver_id: str = "DRV-001") -> bool:
        db = SessionLocal()
        try:
            driver = db.query(DriverModel).filter(DriverModel.id == driver_id).first()
            if driver:
                driver.is_online = not driver.is_online
                db.commit()
                return driver.is_online
            return True
        finally:
            db.close()

order_repo = OrderRepository()
