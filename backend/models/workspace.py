import uuid
from datetime import datetime
from typing import Optional, List, ForwardRef  
from sqlalchemy import String, Boolean, DateTime, Text, JSON, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship, DeclarativeBase

class Base(DeclarativeBase):
    pass

class Workspace(Base):
    __tablename__ = "workspaces"
    
    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=lambda: uuid.uuid4().hex)
    name: Mapped[str] = mapped_column(String(255), default="Unnamed Project")
    raw_idea: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    is_idea_locked: Mapped[bool] = mapped_column(Boolean, default=False)
    active_agent: Mapped[str] = mapped_column(String(50), default="Market Research")
    current_phase: Mapped[str] = mapped_column(String(50), default="RESEARCH")
    
    # Phase Validation Gates
    is_research_validated: Mapped[bool] = mapped_column(Boolean, default=False)
    is_cfo_validated: Mapped[bool] = mapped_column(Boolean, default=False)
    is_vc_validated: Mapped[bool] = mapped_column(Boolean, default=False)
    is_architect_validated: Mapped[bool] = mapped_column(Boolean, default=False)
    is_uiux_validated: Mapped[bool] = mapped_column(Boolean, default=False)
    
    market_research: Mapped[dict] = mapped_column(JSON, nullable=True)
    financial_model: Mapped[dict] = mapped_column(JSON, nullable=True)
    vc_analysis: Mapped[dict] = mapped_column(JSON, nullable=True)
    product_architecture: Mapped[dict] = mapped_column(JSON, nullable=True)
    ui_ux_design: Mapped[dict] = mapped_column(JSON, nullable=True)
    builder_data: Mapped[dict] = mapped_column(JSON, nullable=True)
    idea_history: Mapped[list] = mapped_column(JSON, default=[])
    
    # Activity Registry
    events: Mapped[List["ProjectEvent"]] = relationship("ProjectEvent", back_populates="workspace", cascade="all, delete-orphan")
    
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class ProjectEvent(Base):
    __tablename__ = "project_events"
    
    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=lambda: uuid.uuid4().hex)
    workspace_id: Mapped[str] = mapped_column(String(32), ForeignKey("workspaces.id"))
    type: Mapped[str] = mapped_column(String(255))
    message: Mapped[str] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    
    workspace: Mapped["Workspace"] = relationship("Workspace", back_populates="events")
