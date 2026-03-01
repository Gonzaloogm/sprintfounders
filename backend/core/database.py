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
