from fastapi import APIRouter, HTTPException
from typing import List, Optional
from app.models.domain import Order, RouteOptimizationResponse, RouteStep
from app.repositories.order_repo import order_repo
from app.core.route_optimizer import route_optimizer
from app.db.session import SessionLocal
from app.models.orm_models import OrderModel, OrderStatusEnum

router = APIRouter()

@router.get("/", response_model=List[Order])
async def get_all_orders():
    return order_repo.get_all_orders()

@router.get("/next", response_model=Optional[Order])
async def get_next_order():
    order = order_repo.get_next_order()
    return order

@router.post("/{order_id}/status")
async def update_status(order_id: str, status: str, proof: Optional[str] = None):
    order = order_repo.update_order_status(order_id, status, proof=proof)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"status": "success", "order": order}

@router.post("/optimize", response_model=RouteOptimizationResponse)
async def optimize_delivery_route():
    db = SessionLocal()
    try:
        pending_orms = db.query(OrderModel).filter(
            OrderModel.status.in_([OrderStatusEnum.PENDING, OrderStatusEnum.IN_TRANSIT])
        ).all()
        result = route_optimizer.optimize_orders(start_lat=39.7817, start_lng=-89.6501, orders=pending_orms)
        
        # Update sequence order in DB
        for step in result["route_steps"]:
            db_order = db.query(OrderModel).filter(OrderModel.id == step["order_id"]).first()
            if db_order:
                db_order.sequence_order = step["stop_number"]
        db.commit()

        return RouteOptimizationResponse(
            total_stops=result["total_stops"],
            total_distance_km=result["total_distance_km"],
            total_duration_mins=result["total_duration_mins"],
            route_steps=[RouteStep(**s) for s in result["route_steps"]],
            optimization_method=result["optimization_method"]
        )
    finally:
        db.close()
