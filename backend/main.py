"""
SprintFounders — FastAPI Backend
Entry point de la aplicación.
"""
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from api.v1.router import router as api_v1_router
from core.config import settings

load_dotenv()

app = FastAPI(
    title="SprintFounders API",
    description="Backend para SprintFounders — plataforma de evaluación de startups con IA.",
    version="0.1.0",
)

# ─── CORS ────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ─────────────────────────────────────────────────────────────────
app.include_router(api_v1_router, prefix="/api/v1")


# ─── Health check ─────────────────────────────────────────────────────────────
@app.get("/health", tags=["Health"])
async def health_check() -> dict:
    """Verifica que el servidor está corriendo correctamente."""
    return {"status": "ok", "version": app.version}
