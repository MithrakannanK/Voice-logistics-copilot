from fastapi import APIRouter
from typing import List
from app.models.domain import Order
from app.repositories.order_repo import order_repo

router = APIRouter()

@router.get("/", response_model=List[Order])
async def get_all_orders():
    # Return all pending orders as a list
    return list(order_repo.orders.values())

@router.get("/next", response_model=Order)
async def get_next_order():
    order = order_repo.get_next_order()
    if order:
        return order
    return {"message": "No pending orders"}
