import os
import urllib.request
import urllib.error
import json
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

security = HTTPBearer()

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
    supabase_url = os.getenv("SUPABASE_URL")
    # Utilizamos la Service Key que configuramos previamente en tu .env
    api_key = os.getenv("SUPABASE_SERVICE_KEY") or os.getenv("SUPABASE_ANON_KEY")

    if not supabase_url or not api_key:
        print("CRÍTICO: Faltan SUPABASE_URL o SUPABASE_SERVICE_KEY en .env")
        raise HTTPException(status_code=500, detail="Configuración del servidor incompleta.")

    try:
        # Delegamos la validación 100% a los servidores de Supabase
        req = urllib.request.Request(f"{supabase_url}/auth/v1/user")
        req.add_header("Authorization", f"Bearer {credentials.credentials}")
        req.add_header("apikey", api_key)

        with urllib.request.urlopen(req) as response:
            if response.status == 200:
                data = json.loads(response.read().decode())
                # Si Supabase responde 200, el token es legítimo. Extraemos el UUID.
                return data.get("id")
                
    except urllib.error.HTTPError as e:
        print(f"Token rechazado por los servidores de Supabase: Error {e.code}")
    except Exception as e:
        print(f"Fallo de conexión al validar token: {str(e)}")

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Credenciales rechazadas o caducadas",
        headers={"WWW-Authenticate": "Bearer"},
    )