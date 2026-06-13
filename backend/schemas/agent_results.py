from pydantic import BaseModel, Field, field_validator, ConfigDict
from typing import List, Dict, Any, Optional


# --- Market Research (VANCE) ---

class Competitor(BaseModel):
    name: str
    category: str
    weakness: str

class ICPDetail(BaseModel):
    summary: str
    full_details: str

class MarketSizeDetail(BaseModel):
    summary: str
    full_details: str

class ViabilityScoring(BaseModel):
    pain_score: int = 20
    saturation_score: int = 20
    technical_score: int = 20
    monetization_score: int = 20
    viability_notes: str

    @field_validator("pain_score", "saturation_score", "technical_score", "monetization_score", mode="before")
    @classmethod
    def ensure_score_fallback(cls, v: Any) -> int:
        if v is None:
            return 20
        return v

class MarketResearchResult(BaseModel):
    icp: ICPDetail
    market_size_estimation: MarketSizeDetail
    competitors: List[Competitor]
    strategic_differentiators: List[str]
    technical_barriers: Dict[str, str]
    regulatory_landscape: Dict[str, str]
    global_trends: List[str]
    viability_scoring: ViabilityScoring = Field(default_factory=lambda: ViabilityScoring(viability_notes=""))

# --- Financial Model (FELIX) ---

class PricingTier(BaseModel):
    tier_name: str
    monthly_price: float
    key_features: List[str]
    revenue_mix_target: float
    pricing_rationale: str

class FinancialModelResult(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    status: Optional[str] = "success"
    reason: Optional[str] = None
    pricing_tiers: Optional[List[PricingTier]] = None
    unit_economics_ledger: Optional[Dict[str, float]] = None
    death_valley_analysis: Optional[Dict[str, float]] = None
    survival_levers: Optional[List[str]] = None
    funding_milestones: Optional[List[str]] = None
    twelve_month_projection: List[Dict[str, Any]] = Field(..., alias="12_month_projection")
    five_year_projection: Optional[List[Dict[str, Any]]] = None
    burn_rate_analysis: Optional[str] = None
    detailed_break_even: Optional[str] = None
    cfo_summary: Optional[str] = None
    scenario_base_case_months_runway: Optional[float] = None
    scenario_slow_growth_months_runway: Optional[float] = None
    weak_points: Optional[List[str]] = None
    open_questions: Optional[List[str]] = None

# --- VC Analysis (MARCUS) ---

class DueDiligenceRisk(BaseModel):
    risk_category: str
    risk_description: str
    probability: Optional[str] = None
    deal_breaker_potential: Optional[str] = None
    mitigation_signal: Optional[str] = None

class ExitScenario(BaseModel):
    exit_type: str
    acquirer_profile: str
    trigger_conditions: str
    valuation_multiple: str
    vc_return_math: str

class VCAnalysisResult(BaseModel):
    vc_score: int
    score_breakdown: Dict[str, int]
    critical_questions: List[str]
    the_bull_case: str
    the_bear_case: str
    exit_scenarios: List[ExitScenario]
    syndication_potential: Dict[str, str]
    due_diligence_risks: List[DueDiligenceRisk]
    viability_notes: str = ""

# --- Product Architecture (NEXUS) ---

class RoadmapPhase(BaseModel):
    phase_name: str
    duration: str
    key_tasks: List[str]

class DataSchemaColumn(BaseModel):
    name: str
    type: str
    is_primary_key: bool = False
    is_foreign_key: bool = False
    description: str

class DataSchemaTable(BaseModel):
    table_name: str
    columns: List[DataSchemaColumn]
    description: str

class MVPScopeDetail(BaseModel):
    summary: str = ""
    full_details: Optional[str] = ""

class ProductArchitectureResult(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    mvp_scope: Optional[MVPScopeDetail] = None
    tech_stack: Optional[List[Dict[str, str]]] = None
    roadmap: Optional[List[RoadmapPhase]] = None
    data_schema: Optional[List[DataSchemaTable]] = None
    weak_points: Optional[List[str]] = None
    open_questions: Optional[List[str]] = None

# --- UI/UX Design (ARIA) ---

class ViewSpecification(BaseModel):
    view_name: str
    layout_type: str
    priority_widgets: List[str]
    data_sources: List[str]

class UserFlowStep(BaseModel):
    trigger: str
    persona: str
    happy_path: List[str]
    exit_condition: str

class DesignSystemResult(BaseModel):
    model_config = ConfigDict(populate_by_name=True)
    theme_name: str
    concept: str
    color_palette: Dict[str, str]
    typography: Dict[str, str]
    user_flows: List[UserFlowStep]
    view_blueprints: List[ViewSpecification]
    tailwind_tokens: Dict[str, Any]
    component_specs: Dict[str, str]
    interaction_contracts: Dict[str, str] = Field(default_factory=dict)
    weak_points: Optional[List[str]] = None
    open_questions: Optional[List[str]] = None
