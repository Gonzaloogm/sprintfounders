import asyncio
from services.builder_agent import run_builder_phase

current_files = {
    "main.py": """
from fastapi import FastAPI
app = FastAPI()

@app.get("/")
def read_root():
    return {"status": "ok"}
    """
}

roadmap = [
    {"phase_name": "Phase 1: Foundation", "description": "Setup core", "key_tasks": ["Setup FastAPI"]},
    {
        "phase_name": "Phase 2 & 3: Data Pipeline", 
        "description": "Implement telemetry monitoring", 
        "key_tasks": [
            "Implement Machine and TelemetryData SQLAlchemy models using Uuid",
            "Create Pydantic V2 schemas for both (TelemetryCreate with spindle load, vibration, tool wear)",
            "Implement CRUD logic to register machine and bulk upload telemetry",
            "Create routers /api/v1/machines and /api/v1/telemetry and include in main.py"
        ]
    }
]

async def main():
    print("Triggering run_builder_phase...")
    res = await run_builder_phase("test-workspace-123", current_files, roadmap, 1)
    print("STATUS:", res["status"])
    print("LOGS:\n", res["execution_logs"])

asyncio.run(main())
