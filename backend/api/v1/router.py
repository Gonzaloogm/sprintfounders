"""
SprintFounders — API v1 Router
Punto de registro de todos los sub-routers de la versión 1 de la API.
"""
from fastapi import APIRouter

router = APIRouter()

# Aquí se incluirán los routers de cada recurso:
# from api.v1.endpoints import startups, evaluations, agents
# router.include_router(startups.router, prefix="/startups", tags=["Startups"])
