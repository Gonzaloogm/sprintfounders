from pydantic import BaseModel, ConfigDict, Field
from typing import List, Optional
from datetime import datetime
import uuid

# Machine Schemas
class MachineCreate(BaseModel):
    name: str

class MachineResponse(BaseModel):
    id: uuid.UUID
    name: str
    status: str
    
    model_config = ConfigDict(from_attributes=True)

# Telemetry Schemas
class TelemetryCreate(BaseModel):
    machine_id: uuid.UUID
    spindle_load: float = Field(..., ge=0, le=100)
    vibration: float = Field(..., ge=0)
    tool_wear: float = Field(..., ge=0, le=1)

class TelemetryResponse(TelemetryCreate):
    id: uuid.UUID
    timestamp: datetime
    
    model_config = ConfigDict(from_attributes=True)
