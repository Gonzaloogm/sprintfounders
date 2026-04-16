from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text
from models.workspace import Base
from core.database import engine
from routers import workspace_router

app = FastAPI(
    title="SprintFounders Enterprise API",
    version="2.0.0",
    docs_url="/api/docs",
    redirect_slashes=False,
)

# CORS Mandate
# wide-open CORS for emergency recovery
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

async def auto_migrate_sqlite():
    """Detects and adds missing columns to SQLite table."""
    async with engine.begin() as conn:
        def get_columns(connection):
            inspector = inspect(connection)
            return [c['name'] for c in inspector.get_columns("workspaces")]
        
        existing_columns = await conn.run_sync(get_columns)
        
        required_columns = {
            "is_idea_locked": "BOOLEAN DEFAULT 0",
            "active_agent": "VARCHAR(50) DEFAULT 'Market Research'",
            "current_phase": "VARCHAR(50) DEFAULT 'RESEARCH'",
            "market_research": "JSON",
            "financial_model": "JSON",
            "vc_analysis": "JSON",
            "product_architecture": "JSON",
            "ui_ux_design": "JSON",
            "builder_data": "JSON",
            "idea_history": "JSON"
        }
        
        for col, col_type in required_columns.items():
            if col not in existing_columns:
                print(f"AUTO-MIGRATE: Adding missing column {col}")
                await conn.execute(text(f"ALTER TABLE workspaces ADD COLUMN {col} {col_type}"))

@app.on_event("startup")
async def startup_event():
    print("Starting SprintFounders Enterprise Ecosystem...")
    # Safe for both Postgres and SQLite; ensures fallback DB is ready
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    # Run auto-migration for SQLite specific missing columns
    await auto_migrate_sqlite()
    print("Neural Tables Synchronized.")

@app.get("/")
async def root():
    return {"status": "SprintFounders OS Online", "version": "2.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "resilient", "version": "2.0.0", "timestamp": "uplink_online"}

# Domain Routers
app.include_router(workspace_router.router, prefix="/api/v1", tags=["Workspaces"])
