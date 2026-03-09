from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List
from app import models, schemas
import uuid

async def create_machine(db: AsyncSession, machine: schemas.MachineCreate):
    db_machine = models.Machine(name=machine.name)
    db.add(db_machine)
    await db.commit()
    await db.refresh(db_machine)
    return db_machine

async def bulk_create_telemetry(db: AsyncSession, telemetry_data: List[schemas.TelemetryCreate]):
    db_telemetry = [models.TelemetryData(**t.model_dump()) for t in telemetry_data]
    db.add_all(db_telemetry)
    await db.commit()
    return db_telemetry

async def get_machines(db: AsyncSession):
    result = await db.execute(select(models.Machine))
    return result.scalars().all()
