from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.api import api_router
from app.api.endpoints import ws
from app.db.init_db import init_db

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Voice-First Agentic AI System for Intelligent Delivery Management, Conversational Navigation and Autonomous Workflow Orchestration",
    version="1.0.0",
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup event: Initialize database and seed mock data
@app.on_event("startup")
def on_startup():
    init_db()

# REST Endpoints
app.include_router(api_router, prefix=settings.API_V1_STR)

# WebSockets
app.include_router(ws.router, prefix="/ws", tags=["websockets"])

@app.get("/")
def root():
    return {
        "project": settings.PROJECT_NAME,
        "status": "operational",
        "docs_url": "/docs",
        "voice_endpoint": f"{settings.API_V1_STR}/voice/command"
    }
