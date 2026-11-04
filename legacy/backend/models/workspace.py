import uuid
from datetime import datetime
from typing import Optional, List, ForwardRef  
from sqlalchemy import String, Boolean, DateTime, Text, JSON, ForeignKey, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship, DeclarativeBase

class Base(DeclarativeBase):
    pass

class Workspace(Base):
    __tablename__ = "workspaces"
    
    id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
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
    
    # Phase Data JSON Columns
    # Expected Structure:
    # market_research: Dict containing 'icp', 'competitors', 'viability_scoring' 
    #   (where viability_scoring has 'pain_score', 'saturation_score', 'technical_score', 'monetization_score')
    market_research: Mapped[dict] = mapped_column(JSON, nullable=True)
    
    # Expected Structure:
    # financial_model: Dict containing 'pricing_tiers', 'twelve_month_projection' (List of dicts), 
    #   'death_valley_analysis' (Dict), etc.
    financial_model: Mapped[dict] = mapped_column(JSON, nullable=True)
    
    # Expected Structure:
    # vc_analysis: Dict containing 'vc_score', 'score_breakdown', 'due_diligence_risks', 
    #   'the_bull_case', 'the_bear_case', 'exit_scenarios'
    vc_analysis: Mapped[dict] = mapped_column(JSON, nullable=True)
    
    # Expected Structure:
    # product_architecture: Dict containing 'system_architecture', 'database_schema', 'api_endpoints'
    product_architecture: Mapped[dict] = mapped_column(JSON, nullable=True)
    
    # Expected Structure:
    # ui_ux_design: Dict containing 'design_system', 'user_flows', 'view_blueprints'
    ui_ux_design: Mapped[dict] = mapped_column(JSON, nullable=True)
    
    # Expected Structure:
    # builder_data: Dict containing 'generated_code', 'files', 'execution_logs'
    builder_data: Mapped[dict] = mapped_column(JSON, nullable=True)
    
    idea_history: Mapped[list] = mapped_column(JSON, default=[])
    
    # Activity Registry
    events: Mapped[List["ProjectEvent"]] = relationship("ProjectEvent", back_populates="workspace", cascade="all, delete-orphan")
    
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class ProjectEvent(Base):
    __tablename__ = "project_events"
    
    id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid4)
    workspace_id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), ForeignKey("workspaces.id"))
    type: Mapped[str] = mapped_column(String(255))
    message: Mapped[str] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    
    workspace: Mapped["Workspace"] = relationship("Workspace", back_populates="events")
