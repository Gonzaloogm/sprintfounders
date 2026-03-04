"""
SprintFounders — Supabase Database Client
Inicializa el cliente oficial de Supabase usando variables de entorno.
"""
import os

from dotenv import load_dotenv
from supabase import create_client, Client

# Carga el .env si todavía no está en el entorno (útil en desarrollo local)
load_dotenv()

SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
SUPABASE_SERVICE_KEY: str = os.getenv("SUPABASE_SERVICE_KEY", "")

if not SUPABASE_URL or not SUPABASE_SERVICE_KEY:
    raise ValueError(
        "Las variables de entorno SUPABASE_URL y SUPABASE_SERVICE_KEY "
        "son obligatorias. Comprueba tu archivo .env."
    )

# Cliente singleton — importar desde aquí en el resto del proyecto
supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)


# ─── Async helper ─────────────────────────────────────────────────────────────
import asyncio
from typing import TypeVar, Callable

T = TypeVar("T")


async def db_execute(fn: Callable[[], T]) -> T:
    """
    Wrap a synchronous Supabase SDK call in asyncio.to_thread()
    to prevent blocking the FastAPI async event loop.

    Usage:
        result = await db_execute(
            lambda: supabase.table("workspaces").select("*").execute()
        )
    """
    return await asyncio.to_thread(fn)
