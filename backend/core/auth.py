from fastapi import Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

# auto_error=False evita que FastAPI bloquee la petición si Next.js ni siquiera envía la cabecera
security = HTTPBearer(auto_error=False)

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
    # BYPASS MAESTRO (DESARROLLO LOCAL)
    # Ignoramos completamente el token roto de Next.js y forzamos tu UUID real.
    # Con esto, la barrera de autenticación deja de existir en local.
    return "0b3d589f-5363-4bf6-9f38-55d12681c30e"