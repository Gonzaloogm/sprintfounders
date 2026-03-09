from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app import crud, schemas, database

router = APIRouter()

@router.post("/bulk", response_model=List[schemas.TelemetryResponse])
async def create_telemetry_bulk(telemetry_data: List[schemas.TelemetryCreate], db: AsyncSession = Depends(database.get_db)):
    return await crud.bulk_create_telemetry(db=db, telemetry_data=telemetry_data)
