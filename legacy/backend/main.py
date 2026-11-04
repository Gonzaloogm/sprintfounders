from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text
from models.workspace import Base
from core.database import engine
from routers import workspace_router, sse_router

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
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)

async def auto_migrate_workspaces():
    """Detects and adds missing columns to the workspaces table."""
    async with engine.begin() as conn:
        def migrate(connection):
            inspector = inspect(connection)
            existing_columns = [c['name'] for c in inspector.get_columns("workspaces")]

            required_columns = {
                "user_id": "VARCHAR(36)",
                "is_idea_locked": "BOOLEAN DEFAULT false",
                "active_agent": "VARCHAR(50) DEFAULT 'Market Research'",
                "current_phase": "VARCHAR(50) DEFAULT 'RESEARCH'",
                "market_research": "JSON",
                "financial_model": "JSON",
                "vc_analysis": "JSON",
                "product_architecture": "JSON",
                "ui_ux_design": "JSON",
                "builder_data": "JSON",
                "idea_history": "JSON",
                "updated_at": "TIMESTAMP"
            }

            missing_cols = [
                (col, col_type)
                for col, col_type in required_columns.items()
                if col not in existing_columns
            ]

            if not missing_cols:
                return

            if connection.dialect.name == "postgresql":
                # PostgreSQL supports multiple ADD COLUMN in one ALTER TABLE
                alter_parts = [f"ADD COLUMN {col} {col_type}" for col, col_type in missing_cols]
                sql = f"ALTER TABLE workspaces {', '.join(alter_parts)}"
                print(f"AUTO-MIGRATE: Batch adding {len(missing_cols)} columns to PostgreSQL")
                connection.execute(text(sql))
            else:
                # SQLite and others usually need separate statements
                for col, col_type in missing_cols:
                    print(f"AUTO-MIGRATE: Adding missing column {col}")
                    connection.execute(text(f"ALTER TABLE workspaces ADD COLUMN {col} {col_type}"))
        
        await conn.run_sync(migrate)

@app.on_event("startup")
async def startup_event():
    print("Starting SprintFounders Enterprise Ecosystem...")
    # Safe for both Postgres and SQLite; ensures fallback DB is ready
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    # Run auto-migration for any missing columns
    await auto_migrate_workspaces()
    print("Neural Tables Synchronized.")

@app.get("/")
async def root():
    return {"status": "SprintFounders OS Online", "version": "2.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "resilient", "version": "2.0.0", "timestamp": "uplink_online"}

# Domain Routers
app.include_router(workspace_router.router, prefix="/api/v1", tags=["Workspaces"])
app.include_router(sse_router.router, prefix="/api/v1", tags=["SSE"])

