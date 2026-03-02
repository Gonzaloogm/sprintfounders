"""
SprintFounders — API v1 Router
Punto de registro de todos los sub-routers de la versión 1 de la API.
"""
from fastapi import APIRouter

from api.v1.endpoints import research, workspaces

router = APIRouter()

router.include_router(research.router, prefix="/research", tags=["Research"])
router.include_router(workspaces.router, prefix="/workspaces", tags=["Workspaces"])
