from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from app import crud, schemas, database

router = APIRouter()

@router.post("/", response_model=schemas.MachineResponse)
async def create_machine(machine: schemas.MachineCreate, db: AsyncSession = Depends(database.get_db)):
    return await crud.create_machine(db=db, machine=machine)

@router.get("/", response_model=List[schemas.MachineResponse])
async def read_machines(db: AsyncSession = Depends(database.get_db)):
    return await crud.get_machines(db=db)
