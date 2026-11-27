from fastapi import APIRouter
from typing import Dict, Any
from app.repositories.order_repo import order_repo
from app.core.route_optimizer import route_optimizer
from app.db.session import SessionLocal
from app.models.orm_models import OrderModel, OrderStatusEnum

router = APIRouter()

@router.get("/route")
async def get_navigation_route():
    next_order = order_repo.get_next_order()
    if not next_order:
        return {"status": "completed", "message": "No active navigation route"}

    # Mock turn-by-turn steps
    steps = [
        {"instruction": "Head north on Capitol Ave toward Washington St", "distance": "350 m", "eta": "1 min"},
        {"instruction": "Turn right onto Grand Ave", "distance": "800 m", "eta": "3 mins"},
        {"instruction": "Keep left at fork toward Main St", "distance": "1.2 km", "eta": "4 mins"},
        {"instruction": f"Arrive at destination: {next_order.delivery_address}", "distance": "100 m", "eta": "1 min"}
    ]

    return {
        "status": "navigating",
        "order": next_order,
        "destination": {
            "address": next_order.delivery_address,
            "lat": next_order.lat,
            "lng": next_order.lng
        },
        "eta": next_order.eta,
        "distance_remaining": "2.4 km",
        "turn_by_turn": steps,
        "traffic_condition": "Moderate",
        "speed_limit_kmph": 45
    }

@router.post("/reroute")
async def reroute_traffic():
    next_order = order_repo.get_next_order()
    return {
        "status": "rerouted",
        "alternative_name": "Elmwood Parkway Express Bypass",
        "saved_minutes": 7,
        "new_eta": "11 mins",
        "traffic_alert": "Accident cleared on secondary road"
    }
