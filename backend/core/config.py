from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List

class Settings(BaseSettings):
    PROJECT_NAME: str = "SprintFounders Enterprise"
    JWT_SECRET: str = "super-secret"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    
    # DB
    DATABASE_URL: str = "postgresql+asyncpg://user:pass@localhost:5432/sprint"
    SQLITE_URL: str = "sqlite+aiosqlite:///./test.db"
    
    @property
    def async_database_url(self) -> str:
        url = self.DATABASE_URL
        # If the user left placeholders, force fallback to SQLite
        if "[tu-id]" in url or "[YOUR-PASSWORD]" in url:
            return self.SQLITE_URL
            
        if url.startswith("postgresql://") and "+asyncpg" not in url:
            return url.replace("postgresql://", "postgresql+asyncpg://", 1)
        return url

    # Supabase (Master Data Layer)
    SUPABASE_URL: str = ""
    SUPABASE_SERVICE_KEY: str = ""
    
    # CORS
    CORS_ORIGINS: List[str] = ["*"]
    

    model_config = SettingsConfigDict(
        env_file="../.env", 
        env_file_encoding='utf-8',
        case_sensitive=True,
        extra="ignore"
    )

settings = Settings()
