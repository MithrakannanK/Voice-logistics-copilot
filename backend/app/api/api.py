from fastapi import APIRouter
from app.api.endpoints import voice, orders, dashboard

api_router = APIRouter()
api_router.include_router(voice.router, prefix="/voice", tags=["voice"])
api_router.include_router(orders.router, prefix="/orders", tags=["orders"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
