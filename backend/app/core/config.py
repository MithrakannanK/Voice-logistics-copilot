from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "DeliveryPilot AI"
    API_V1_STR: str = "/api/v1"
    
    # API Keys
    GEMINI_API_KEY: Optional[str] = "YOUR_GEMINI_API_KEY" # Replace in production or use .env
    GOOGLE_MAPS_API_KEY: Optional[str] = None
    
    # Firebase
    FIREBASE_CREDENTIALS_PATH: Optional[str] = None

    class Config:
        env_file = ".env"
        env_file_encoding = 'utf-8'

settings = Settings()
