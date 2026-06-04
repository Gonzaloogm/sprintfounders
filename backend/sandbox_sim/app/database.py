from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base

DATABASE_URL = "sqlite+aiosqlite:///./sandbox.db"

engine = create_async_engine(
    DATABASE_URL,
    pool_size=30,       
    max_overflow=20,    
    pool_timeout=30,
    pool_recycle=1800,
)
SessionLocal = async_sessionmaker(autocommit=False, autoflush=False, bind=engine, class_=AsyncSession)
Base = declarative_base()

async def get_db():
    async with SessionLocal() as session:
        yield session
