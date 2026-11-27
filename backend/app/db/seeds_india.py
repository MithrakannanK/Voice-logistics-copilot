"""
Database Seeder for Indian Metro Logistics & Indic Delivery Hubs.
Includes real GPS coordinates for Chennai & Bengaluru delivery corridors,
Indic customer notes (Tamil, Hindi, Telugu, English), and INR values.
"""
import json
from app.db.session import SessionLocal
from app.models.orm_models import DriverModel, OrderModel, OrderStatusEnum

INDIAN_DRIVERS = [
    {
        "id": "DRV-IN-101",
        "name": "Karthik Subramanian",
        "phone": "+91 98401 23456",
        "email": "karthik.s@deliverycopilot.in",
        "is_online": True,
        "vehicle_type": "Ather EV Cargo Scooter",
        "battery_level": "92%",
        "current_lat": 13.0827,
        "current_lng": 80.2707,
        "current_speed_kmph": 0.0,
        "rating": 4.96
    },
    {
        "id": "DRV-IN-102",
        "name": "Rajesh Sharma",
        "phone": "+91 98112 34567",
        "email": "rajesh.sharma@deliverycopilot.in",
        "is_online": True,
        "vehicle_type": "Tata Ace EV Mini Truck",
        "battery_level": "85%",
        "current_lat": 12.9716,
        "current_lng": 77.5946,
        "current_speed_kmph": 0.0,
        "rating": 4.92
    }
]

INDIAN_ORDERS = [
    {
        "id": "ORD-CHN-001",
        "tracking_number": "TRK-CHN-91001",
        "barcode_data": "PKG-IND-7001",
        "customer_name": "Senthil Nathan",
        "customer_phone": "+91 94440 12345",
        "delivery_address": "Flat 3B, Ceebros Heights, Anna Salai, T. Nagar, Chennai - 600017",
        "lat": 13.0418,
        "lng": 80.2341,
        "status": OrderStatusEnum.PENDING,
        "eta": "12 mins",
        "time_window": "10:00 - 11:30 AM",
        "delivery_notes": "வீட்டு அழைப்பு மணி வேலை செய்யவில்லை, கேட்டில் வாட்ச்மேனிடம் கொடுங்கள். (Callbox gate pass: 4022)",
        "items_json": json.dumps([
            {"sku": "SKU-ELEC-44", "name": "boAt Rockerz Bluetooth Headset", "qty": 1, "price_inr": 1499.0}
        ])
    },
    {
        "id": "ORD-CHN-002",
        "tracking_number": "TRK-CHN-91002",
        "barcode_data": "PKG-IND-7002",
        "customer_name": "Priya Raman",
        "customer_phone": "+91 98840 98765",
        "delivery_address": "Plot 42, 2nd Main Road, Gandhi Nagar, Adyar, Chennai - 600020",
        "lat": 13.0067,
        "lng": 80.2570,
        "status": OrderStatusEnum.PENDING,
        "eta": "24 mins",
        "time_window": "11:00 - 12:30 PM",
        "delivery_notes": "Leave with security if not answering phone. OTP verification required upon handover.",
        "items_json": json.dumps([
            {"sku": "SKU-CLOTH-91", "name": "FabIndia Cotton Kurta", "qty": 2, "price_inr": 2850.0}
        ])
    },
    {
        "id": "ORD-CHN-003",
        "tracking_number": "TRK-CHN-91003",
        "barcode_data": "PKG-IND-7003",
        "customer_name": "Anand Venkatesh",
        "customer_phone": "+91 97909 33221",
        "delivery_address": "Tower 4, 804, Olympia Opaline, OMR Navalur, Chennai - 603103",
        "lat": 12.8458,
        "lng": 80.2268,
        "status": OrderStatusEnum.PENDING,
        "eta": "45 mins",
        "time_window": "01:00 - 02:30 PM",
        "delivery_notes": "Gate barrier security requires visitor pre-approval. Please call before entering Main Gate.",
        "items_json": json.dumps([
            {"sku": "SKU-HOME-12", "name": "Prestige Induction Cooktop", "qty": 1, "price_inr": 2999.0}
        ])
    },
    {
        "id": "ORD-BLR-004",
        "tracking_number": "TRK-BLR-88001",
        "barcode_data": "PKG-IND-8001",
        "customer_name": "Arun Kumar Verma",
        "customer_phone": "+91 99001 54321",
        "delivery_address": "12th Main Rd, HAL 2nd Stage, Indiranagar, Bengaluru - 560038",
        "lat": 12.9719,
        "lng": 77.6412,
        "status": OrderStatusEnum.PENDING,
        "eta": "18 mins",
        "time_window": "02:00 - 03:30 PM",
        "delivery_notes": "पार्सल दरवाजे के पास जूते के रैक पर रख दीजिए। घंटी मत बजाएं।",
        "items_json": json.dumps([
            {"sku": "SKU-BOOK-88", "name": "Atomic Habits (Hardcover)", "qty": 1, "price_inr": 599.0}
        ])
    }
]

def seed_indian_logistics_data():
    """Seeds the SQLite / Postgres database with realistic Indian logistics data."""
    db = SessionLocal()
    try:
        # Seed Drivers
        for drv_data in INDIAN_DRIVERS:
            existing = db.query(DriverModel).filter(DriverModel.id == drv_data["id"]).first()
            if not existing:
                driver = DriverModel(**drv_data)
                db.add(driver)
        
        # Seed Orders
        for ord_data in INDIAN_ORDERS:
            existing = db.query(OrderModel).filter(OrderModel.id == ord_data["id"]).first()
            if not existing:
                order = OrderModel(**ord_data)
                db.add(order)
        
        db.commit()
        print(f"Successfully seeded {len(INDIAN_DRIVERS)} drivers and {len(INDIAN_ORDERS)} Indian logistics orders.")
    except Exception as e:
        db.rollback()
        print(f"Failed to seed Indian logistics data: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_indian_logistics_data()
