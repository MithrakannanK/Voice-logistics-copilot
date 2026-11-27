import json
from datetime import datetime
from app.db.session import engine, Base, SessionLocal
from app.models.orm_models import DriverModel, OrderModel, OrderStatusEnum, PolicyDocumentModel
from app.core.rag_engine import rag_engine

def init_db():
    # Create all tables in SQLite / PostgreSQL
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # 1. Seed Driver if not exists
        driver = db.query(DriverModel).filter(DriverModel.id == "DRV-001").first()
        if not driver:
            driver = DriverModel(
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
            db.add(driver)

        # 2. Seed Orders if empty
        if db.query(OrderModel).count() == 0:
            mock_orders = [
                OrderModel(
                    id="ORD-001",
                    tracking_number="TRK-982141",
                    barcode_data="PKG-88219",
                    customer_name="Alice Smith",
                    customer_phone="+15551234567",
                    delivery_address="123 Main St, Downtown Springfield",
                    lat=39.7825,
                    lng=-89.6482,
                    status=OrderStatusEnum.PENDING,
                    items_json=json.dumps(["Espresso Machine", "Gourmet Coffee Beans"]),
                    eta="8 mins",
                    time_window="09:30 - 10:15",
                    delivery_notes="Deliver to front porch. Ring bell once.",
                    gate_code="4421#",
                    is_fragile=True,
                    signature_required=False,
                    driver_id="DRV-001",
                    sequence_order=1
                ),
                OrderModel(
                    id="ORD-002",
                    tracking_number="TRK-982142",
                    barcode_data="PKG-88220",
                    customer_name="Marcus Vance",
                    customer_phone="+15559876543",
                    delivery_address="456 Elmwood Ave, Springfield Heights",
                    lat=39.7912,
                    lng=-89.6415,
                    status=OrderStatusEnum.PENDING,
                    items_json=json.dumps(["Noise Cancelling Headphones", "USB-C Hub"]),
                    eta="18 mins",
                    time_window="10:00 - 10:45",
                    delivery_notes="Security gate code required. Beware of friendly dog.",
                    gate_code="9810",
                    is_fragile=False,
                    signature_required=True,
                    driver_id="DRV-001",
                    sequence_order=2
                ),
                OrderModel(
                    id="ORD-003",
                    tracking_number="TRK-982143",
                    barcode_data="PKG-88221",
                    customer_name="Sophia Chen",
                    customer_phone="+15554321098",
                    delivery_address="789 Pinecrest Blvd, Suite 4B",
                    lat=39.8034,
                    lng=-89.6350,
                    status=OrderStatusEnum.PENDING,
                    items_json=json.dumps(["Organic Produce Box", "Artisan Sourdough"]),
                    eta="32 mins",
                    time_window="10:30 - 11:30",
                    delivery_notes="Leave with building concierge on 1st floor.",
                    gate_code="Callbox #402",
                    is_fragile=False,
                    signature_required=False,
                    driver_id="DRV-001",
                    sequence_order=3
                ),
                OrderModel(
                    id="ORD-004",
                    tracking_number="TRK-982144",
                    barcode_data="PKG-88222",
                    customer_name="David Rodriguez",
                    customer_phone="+15556789012",
                    delivery_address="1024 Lincoln Way, Westside",
                    lat=39.7750,
                    lng=-89.6620,
                    status=OrderStatusEnum.PENDING,
                    items_json=json.dumps(["Mechanical Keyboard", "Monitor Arm Mount"]),
                    eta="45 mins",
                    time_window="11:15 - 12:00",
                    delivery_notes="Leave behind porch pillar out of street view.",
                    gate_code="",
                    is_fragile=True,
                    signature_required=False,
                    driver_id="DRV-001",
                    sequence_order=4
                ),
                OrderModel(
                    id="ORD-005",
                    tracking_number="TRK-982145",
                    barcode_data="PKG-88223",
                    customer_name="Emma Watson",
                    customer_phone="+15557890123",
                    delivery_address="550 Lakeview Dr, Apt 12",
                    lat=39.7680,
                    lng=-89.6710,
                    status=OrderStatusEnum.DELIVERED,
                    items_json=json.dumps(["Smart Home Thermostat"]),
                    eta="Delivered",
                    time_window="08:30 - 09:15",
                    delivery_notes="Signed by resident",
                    gate_code="",
                    is_fragile=False,
                    signature_required=True,
                    proof_of_delivery="PHOTO_VERIFIED_FRONT_DOOR",
                    delivered_at=datetime.utcnow(),
                    driver_id="DRV-001",
                    sequence_order=0
                ),
                OrderModel(
                    id="ORD-006",
                    tracking_number="TRK-982146",
                    barcode_data="PKG-88224",
                    customer_name="Liam Gallagher",
                    customer_phone="+15558901234",
                    delivery_address="210 Market St, Old Quarter",
                    lat=39.7890,
                    lng=-89.6550,
                    status=OrderStatusEnum.FAILED,
                    items_json=json.dumps(["High Voltage Battery Pack"]),
                    eta="Failed",
                    time_window="08:00 - 08:45",
                    delivery_notes="Access code invalid; customer phone disconnected",
                    gate_code="0000",
                    is_fragile=True,
                    signature_required=True,
                    driver_id="DRV-001",
                    sequence_order=0
                )
            ]
            db.add_all(mock_orders)

        # 3. Seed Policy Documents for RAG if empty
        if db.query(PolicyDocumentModel).count() == 0:
            for policy in rag_engine.knowledge_base:
                db.add(PolicyDocumentModel(
                    category=policy["category"],
                    title=policy["title"],
                    content=policy["content"],
                    keywords=policy["keywords"]
                ))

        db.commit()
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()
