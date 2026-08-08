import os
from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "TrustGuard GRC Platform"
    API_V1_STR: str = "/api/v1"
    
    # Database configuration - defaults to SQLite for easy local execution, supports PostgreSQL / Supabase
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./trustguard.db")
    
    # Security / Auth
    JWT_SECRET: str = os.getenv("JWT_SECRET", "super-secret-trustguard-key-change-in-production-2026")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # Gemini AI API Key
    GEMINI_API_KEY: Optional[str] = os.getenv("GEMINI_API_KEY", "")
    
    # Supabase credentials (optional)
    SUPABASE_URL: Optional[str] = os.getenv("SUPABASE_URL", "")
    SUPABASE_ANON_KEY: Optional[str] = os.getenv("SUPABASE_ANON_KEY", "")
    
    # CORS
    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://localhost:3000")
    
    class Config:
        case_sensitive = True

settings = Settings()
