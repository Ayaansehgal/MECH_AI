"""
Configuration settings for the Dengue Early Warning System
"""
import os
from pathlib import Path
from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    """Application settings with environment variable support"""
    
    # API Settings
    APP_NAME: str = "Outbreak Sentinel"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    
    # CORS Settings
    CORS_ORIGINS: list = [
        "http://localhost:3001",
        "http://localhost:3000", 
        "http://localhost:5173",
        "http://127.0.0.1:3001",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173"
    ]
    
    # Paths
    BASE_DIR: Path = Path(__file__).parent
    DATA_DIR: Path = BASE_DIR.parent / "data"
    MODELS_DIR: Path = BASE_DIR.parent / "models"
    RAW_DATA_DIR: Path = DATA_DIR / "raw"
    PROCESSED_DATA_DIR: Path = DATA_DIR / "processed"
    
    # ML Settings
    DEFAULT_MODEL_TYPE: str = "xgboost"
    PREDICTION_HORIZON_WEEKS: int = 4
    OUTBREAK_THRESHOLD_PERCENTILE: float = 75.0
    
    # Feature Engineering
    LAG_WEEKS: list = [1, 2, 4]
    ROLLING_WINDOW_WEEKS: int = 4
    
    # Alert Thresholds
    LOW_RISK_THRESHOLD: float = 30.0
    MEDIUM_RISK_THRESHOLD: float = 60.0
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

settings = Settings()

# Ensure directories exist
settings.DATA_DIR.mkdir(parents=True, exist_ok=True)
settings.MODELS_DIR.mkdir(parents=True, exist_ok=True)
settings.RAW_DATA_DIR.mkdir(parents=True, exist_ok=True)
settings.PROCESSED_DATA_DIR.mkdir(parents=True, exist_ok=True)
