from pydantic import BaseModel, Field, ConfigDict, field_validator
from datetime import datetime
from typing import Optional, Dict, Any, Union
from uuid import UUID
from .agent_results import (
    MarketResearchResult,
    FinancialModelResult,
    VCAnalysisResult,
    ProductArchitectureResult,
    DesignSystemResult
)

class WorkspaceBase(BaseModel):
    name: str = Field(default="Unnamed Project", max_length=255)
    raw_idea: str = Field(default="")
    
    @field_validator('raw_idea', mode='before')
    @classmethod
    def coerce_null_raw_idea(cls, v):
        return "" if v is None else v

    active_agent: str = "Market Research"
    current_phase: str = "RESEARCH"
    is_idea_locked: bool = False
    
    # Validation gates
    is_research_validated: bool = False
    is_cfo_validated: bool = False
    is_vc_validated: bool = False
    is_architect_validated: bool = False
    is_uiux_validated: bool = False

class WorkspaceCreate(WorkspaceBase):
    pass

class WorkspaceUpdate(BaseModel):
    name: Optional[str] = None
    is_idea_locked: Optional[bool] = None
    active_agent: Optional[str] = None
    current_phase: Optional[str] = None
    market_research: Optional[Dict[str, Any]] = None
    financial_model: Optional[Dict[str, Any]] = None
    vc_analysis: Optional[Dict[str, Any]] = None
    product_architecture: Optional[Dict[str, Any]] = None
    ui_ux_design: Optional[Dict[str, Any]] = None
    builder_data: Optional[Dict[str, Any]] = None
    
    is_research_validated: Optional[bool] = None
    is_cfo_validated: Optional[bool] = None
    is_vc_validated: Optional[bool] = None
    is_architect_validated: Optional[bool] = None
    is_uiux_validated: Optional[bool] = None

class ResearchInput(BaseModel):
    raw_idea: Optional[str] = None

class VCPayload(BaseModel):
    """Full workspace context required by the VC Agent (MARCUS)."""
    raw_idea: Optional[str] = None
    market_research: Optional[Dict[str, Any]] = None
    financial_model: Optional[Dict[str, Any]] = None

class PhaseValidation(BaseModel):
    phase: str

class PhaseUpdate(BaseModel):
    current_phase: str

class PivotSuggestion(BaseModel):
    improved_idea: str
    pivot_rationale: str

class PivotAccept(BaseModel):
    improved_idea: str

class TelemetryCreate(BaseModel):
    workspace_id: str
    type: str
    message: Optional[str] = None

class ProjectEventOut(BaseModel):
    id: str
    workspace_id: str
    type: str
    message: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}

    @field_validator('id', 'workspace_id', mode='before')
    @classmethod
    def uuid_to_str(cls, v):
        return str(v) if isinstance(v, UUID) else v

class WorkspaceOut(WorkspaceBase):
    id: Union[str, UUID]
    user_id: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    market_research: Optional[Dict[str, Any]] = None
    financial_model: Optional[Dict[str, Any]] = None
    vc_analysis: Optional[Dict[str, Any]] = None
    product_architecture: Optional[Dict[str, Any]] = None
    ui_ux_design: Optional[Dict[str, Any]] = None
    builder_data: Optional[Dict[str, Any]] = None
    idea_history: list = []
    active_agent: Optional[str] = None
    
    model_config = ConfigDict(from_attributes=True)
