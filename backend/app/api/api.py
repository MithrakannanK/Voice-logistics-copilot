from fastapi import APIRouter
from app.api.endpoints import auth, dashboard, orders, voice, navigation, scan, analytics, rag

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
api_router.include_router(orders.router, prefix="/orders", tags=["orders"])
api_router.include_router(voice.router, prefix="/voice", tags=["voice"])
api_router.include_router(navigation.router, prefix="/navigation", tags=["navigation"])
api_router.include_router(scan.router, prefix="/scan", tags=["scan"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["analytics"])
api_router.include_router(rag.router, prefix="/rag", tags=["rag"])
