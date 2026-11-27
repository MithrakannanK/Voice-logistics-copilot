from pydantic_settings import BaseSettings
from typing import Optional
import os

class Settings(BaseSettings):
    PROJECT_NAME: str = "Delivery Copilot"
    API_V1_STR: str = "/api/v1"
    DEBUG: bool = True
    
    # Database (Default SQLite for standalone portability, or PostgreSQL URL)
    DATABASE_URL: str = "sqlite:///./delivery_copilot.db"
    
    # AI / LLM Keys
    GEMINI_API_KEY: Optional[str] = "YOUR_GEMINI_API_KEY"
    OPENAI_API_KEY: Optional[str] = None
    
    # Maps & Navigation
    GOOGLE_MAPS_API_KEY: Optional[str] = None
    
    # Telephony (Twilio)
    TWILIO_ACCOUNT_SID: Optional[str] = None
    TWILIO_AUTH_TOKEN: Optional[str] = None
    TWILIO_PHONE_NUMBER: Optional[str] = "+15550001234"
    
    # Safety and Driver Telemetry
    DRIVER_ID: str = "DRV-001"
    SPEED_LOCK_THRESHOLD_KMPH: float = 20.0
    SAFETY_LOCK_ENABLED: bool = True

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"

settings = Settings()
