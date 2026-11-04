from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from core.config import settings
from supabase import create_client, Client
from typing import Optional
import asyncio
import logging

logger = logging.getLogger("uvicorn.error")

# Master Supabase Client (optional: local runs fall back to SQLite only)
supabase: Optional[Client] = (
    create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_KEY)
    if settings.SUPABASE_URL and settings.SUPABASE_SERVICE_KEY
    else None
)

# DB Execute Utility
async def db_execute(func):
    return await asyncio.to_thread(func)

# --- RESILIENT ENGINE INITIALIZATION ---
def create_resilient_engine():
    primary_url = settings.async_database_url
    fallback_url = settings.SQLITE_URL
    
    # If using placeholders, jump straight to fallback
    if "sqlite" in primary_url:
        logger.warning("DATABASE: Using LOCAL fallback (SQLite) due to misconfigured .env")
        return create_async_engine(primary_url, echo=True, connect_args={"check_same_thread": False})

    try:
        # We create the engine. Note: create_async_engine doesn't connect yet.
        return create_async_engine(
            primary_url,
            echo=False,
            future=True,
            pool_pre_ping=True,  # Check connection liveness before checking out
            pool_size=10,        # Base number of connections
            max_overflow=20,     # Max extra connections during spikes
            pool_recycle=1800,   # Recycle connections every 30 mins
        )
    except Exception as e:
        logger.error(f"DATABASE: Critical failure during engine creation: {e}")
        return create_async_engine(fallback_url, echo=True, connect_args={"check_same_thread": False})

engine = create_resilient_engine()
async_session = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)

async def get_db():
    async with async_session() as session:
        yield session
