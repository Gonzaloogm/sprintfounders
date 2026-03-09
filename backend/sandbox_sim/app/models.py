import uuid
from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Uuid
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database import Base

class Machine(Base):
    __tablename__ = "machines"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    name = Column(String, index=True)
    status = Column(String, default="active")
    
    telemetry = relationship("TelemetryData", back_populates="machine")

class TelemetryData(Base):
    __tablename__ = "telemetry"

    id = Column(Uuid, primary_key=True, default=uuid.uuid4)
    machine_id = Column(Uuid, ForeignKey("machines.id"))
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    spindle_load = Column(Float)
    vibration = Column(Float)
    tool_wear = Column(Float)

    machine = relationship("Machine", back_populates="telemetry")
