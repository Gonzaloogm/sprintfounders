import os
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

security = HTTPBearer(auto_error=False)

# UUID de tu usuario admin — para tests locales sin token
ADMIN_UUID = "0b3d589f-5363-4bf6-9f38-55d12681c30e"
DEV_MODE = os.getenv("DEV_MODE", "false").lower() == "true"

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
    # Modo desarrollo: bypass total con tu UUID real
    if DEV_MODE:
        return ADMIN_UUID

    # Sin token → 401
    if not credentials:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token requerido")

    try:
        payload = jwt.decode(
            credentials.credentials,
            os.getenv("JWT_SECRET"),
            algorithms=["HS256"],
            audience="authenticated"
        )
        return payload["sub"]
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token expirado")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token inválido")