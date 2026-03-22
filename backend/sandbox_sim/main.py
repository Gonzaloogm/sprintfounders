from fastapi import FastAPI
from fastapi.responses import HTMLResponse
from routers import machines, telemetry
from database import engine, Base
import contextlib

@contextlib.asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield

app = FastAPI(lifespan=lifespan)

app.include_router(machines.router, prefix="/api/v1/machines", tags=["machines"])
app.include_router(telemetry.router, prefix="/api/v1/telemetry", tags=["telemetry"])

@app.get("/", response_class=HTMLResponse)
async def root():
    return """
    <html>
        <head>
            <title>Sandbox Ready</title>
        </head>
        <body>
            <h1>Machine Telemetry API is Online!</h1>
        </body>
    </html>
    """
