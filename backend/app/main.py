"""FastAPI application: the entry point uvicorn loads (app.main:app)."""

from fastapi import APIRouter, FastAPI

from app.config import get_settings

api = APIRouter(prefix="/api")


@api.get("/health")
def health() -> dict[str, str]:
    """Tell load balancers and humans that the server is up."""
    return {"status": "ok", "environment": get_settings().environment}


app = FastAPI(title="SprintFounders API")
app.include_router(api)
