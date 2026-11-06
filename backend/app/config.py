import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "TrustShield AI"
    APP_VERSION: str = "1.0.0"
    ENVIRONMENT: str = "production"
    API_V1_PREFIX: str = "/api"
    DATABASE_URL: str = "sqlite:///./trustshield.db"
    MODEL_DIR: str = os.path.join(os.path.dirname(__file__), "..", "data")
    MODEL_PATH: str = os.path.join(os.path.dirname(__file__), "..", "data", "trustshield_model.joblib")
    
    # Risk Thresholds (Tuned to minimize false positives)
    LOW_RISK_THRESHOLD: float = 35.0
    MEDIUM_RISK_THRESHOLD: float = 65.0
    HIGH_RISK_THRESHOLD: float = 85.0
    
    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
