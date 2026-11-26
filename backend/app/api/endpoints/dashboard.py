from fastapi import APIRouter
from app.repositories.order_repo import order_repo
from app.models.domain import OrderStatus

router = APIRouter()

@router.get("/stats")
async def get_dashboard_stats():
    orders = list(order_repo.orders.values())
    total = len(orders)
    completed = sum(1 for o in orders if o.status == OrderStatus.DELIVERED)
    pending = sum(1 for o in orders if o.status == OrderStatus.PENDING)
    
    return {
        "total_deliveries": total,
        "completed": completed,
        "pending": pending,
        "todays_earnings": completed * 15.0, # Mock earnings
        "battery_level": "85%",
        "weather": "Sunny, 24C"
    }
