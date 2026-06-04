from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
from typing import Optional, Dict, Any
from .agent_results import (
    MarketResearchResult,
    FinancialModelResult,
    VCAnalysisResult,
    ProductArchitectureResult,
    DesignSystemResult
)

class WorkspaceBase(BaseModel):
    name: str = Field(default="Unnamed Project", max_length=255)
    raw_idea: Optional[str] = Field(default=None)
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
    market_research: Optional[MarketResearchResult] = None
    financial_model: Optional[FinancialModelResult] = None
    vc_analysis: Optional[VCAnalysisResult] = None
    product_architecture: Optional[ProductArchitectureResult] = None
    ui_ux_design: Optional[DesignSystemResult] = None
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

class WorkspaceOut(WorkspaceBase):
    id: str
    user_id: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    market_research: Optional[MarketResearchResult] = None
    financial_model: Optional[FinancialModelResult] = None
    vc_analysis: Optional[VCAnalysisResult] = None
    product_architecture: Optional[ProductArchitectureResult] = None
    ui_ux_design: Optional[DesignSystemResult] = None
    builder_data: Optional[Dict[str, Any]] = None
    idea_history: list = []
    
    model_config = ConfigDict(from_attributes=True)
