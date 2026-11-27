from fastapi import APIRouter
from app.repositories.order_repo import order_repo

router = APIRouter()

@router.get("/summary")
async def get_performance_analytics():
    orders = order_repo.get_all_orders()
    total = len(orders)
    completed = sum(1 for o in orders if o.status == "delivered")
    pending = sum(1 for o in orders if o.status in ("pending", "in_transit"))
    failed = sum(1 for o in orders if o.status == "failed")
    
    success_rate = round((completed / total * 100), 1) if total > 0 else 100.0

    # Failure breakdown
    failure_reasons = [
        {"reason": "Gate security entry denied / Code invalid", "count": 1, "percentage": "50%"},
        {"reason": "Customer phone unanswered", "count": 1, "percentage": "50%"},
    ]

    # Weekly stats with Indian Rupees (₹)
    weekly_breakdown = [
        {"day": "Mon", "completed": 28, "failed": 1, "efficiency": "96%"},
        {"day": "Tue", "completed": 34, "failed": 2, "efficiency": "94%"},
        {"day": "Wed", "completed": 31, "failed": 0, "efficiency": "100%"},
        {"day": "Thu", "completed": 29, "failed": 1, "efficiency": "97%"},
        {"day": "Fri", "completed": 38, "failed": 2, "efficiency": "95%"},
        {"day": "Sat", "completed": 42, "failed": 1, "efficiency": "98%"},
        {"day": "Today", "completed": completed, "failed": failed, "efficiency": f"{int(success_rate)}%"}
    ]

    return {
        "kpis": {
            "total_deliveries": total,
            "completed": completed,
            "pending": pending,
            "failed": failed,
            "success_rate": f"{success_rate}%",
            "avg_delivery_time_mins": 14.2,
            "route_efficiency_score": "94.8 / 100",
            "total_earnings": f"₹{completed * 65.0:.2f}",
            "currency": "INR",
            "currency_symbol": "₹",
            "km_driven": 42.6
        },
        "failure_reasons": failure_reasons,
        "weekly_breakdown": weekly_breakdown,
        "eco_metrics": {
            "ev_battery_saved_kwh": 14.8,
            "co2_emissions_avoided_kg": 9.4
        }
    }
