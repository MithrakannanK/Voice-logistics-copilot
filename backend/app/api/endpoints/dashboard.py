from fastapi import APIRouter
from app.repositories.order_repo import order_repo
from app.models.domain import DashboardStats

router = APIRouter()

@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats():
    orders = order_repo.get_all_orders()
    driver = order_repo.get_driver_profile("DRV-001")
    
    total = len(orders)
    completed = sum(1 for o in orders if o.status == "delivered")
    pending = sum(1 for o in orders if o.status in ("pending", "in_transit"))
    failed = sum(1 for o in orders if o.status == "failed")
    active_order = order_repo.get_next_order()

    return DashboardStats(
        driver=driver,
        total_assigned=total,
        completed=completed,
        pending=pending,
        failed=failed,
        todays_earnings=completed * 65.0, # ₹65 per delivered drop
        currency="INR",
        currency_symbol="₹",
        vehicle_battery=driver.battery_level,
        current_speed=driver.current_speed_kmph,
        weather="Clear, 28°C (AQI: Moderate)",
        active_order=active_order
    )
