/**
 * master workspace.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth for the SprintFounders frontend state.
 * Aligned with backend agent schemas (VANCE, ARIA, FELIX, etc.)
 */

export interface ViabilityScoring {
  pain_score: number;
  saturation_score: number;
  technical_score: number;
  monetization_score: number;
  viability_notes: string;
}

export interface Competitor {
  name: string;
  category: string;
  weakness: string;
}

export interface MarketResearch {
  icp: {
    summary: string;
    full_details: string;
  };
  market_size_estimation: {
    summary: string;
    full_details: string;
  };
  competitors: Competitor[];
  strategic_differentiators: string[];
  technical_barriers: Record<string, string>;
  regulatory_landscape: Record<string, string>;
  global_trends: string[];
  viability_scoring: ViabilityScoring;
}

export interface MVPScopeDetail {
  summary: string;
  full_details: string;
}

export interface RoadmapPhase {
  phase_name: string;
  duration: string;
  key_tasks: string[];
}

export interface DataSchemaColumn {
  name: string;
  type: string;
  is_primary_key?: boolean;
  is_foreign_key?: boolean;
  description: string;
}

export interface DataSchemaTable {
  table_name: string;
  columns: DataSchemaColumn[];
  description: string;
}

export interface TechStackItem {
  technology: string;
  role?: string;
  version?: string;
  justification?: string;
  rejected_alternative?: string;
}

export interface ProductArchitecture {
  mvp_scope: MVPScopeDetail | string;
  tech_stack: (string | TechStackItem)[];
  roadmap: RoadmapPhase[];
  infrastructure?: string;
  data_schema?: DataSchemaTable[];
}

export interface UserFlowStep {
  trigger: string;
  persona: string;
  happy_path: string[];
  exit_condition: string;
}

export interface ViewSpecification {
  view_name: string;
  layout_type: string;
  priority_widgets: string[];
  data_sources: string[];
}

export interface UIUXDesign {
  theme_name: string;
  concept: string;
  color_palette: Record<string, string>;
  typography: Record<string, string>;
  user_flows: UserFlowStep[];
  view_blueprints: ViewSpecification[];
  tailwind_tokens?: Record<string, any>;
  component_specs?: Record<string, string>;
  interaction_contracts?: Record<string, string>;
}

export interface PricingTier {
  tier_name: string;
  monthly_price: number;
  key_features: string[];
  revenue_mix_target: number;
}

export interface FinancialModel {
  pricing_tiers: PricingTier[];
  unit_economics_ledger: Record<string, number>;
  death_valley_analysis: Record<string, number>;
  survival_levers: string[];
  funding_milestones: string[];
  twelve_month_projection: Record<string, any>[];
  five_year_projection: Record<string, any>[];
  burn_rate_analysis?: string;
  detailed_break_even?: string;
  cfo_summary?: string;
  scenario_base_case_months_runway?: number;
  scenario_slow_growth_months_runway?: number;
}

export interface ExitScenario {
  exit_type: string;
  acquirer_profile: string;
  trigger_conditions: string;
  valuation_multiple: string;
  vc_return_math: string;
}

export interface DueDiligenceRisk {
  risk_category: string;
  risk_description: string;
  probability: string;
  deal_breaker_potential: string;
  mitigation_signal: string;
}

export interface VCAnalysis {
  vc_score: number;
  score_breakdown: Record<string, number>;
  critical_questions: string[];
  the_bull_case: string;
  the_bear_case: string;
  exit_scenarios: ExitScenario[];
  syndication_potential?: Record<string, string>;
  due_diligence_risks: DueDiligenceRisk[];
  viability_notes?: string;
}

export interface BuilderData {
  status?: 'pending' | 'building' | 'deployed' | 'error';
  execution_logs?: string;
  live_url?: string;
  files?: Record<string, string>;
  last_modified?: string;
}

export interface Workspace {
  id: string;
  user_id?: string;
  name: string;
  raw_idea: string;
  active_agent: string;
  current_phase: string;
  is_idea_locked: boolean;
  
  // Data Sections
  market_research?: MarketResearch;
  financial_model?: FinancialModel;
  vc_analysis?: VCAnalysis;
  product_architecture?: any; // To be refined if needed
  ui_ux_design?: UIUXDesign;
  builder_data?: BuilderData;
  
  // Validation Gates
  is_research_validated: boolean;
  is_cfo_validated: boolean;
  is_vc_validated: boolean;
  is_architect_validated: boolean;
  is_uiux_validated: boolean;
  
  // Metadata
  created_at: string;
  updated_at: string;
  activity_log?: any[];
  idea_history?: any[];
}
