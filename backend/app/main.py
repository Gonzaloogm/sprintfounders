"""FastAPI application: the entry point uvicorn loads (app.main:app)."""

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI

from app.config import get_settings
from app.db import get_session_factory
from app.routers import analyses
from app.services.jobs import fail_interrupted_jobs


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """Runs once when the server starts (before the first request) and once when it stops."""
    fail_interrupted_jobs(get_session_factory())
    yield


api = APIRouter(prefix="/api")


@api.get("/health")
def health() -> dict[str, str]:
    """Tell load balancers and humans that the server is up."""
    return {"status": "ok", "environment": get_settings().environment}


api.include_router(analyses.router)

app = FastAPI(title="SprintFounders API", lifespan=lifespan)
app.include_router(api)
