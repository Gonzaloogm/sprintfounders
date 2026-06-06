"use client";

import React, { useState, forwardRef, useImperativeHandle } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AlertTriangle, Crosshair, ShieldCheck, TrendingUp, CheckCircle, ChevronRight, Target, BarChart2, Lightbulb, LineChart, DollarSign, Layers, Palette, Code, MonitorPlay, Sparkles, RotateCw, Wand2, Lock, LockKeyhole, ArrowRight, Loader2, Swords, Search, Hammer, Scale, Send, Square, Users } from "lucide-react";
import CFOView from "./CFOView";
import VCView from "./VCView";
import ArchitectureView from "./ArchitectureView";
import MVPBuilderView from "./MVPBuilderView";
import UIUXMasterView from "@/components/dashboard/UIUXMasterView";
import MarketResearchView from "./MarketResearchView";
import { ExpandableText } from "@/components/ui/ExpandableText";
import SmartExpandableText from "@/components/ui/SmartExpandableText";
import SmartAnalysisModal from "@/components/ui/SmartAnalysisModal";
import EmptyAgentState from "./EmptyAgentState";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";

interface SprintBoardProps {
    workspaceId: string;
    workspaceName?: string;
    rawIdea?: string;
    marketResearch?: any;
    productArchitecture?: any;
    financialModel?: any;
    vcAnalysis?: any;
    uiUXDesign?: any;
    builderData?: any;
    ideaHistory?: any[];
    isResearching: boolean;
    isArchitecting?: boolean;
    isUIUXing?: boolean;
    isCFOing?: boolean;
    isVCing?: boolean;
    isBuilding?: boolean;
    isIdeaLocked?: boolean;
    activeAgentName: string;
    onChangeAgentName: (name: string) => void;
    onRunResearch: (idea: string) => Promise<void> | void;
    onRunArchitect?: () => void;
    onRunUIUX?: () => void;
    onRunCFO?: () => void;
    onRunVC?: () => void;
    onRunVCPivot?: () => void;
    onStrategicPivot?: () => void;
    onRunBuild?: () => void;
    onFixBuild?: () => void;
    onRunIteration?: (prompt: string) => void;
    onRunAdaptation?: () => void;
    onRunNextPhase?: () => void;
    isAdapting?: boolean;
    onLockIdea?: () => void;
    onFinalizeArchitecture?: () => void;
    onUpdateWorkspace?: (workspace: any) => void;
    onCancelResearch?: () => void;
    onStopCurrentAgent?: () => void;
    setIsWorkspaceBusy: (busy: boolean) => void;
    // Validation Gate Props
    isResearchValidated?: boolean;
    isCFOValidated?: boolean;
    isVCValidated?: boolean;
    isArchitectValidated?: boolean;
    isUIUXValidated?: boolean;
    onProceed?: (currentPhase: string, nextAgent: string) => void;
    onReAnalyze?: (agent: string) => void;
    onGlobalPivot?: () => void;
}



// ─── Phase Navigation Component ─────────────────────────────────────────────

const PHASES = [
    { id: "market_research", name: "Market Research", label: "Research", icon: Search },
    { id: "cfo", name: "CFO", label: "Financials", icon: DollarSign },
    { id: "vc_simulator", name: "VC Simulator", label: "VC Gate", icon: LineChart },
    { id: "architect", name: "Architect", label: "Architecture", icon: Layers },
    { id: "ui_ux", name: "UI/UX", label: "UI Design", icon: Palette },
    { id: "builder", name: "Builder", label: "Builder", icon: Code }
];

function PhaseNavigation({ activeAgentName }: { activeAgentName: string }) {
    return (
        <div className="w-full h-8 flex items-center bg-[#030303]/20 backdrop-blur-3xl border-b border-white/[0.05] px-6 sticky top-0 z-30 overflow-x-auto no-scrollbar gap-2 shrink-0">
            {PHASES.map((phase, idx) => {
                const isActive = activeAgentName === phase.name;
                const Icon = phase.icon;

                return (
                    <React.Fragment key={phase.id}>
                        <div className={cn(
                                "flex items-center gap-2 px-3 py-1 transition-all group relative",
                                isActive ? "text-primary-brand" : "text-white/30"
                            )}>
                            <Icon className={cn("size-3")} />
                            <span className="text-[9px] font-black uppercase tracking-[0.1em] font-sans">{phase.label}</span>
                            {isActive && (
                                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-brand" />
                            )}
                        </div>
                        {idx < PHASES.length - 1 && (
                            <div className="w-4 h-px bg-white/10 shrink-0" />
                        )}
                    </React.Fragment>
                );
            })}
        </div>
    );
}


// ─── Main SprintBoard ────────────────────────────────────────────────────────

const SprintBoard = forwardRef<any, SprintBoardProps>((props, ref) => {
    const {
        workspaceId,
        workspaceName,
        rawIdea,
        marketResearch,
        productArchitecture,
        financialModel,
        vcAnalysis,
        uiUXDesign,
        builderData,
        ideaHistory = [],
        isResearching,
        isArchitecting,
        isUIUXing,
        isCFOing,
        isVCing,
        isBuilding,
        isIdeaLocked,
        activeAgentName,
        onChangeAgentName,
        onRunResearch,
        onRunArchitect,
        onRunUIUX,
        onRunCFO,
        onRunVC,
        onRunVCPivot,
        onStrategicPivot,
        onRunBuild,
        onFixBuild,
        onRunIteration,
        onRunAdaptation,
        onRunNextPhase,
        onLockIdea,
        onFinalizeArchitecture,
        onUpdateWorkspace,
        onCancelResearch,
        onStopCurrentAgent,
        setIsWorkspaceBusy,
        isAdapting,
        isResearchValidated,
        isCFOValidated,
        isVCValidated,
        isArchitectValidated,
        isUIUXValidated,
        onProceed,
        onReAnalyze,
        onGlobalPivot,
    } = props;
    const [messageDraft, setMessageDraft] = useState("");
    const [isDebating] = useState(true);
    const textareaRef = React.useRef<HTMLTextAreaElement>(null);
    const pivotAbortControllerRef = React.useRef<AbortController | null>(null);

    const [isRefining, setIsRefining] = useState(false);
    const [isProceeding, setIsProceeding] = useState(false);
    const [isAcceptingPivot, setIsAcceptingPivot] = useState(false);
    const [selectedAnalysis, setSelectedAnalysis] = useState<{ title: string; content: string; technicalData?: any; icon?: React.ReactNode } | null>(null);
    const [refinedIdea, setRefinedIdea] = useState<any>(null);
    const [inputError, setInputError] = useState("");

    const handleCancelGeneration = () => {
        if (isResearching && onCancelResearch) {
            onCancelResearch();
        } else if (isRefining || isAcceptingPivot) {
            if (pivotAbortControllerRef.current) pivotAbortControllerRef.current.abort();
            setIsRefining(false);
            setIsAcceptingPivot(false);
            setIsWorkspaceBusy(false);
        }
    };

    const handleAutoPivot = async () => {
        if (!workspaceId) return;
        setIsRefining(true);
        setIsWorkspaceBusy(true);
        pivotAbortControllerRef.current = new AbortController();
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${workspaceId}/auto-pivot`, {
                method: "POST",
                signal: pivotAbortControllerRef.current.signal
            });
            if (res.ok) {
                const data = await res.json();
                setRefinedIdea(data);
            } else {
                const errData = await res.json().catch(() => ({}));
                const errorMessage = errData.detail || "Auto-pivot failed";
                if (res.status === 400) {
                    console.warn(`Auto-pivot validation: ${errorMessage}`);
                } else {
                    console.error(`Auto-pivot error: ${res.status}`);
                }
            }
        } catch (err: any) {
            if (err.name === 'AbortError') {
                console.log("Auto-pivot cancelled by user.");
            } else {
                console.error("Auto-pivot network error:", err.message || err);
            }
        } finally {
            setIsRefining(false);
            setIsWorkspaceBusy(false);
        }
    };

    const handleAcceptPivot = async (improvedIdea: string) => {
        if (!workspaceId) return;
        setIsAcceptingPivot(true);
        setIsWorkspaceBusy(true);
        pivotAbortControllerRef.current = new AbortController();

        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${workspaceId}/accept-pivot`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    improved_idea: improvedIdea
                }),
                signal: pivotAbortControllerRef.current.signal
            });

            if (res.ok) {
                const data = await res.json();
                setRefinedIdea(null);
                if (onUpdateWorkspace) onUpdateWorkspace(data);
                
                // Sequential Action B: Trigger the Research Agent immediately after accepting pivot
                await onRunResearch(improvedIdea);
            } else {
                const errData = await res.json().catch(() => ({}));
                const errorMessage = errData.detail || "Failed to accept pivot";
                if (res.status === 400) {
                    console.warn(`Accept pivot validation: ${errorMessage}`);
                } else {
                    console.error(`Accept pivot error: ${res.status} - ${errorMessage}`);
                }
            }
        } catch (err: any) {
            if (err.name === 'AbortError') {
                console.log("Accept pivot cancelled by user.");
            } else {
                console.error("Accept pivot network error:", err.message || err);
            }
        } finally {
            setIsAcceptingPivot(false);
            setIsWorkspaceBusy(false);
        }
    };

    const handleSend = async () => {
        if (isIdeaLocked) {
            setInputError("The startup idea is locked and immutable. Any further changes must go through a formal Version Control process.");
            return;
        }
        const text = messageDraft.trim();
        if (!text || !workspaceId) return;

        // Frontend Fast-Fail Validation
        const distinctWords = new Set(text.toLowerCase().split(/\s+/)).size;
        if (text.length < 10 || distinctWords < 2) {
            setInputError("Please enter a valid, descriptive input.");
            return;
        }

        const ideaToSubmit = (marketResearch && rawIdea)
            ? `${rawIdea}\n\nAdditional Context: ${messageDraft}`
            : messageDraft;

        if (inputError) setInputError("");

        try {
            await onRunResearch(ideaToSubmit);
            setMessageDraft("");
            if (textareaRef.current) textareaRef.current.style.height = 'auto';
        } catch (err: any) {
            setInputError(err.message || "An unexpected error occurred.");
        }
    };

    const [isCopied, setIsCopied] = useState(false);

    const buildBusinessReport = (workspace: any, name: string): string => {
        const date = new Date().toLocaleDateString('en-US', { 
            year: 'numeric', month: 'long', day: 'numeric' 
        });
        const lines: string[] = [];

        lines.push(`# ${name || workspace.raw_idea || 'Sprint Report'}`);
        lines.push(`*Generated by SprintFounders · ${date}*`);
        lines.push(`*Workspace ID: ${workspace.id || id}*\n`);
        lines.push('---\n');

        // MARKET RESEARCH
        if (workspace.market_research) {
            const mr = workspace.market_research;
            lines.push('## 🔍 Market Research\n');
            lines.push(`| Metric | Score |`);
            lines.push(`|--------|-------|`);
            lines.push(`| Overall Viability | **${mr.viability_score}/100** (${mr.viability_level}) |`);
            lines.push(`| Pain Score | ${mr.viability_scoring?.pain_score ?? 'N/A'}/25 |`);
            lines.push(`| Market Score | ${mr.viability_scoring?.saturation_score ?? 'N/A'}/25 |`);
            lines.push(`| Monetization Score | ${mr.viability_scoring?.monetization_score ?? 'N/A'}/25 |`);
            lines.push(`| Technical Score | ${mr.viability_scoring?.technical_score ?? 'N/A'}/25 |\n`);

            if (mr.icp?.summary) {
                lines.push('### Ideal Customer Profile');
                lines.push(`> ${mr.icp.summary}\n`);
                if (mr.icp.full_details) lines.push(mr.icp.full_details + '\n');
            }

            if (mr.market_size_estimation) {
                lines.push('### Market Size');
                lines.push(`**${mr.market_size_estimation.summary}**\n`);
                if (mr.market_size_estimation.full_details) {
                    lines.push(mr.market_size_estimation.full_details + '\n');
                }
            }

            if (mr.strategic_differentiators?.length) {
                lines.push('### Strategic Differentiators');
                mr.strategic_differentiators.forEach((d: string) => lines.push(`- ${d}`));
                lines.push('');
            }

            if (mr.competitors?.length) {
                lines.push('### Competitive Landscape');
                lines.push(`| Company | Category | Key Weakness |`);
                lines.push(`|---------|----------|-------------|`);
                mr.competitors.forEach((c: any) => {
                    lines.push(`| **${c.name}** | ${c.category} | ${c.weakness} |`);
                });
                lines.push('');
            }

            if (mr.technical_barriers) {
                lines.push('### Technical Barriers');
                Object.entries(mr.technical_barriers).forEach(([k, v]) => {
                    lines.push(`**${k}:** ${v}\n`);
                });
            }

            if (mr.regulatory_landscape) {
                lines.push('### Regulatory Landscape');
                const rl = mr.regulatory_landscape;
                lines.push(`- **Primary Regulation:** ${rl.primary_regulation ?? 'N/A'}`);
                lines.push(`- **Timeline to Compliance:** ${rl.timeline_to_compliance ?? 'N/A'}`);
                lines.push(`- **Compliance Cost:** ${rl.compliance_cost_estimate ?? 'N/A'}\n`);
            }

            if (mr.viability_scoring?.viability_notes) {
                lines.push('### Analyst Notes');
                lines.push(`> ${mr.viability_scoring.viability_notes}\n`);
            }
            lines.push('---\n');
        }

        // FINANCIAL MODEL
        if (workspace.financial_model) {
            const fm = workspace.financial_model;
            lines.push('## 💰 Financial Model\n');

            if (fm.unit_economics) {
                const ue = fm.unit_economics;
                lines.push('### Unit Economics');
                lines.push(`| Metric | Value |`);
                lines.push(`|--------|-------|`);
                lines.push(`| Lifetime Value (LTV) | $${ue.lifetime_value?.toLocaleString() ?? 'N/A'} |`);
                lines.push(`| LTV:CAC Ratio | ${ue.ltv_to_cac_ratio ?? 'N/A'}x |`);
                lines.push(`| CAC Payback Period | ${ue.cac_payback_period_months ?? 'N/A'} months |`);
                lines.push(`| Gross Margin | ${((ue.gross_margin_percentage ?? 0) * 100).toFixed(0)}% |`);
                lines.push(`| Monthly Churn | ${((ue.monthly_churn_rate_percentage ?? 0) * 100).toFixed(1)}% |`);
                lines.push(`| Average ARPU | $${ue.average_revenue_per_user_monthly?.toLocaleString() ?? 'N/A'}/mo |`);
                lines.push(`| Blended CAC | $${ue.customer_acquisition_cost_blended?.toLocaleString() ?? 'N/A'} |\n`);
            }

            if (fm.pricing_tiers?.length) {
                lines.push('### Pricing Architecture');
                lines.push(`| Tier | Price | Target % |`);
                lines.push(`|------|-------|----------|`);
                fm.pricing_tiers.forEach((t: any) => {
                    lines.push(`| ${t.tier_name} | $${t.price_monthly?.toLocaleString()}/mo | ${((t.target_customer_percentage ?? 0) * 100).toFixed(0)}% |`);
                });
                lines.push('');
            }

            if (fm.runway_scenarios) {
                lines.push('### Runway Scenarios');
                const bc = fm.runway_scenarios.base_case;
                const sg = fm.runway_scenarios.slow_growth;
                if (bc) lines.push(`- **Base Case:** ${bc.total_months_runway} months runway`);
                if (sg) lines.push(`- **Slow Growth:** ${sg.total_months_runway} months runway\n`);
            }

            if (fm.survival_levers?.length) {
                lines.push('### Survival Levers');
                fm.survival_levers.forEach((l: string) => lines.push(`- ${l}`));
                lines.push('');
            }

            if (fm.cfo_verdict) {
                lines.push('### CFO Verdict');
                lines.push(`> ${fm.cfo_verdict}\n`);
            }
            lines.push('---\n');
        }

        // VC ANALYSIS
        if (workspace.vc_analysis) {
            const vc = workspace.vc_analysis;
            lines.push('## 📊 VC Analysis\n');
            lines.push(`**VC Score: ${vc.vc_score}/100**\n`);

            if (vc.score_breakdown) {
                lines.push('### Score Breakdown');
                lines.push(`| Dimension | Score | Max |`);
                lines.push(`|-----------|-------|-----|`);
                Object.entries(vc.score_breakdown).forEach(([k, v]) => {
                    lines.push(`| ${k} | ${v} | 25 |`);
                });
                lines.push('');
            }

            if (vc.critical_questions?.length) {
                lines.push('### Critical Questions');
                vc.critical_questions.forEach((q: string, i: number) => {
                    lines.push(`${i+1}. ${q}`);
                });
                lines.push('');
            }

            if (vc.the_bull_case) {
                lines.push('### Bull Case (100x Scenario)');
                lines.push(`> ${vc.the_bull_case}\n`);
            }

            if (vc.the_bear_case) {
                lines.push('### Bear Case (Fatal Flaw)');
                lines.push(`> ${vc.the_bear_case}\n`);
            }

            if (vc.exit_scenarios?.length) {
                lines.push('### Exit Scenarios');
                vc.exit_scenarios.forEach((e: any) => {
                    lines.push(`#### ${e.exit_type}`);
                    lines.push(`- **Acquirer:** ${e.acquirer_profile}`);
                    lines.push(`- **Trigger:** ${e.trigger_conditions}`);
                    lines.push(`- **Multiple:** ${e.valuation_multiple}`);
                    lines.push(`- **VC Return:** ${e.vc_return_math}\n`);
                });
            }

            if (vc.due_diligence_risks?.length) {
                lines.push('### Due Diligence Risks');
                lines.push(`| Category | Probability | Deal Breaker |`);
                lines.push(`|----------|-------------|--------------|`);
                vc.due_diligence_risks.forEach((r: any) => {
                    lines.push(`| ${r.risk_category} | ${r.probability ?? 'N/A'} | ${r.deal_breaker_potential ?? 'N/A'} |`);
                });
                lines.push('');
            }
            lines.push('---\n');
        }

        // ARCHITECTURE
        if (workspace.product_architecture) {
            const arch = workspace.product_architecture;
            lines.push('## 🏗 Technical Architecture\n');
            
            if (arch.mvp_scope?.summary) {
                lines.push('### MVP Scope');
                lines.push(`> ${arch.mvp_scope.summary}\n`);
            }

            if (arch.technical_stack?.length) {
                lines.push('### Tech Stack');
                lines.push(`| Role | Technology | Version | Justification |`);
                lines.push(`|------|-----------|---------|---------------|`);
                arch.technical_stack.forEach((t: any) => {
                    lines.push(`| ${t.role} | **${t.technology}** | ${t.version ?? 'latest'} | ${t.justification ?? ''} |`);
                });
                lines.push('');
            }

            if (arch.development_roadmap?.length) {
                lines.push('### Development Roadmap');
                arch.development_roadmap.forEach((phase: any, i: number) => {
                    lines.push(`#### Phase ${i+1}: ${phase.phase_name ?? phase.name ?? ''}`);
                    if (phase.key_tasks?.length) {
                        phase.key_tasks.forEach((t: string) => lines.push(`- ${t}`));
                    }
                    lines.push('');
                });
            }
            lines.push('---\n');
        }

        // UI/UX
        if (workspace.ui_ux_design) {
            lines.push('## 🎨 UI/UX Design System\n');
            lines.push('Full UI/UX specifications included in CLAUDE.md context file.\n');
            lines.push('---\n');
        }

        // BUILDER CODE
        if (workspace.builder_data?.files) {
            lines.push('## 💻 Generated Code Files\n');
            const files = workspace.builder_data.files as Record<string, string>;
            Object.entries(files).forEach(([filename, code]) => {
                const ext = filename.split('.').pop() || '';
                lines.push(`### \`${filename}\``);
                lines.push('```' + ext);
                lines.push(code as string);
                lines.push('```\n');
            });
        }

        return lines.join('\n');
    };

    const buildAIContext = (workspace: any, name: string): string => {
        const lines: string[] = [];
        const projectName = name || workspace.raw_idea || 'Project';

        lines.push(`# CLAUDE.md — AI Development Context`);
        lines.push(`# Project: ${projectName}`);
        lines.push(`# Generated by SprintFounders\n`);

        lines.push('## PROJECT OVERVIEW\n');
        lines.push(`You are building: **${projectName}**`);
        if (workspace.market_research?.icp?.summary) {
            lines.push(`\nTarget user: ${workspace.market_research.icp.summary}`);
        }
        if (workspace.market_research?.strategic_differentiators?.[0]) {
            lines.push(`\nCore differentiator: ${workspace.market_research.strategic_differentiators[0]}`);
        }
        lines.push('');

        // TECH STACK
        const arch = workspace.product_architecture;
        if (arch?.technical_stack?.length) {
            lines.push('## TECH STACK\n');
            lines.push('Use EXACTLY these technologies:\n');
            arch.technical_stack.forEach((t: any) => {
                lines.push(`- **${t.role}:** ${t.technology} ${t.version ?? ''}`);
                if (t.rejected_alternative) {
                    lines.push(`  - Do NOT use: ${t.rejected_alternative}`);
                }
            });
            lines.push('');
        }

        // DATABASE SCHEMA
        if (arch?.database_schema) {
            lines.push('## DATABASE SCHEMA\n');
            lines.push('```sql');
            const schema = arch.database_schema;
            if (typeof schema === 'string') {
                lines.push(schema);
            } else if (schema.tables?.length) {
                schema.tables.forEach((table: any) => {
                    lines.push(`-- Table: ${table.table_name}`);
                    lines.push(`CREATE TABLE ${table.table_name} (`);
                    if (table.columns?.length) {
                        table.columns.forEach((col: any, i: number) => {
                            const comma = i < table.columns.length - 1 ? ',' : '';
                            const pk = col.is_primary_key ? ' PRIMARY KEY' : '';
                            const fk = col.is_foreign_key ? ` REFERENCES ${col.references ?? ''}` : '';
                            lines.push(`  ${col.column_name} ${col.data_type}${pk}${fk}${comma}`);
                        });
                    }
                    lines.push(');\n');
                    if (table.description) lines.push(`-- ${table.description}\n`);
                });
            } else {
                lines.push(JSON.stringify(schema, null, 2));
            }
            lines.push('```\n');
        }

        // API ENDPOINTS
        if (arch?.api_endpoints?.length) {
            lines.push('## API ENDPOINTS\n');
            lines.push('Implement these endpoints:\n');
            arch.api_endpoints.forEach((ep: any) => {
                const method = ep.method ?? ep.http_method ?? 'GET';
                const path = ep.endpoint ?? ep.path ?? ep.route ?? '';
                const desc = ep.description ?? ep.purpose ?? '';
                lines.push(`### ${method} ${path}`);
                lines.push(`${desc}`);
                if (ep.request_body) lines.push(`Request: \`${JSON.stringify(ep.request_body)}\``);
                if (ep.response_schema) lines.push(`Response: \`${JSON.stringify(ep.response_schema)}\``);
                lines.push('');
            });
        }

        // MVP SCOPE
        if (arch?.mvp_scope) {
            lines.push('## MVP SCOPE\n');
            lines.push('Build ONLY these features for the MVP:\n');
            if (arch.mvp_scope.full_details) {
                lines.push(arch.mvp_scope.full_details);
            } else if (arch.mvp_scope.summary) {
                lines.push(arch.mvp_scope.summary);
            }
            lines.push('');
        }

        // DEVELOPMENT PHASES
        if (arch?.development_roadmap?.length) {
            lines.push('## IMPLEMENTATION ORDER\n');
            lines.push('Build in this exact order:\n');
            arch.development_roadmap.forEach((phase: any, i: number) => {
                lines.push(`### Phase ${i+1}: ${phase.phase_name ?? phase.name ?? ''}`);
                if (phase.key_tasks?.length) {
                    phase.key_tasks.forEach((t: string) => lines.push(`- [ ] ${t}`));
                }
                lines.push('');
            });
        }

        // DESIGN SYSTEM
        if (workspace.ui_ux_design) {
            const uiux = workspace.ui_ux_design;
            lines.push('## DESIGN SYSTEM\n');

            if (uiux.design_system?.color_palette) {
                lines.push('### Colors');
                lines.push('```css');
                Object.entries(uiux.design_system.color_palette).forEach(([k, v]) => {
                    lines.push(`--color-${k.toLowerCase().replace(/_/g,'-')}: ${v};`);
                });
                lines.push('```\n');
            }

            if (uiux.design_system?.typography) {
                lines.push('### Typography');
                lines.push('```css');
                Object.entries(uiux.design_system.typography).forEach(([k, v]) => {
                    lines.push(`--font-${k}: ${v};`);
                });
                lines.push('```\n');
            }

            if (uiux.interface_blueprints?.length) {
                lines.push('### Key Screens to Build');
                uiux.interface_blueprints.forEach((screen: any) => {
                    lines.push(`#### ${screen.view_name ?? screen.name}`);
                    lines.push(`Route: \`${screen.route ?? '/'}\``);
                    if (screen.priority_widgets?.length) {
                        lines.push('Components needed:');
                        screen.priority_widgets.forEach((w: string) => lines.push(`- ${w}`));
                    }
                    if (screen.sql_schema_source?.length) {
                        lines.push('Data sources:');
                        screen.sql_schema_source.forEach((s: string) => lines.push(`- \`${s}\``));
                    }
                    lines.push('');
                });
            }

            if (uiux.user_journey_maps?.length) {
                lines.push('### User Flows');
                uiux.user_journey_maps.forEach((journey: any) => {
                    lines.push(`#### ${journey.persona ?? journey.user_type}`);
                    lines.push(`Goal: ${journey.goal ?? ''}`);
                    if (journey.steps?.length) {
                        journey.steps.forEach((step: any, i: number) => {
                            const desc = typeof step === 'string' ? step : step.action ?? step.description ?? JSON.stringify(step);
                            lines.push(`${i+1}. ${desc}`);
                        });
                    }
                    lines.push('');
                });
            }
        }

        // ENVIRONMENT VARIABLES
        lines.push('## ENVIRONMENT VARIABLES REQUIRED\n');
        lines.push('```env');
        lines.push('# Database');
        lines.push('DATABASE_URL=');
        lines.push('');
        lines.push('# Authentication');
        lines.push('JWT_SECRET=');
        lines.push('SUPABASE_URL=');
        lines.push('SUPABASE_ANON_KEY=');
        lines.push('');
        
        // Add stack-specific env vars
        if (arch?.technical_stack) {
            const hasStripe = arch.technical_stack.some((t: any) => 
                t.technology?.toLowerCase().includes('stripe'));
            const hasRedis = arch.technical_stack.some((t: any) => 
                t.technology?.toLowerCase().includes('redis'));
            if (hasStripe) lines.push('STRIPE_SECRET_KEY=\nSTRIPE_WEBHOOK_SECRET=\n');
            if (hasRedis) lines.push('REDIS_URL=\n');
        }
        lines.push('```\n');

        // BUSINESS CONTEXT
        lines.push('## BUSINESS CONTEXT (do not over-engineer)\n');
        
        if (workspace.financial_model?.unit_economics) {
            const ue = workspace.financial_model.unit_economics;
            lines.push(`- Target ARPU: $${ue.average_revenue_per_user_monthly?.toLocaleString()}/month`);
            lines.push(`- Target CAC: $${ue.customer_acquisition_cost_blended?.toLocaleString()}`);
            lines.push(`- LTV:CAC target: ${ue.ltv_to_cac_ratio}x`);
        }

        if (workspace.vc_analysis?.the_bear_case) {
            lines.push(`\n**Critical risk to address in architecture:**`);
            lines.push(`> ${workspace.vc_analysis.the_bear_case}`);
        }

        lines.push('\n## INSTRUCTIONS FOR AI ASSISTANT\n');
        lines.push('1. Build incrementally — start with database models, then API, then frontend');
        lines.push('2. Follow the tech stack exactly — no substitutions without explicit approval');
        lines.push('3. The MVP scope is fixed — do not add features not listed above');
        lines.push('4. Use the database schema as the single source of truth');
        lines.push('5. Each API endpoint must match the specification above exactly');
        lines.push('6. Apply the design system tokens consistently across all components');
        lines.push('7. The user flows define the navigation structure — follow them');

        return lines.join('\n');
    };

    const handleCopyMarkdown = () => {
        let content = '';
        
        if (activeAgentName === 'Market Research' && marketResearch) {
            content = JSON.stringify(marketResearch, null, 2);
        } else if ((activeAgentName === 'CFO' || activeAgentName === 'Virtual CFO') && financialModel) {
            content = JSON.stringify(financialModel, null, 2);
        } else if ((activeAgentName === 'VC Simulator' || activeAgentName === 'VC') && vcAnalysis) {
            content = JSON.stringify(vcAnalysis, null, 2);
        } else if ((activeAgentName === 'Architect' || activeAgentName === 'Architecture') && productArchitecture) {
            content = JSON.stringify(productArchitecture, null, 2);
        } else if (activeAgentName === 'UI/UX' && uiUXDesign) {
            content = JSON.stringify(uiUXDesign, null, 2);
        } else if (activeAgentName === 'Builder' && builderData) {
            const files = builderData.files as Record<string, string>;
            if (files) {
                content = Object.entries(files)
                    .map(([name, code]) => `// FILE: ${name}\n${code}`)
                    .join('\n\n' + '='.repeat(50) + '\n\n');
            }
        }
        
        if (!content) {
            content = 'No data available for this agent yet.';
        }
        
        navigator.clipboard.writeText(content).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        });
    };

    const handleExportBusinessReport = () => {
        const workspaceObj = {
            id,
            raw_idea: rawIdea,
            market_research: marketResearch,
            financial_model: financialModel,
            vc_analysis: vcAnalysis,
            product_architecture: productArchitecture,
            ui_ux_design: uiUXDesign,
            builder_data: builderData
        };
        const exportName = workspaceName || rawIdea || "SprintFounders Project";
        const md = buildBusinessReport(workspaceObj, exportName);
        const blob = new Blob([md], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        
        const date = new Date().toISOString().split('T')[0];
        const safeName = exportName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        a.download = `sprint-${safeName}-${date}.md`;
        
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleExportAIContext = () => {
        const workspaceObj = {
            id,
            raw_idea: rawIdea,
            market_research: marketResearch,
            financial_model: financialModel,
            vc_analysis: vcAnalysis,
            product_architecture: productArchitecture,
            ui_ux_design: uiUXDesign,
            builder_data: builderData
        };
        const exportName = workspaceName || rawIdea || "SprintFounders Project";
        const md = buildAIContext(workspaceObj, exportName);
        const blob = new Blob([md], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        
        a.download = `CLAUDE.md`;
        
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    useImperativeHandle(ref, () => ({
        handleCopy: () => handleCopyMarkdown(),
        handleExportBusinessReport: () => handleExportBusinessReport(),
        handleExportAIContext: () => handleExportAIContext(),
    }));

    const isFullReanalyzing = isAcceptingPivot;
    const isPivoting = isRefining;
    const isInitialLoading = isResearching && (!marketResearch || !marketResearch.icp);
    const isManualRefining = isResearching && !!marketResearch?.icp;
    const isProcessing = isResearching || isArchitecting || isUIUXing || isCFOing || isVCing || isPivoting || isFullReanalyzing;
    const isVCPivoting = isVCing; // Shared load state for visual simplicity
    const hasViability = !!marketResearch && !!marketResearch.icp && !!marketResearch.viability_scoring;

    const renderMarketResearch = () => {
        if (!marketResearch) return (
            <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in duration-500">
                <div className="size-16 rounded-full border-2 border-primary-brand/20 border-t-primary-brand animate-spin" />
                <div className="text-center space-y-2">
                    <h3 className="text-white/40 text-[10px] font-black uppercase tracking-[0.3em] font-data">Data Acquisition in Progress</h3>
                    <p className="text-white/10 text-[8px] font-bold uppercase tracking-widest">Synchronizing Neural Market Fragments...</p>
                </div>
            </div>
        );

        return (
            <MarketResearchView 
                marketResearch={marketResearch}
                onAutoPivot={handleAutoPivot}
                isRefining={isRefining}
                refinedIdea={refinedIdea}
                onRejectPivot={() => setRefinedIdea(null)}
                onAcceptPivot={handleAcceptPivot}
                isIdeaLocked={isIdeaLocked}
                isProceeding={isProceeding}
                onProceed={onProceed}
                isCFOing={isCFOing}
                textareaRef={textareaRef}
            />
        );
    };

    const renderContent = () => {
        const isMarketResearchReady = !!marketResearch && Object.keys(marketResearch).length > 0;
        const isCFOReady = !!financialModel && Object.keys(financialModel).length > 0;
        const isVCReady = !!vcAnalysis && Object.keys(vcAnalysis).length > 0;
        const isArchitectReady = !!productArchitecture && Object.keys(productArchitecture).length > 0;
        const isUIUXReady = !!uiUXDesign && Object.keys(uiUXDesign as Record<string, unknown>).length > 0;

        if (isInitialLoading || isFullReanalyzing) {
            return (
                <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in duration-500">
                    <div className="size-12 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-center mb-4 shadow-2xl backdrop-blur-xl">
                       <Loader2 className="size-6 text-primary-brand animate-spin" />
                    </div>
                    <span className="text-[10px] font-black text-white/40 font-mono uppercase tracking-[0.2em]">
                        {isFullReanalyzing ? "System Re-calculating..." : "Synchronizing Phase..."}
                    </span>
                </div>
            );
        }

        switch (activeAgentName) {
            case "Market Research":
                if (!rawIdea && !isResearching) {
                    return (
                        <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in duration-700 w-full">
                            <EmptyAgentState 
                                icon={Search}
                                title="Market Analyst Ready"
                                description="Define your startup's core concept. Our primary agent will scour global markets to architect your strategic foundation."
                                showInput={true}
                                inputValue={messageDraft}
                                onInputChange={setMessageDraft}
                                inputPlaceholder="Describe your vision (e.g., 'A decentralized marketplace for vintage electronics with AI-verified authenticity')..."
                                actionLabel="Launch Sprint"
                                onAction={handleSend}
                                isBusy={isProcessing}
                                busyLabel="Scouring Global Markets..."
                                colorClassName="text-primary-brand"
                            />
                        </div>
                    );
                }
                return (
                    <div className="space-y-6">
                        {renderMarketResearch()}
                        
                        {/* ────── VIABILITY STATUS ────── */}
                        <div className="mt-4">
                            {isIdeaLocked && (
                                <div className="flex items-center gap-4 bg-zinc-900 border border-zinc-800 p-4 rounded-xl mt-6">
                                    <CheckCircle className="size-5 text-emerald-500" />
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Viability Assessment Finalized</span>
                                        <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mt-0.5">Proceeded to Architecture</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                );

            case "CFO":
                if (isCFOing && (!financialModel || Object.keys(financialModel).length === 0)) {
                    return (
                        <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in duration-500">
                            <div className="size-16 rounded-full border-2 border-emerald-500/20 border-t-emerald-500 animate-spin" />
                            <div className="text-center space-y-2 mt-6">
                                <h3 className="text-white/40 text-[10px] font-black uppercase tracking-[0.3em] font-data">Financial Modeling in Progress</h3>
                                <p className="text-white/10 text-[8px] font-bold uppercase tracking-widest">Simulating Unit Economics & Runway...</p>
                            </div>
                        </div>
                    );
                }
                return (
                    <div className="space-y-6">
                        <CFOView 

                            financialModel={financialModel} 
                            isCFOing={!!isCFOing} 
                            isIdeaLocked={isIdeaLocked}
                            onRunCFO={onRunCFO!}
                            onStop={onStopCurrentAgent!}
                            onRunVC={onRunVC}
                            onStrategicPivot={onRunVCPivot}
                        />
                        {isCFOReady && !isCFOing && (
                            <div className="flex flex-col items-center gap-3 pt-8 border-t border-white/5 pb-12 w-full">
                                <div className="flex justify-center gap-4 w-full">
                                    <button 
                                        onClick={() => onReAnalyze?.("CFO")}
                                        className="px-6 py-2 bg-white/5 text-white/60 text-[10px] font-bold uppercase tracking-widest border border-white/10 rounded-full hover:bg-white/10 transition-all flex items-center gap-2"
                                    >
                                        <RotateCw className="size-3" />
                                        RE-SIMULATE
                                    </button>
                                </div>
                                {!isCFOValidated && (
                                    <div className="flex flex-col items-center gap-2 w-full max-w-lg">
                                        <button 
                                            onClick={() => onProceed?.("CFO", "VC Simulator")}
                                            className="w-full px-8 py-4 bg-emerald-500 text-white text-sm font-black uppercase tracking-[0.15em] rounded-xl hover:bg-emerald-400 transition-all flex items-center justify-center gap-3 shadow-lg shadow-emerald-500/20"
                                        >
                                            VALIDATE & PROCEED TO VC SIMULATOR →
                                        </button>
                                        <p className="text-[9px] text-zinc-500 text-center font-mono tracking-wide">Proceeding validates this phase and moves to the next agent</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                );

            case "VC Simulator":
                if (isVCing && (!vcAnalysis || Object.keys(vcAnalysis).length === 0)) {
                    return (
                        <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in duration-500 w-full">
                            <div className="size-16 rounded-full border-2 border-rose-500/20 border-t-rose-500 animate-spin" />
                            <div className="text-center space-y-2 mt-6">
                                <h3 className="text-white/40 text-[10px] font-black uppercase tracking-[0.3em] font-data">VC Simulation in Progress</h3>
                                <p className="text-white/10 text-[8px] font-bold uppercase tracking-widest">Evaluating Thesis Against Market Risk...</p>
                            </div>
                        </div>
                    );
                }
                if (!isVCReady && !isVCing) {
                    return (
                        <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in duration-700 w-full">
                            <EmptyAgentState
                                icon={LineChart}
                                title="Engage VC Simulator"
                                description="Strategic pressure-testing, investor perspective, and deal-breaker analysis for your startup thesis."
                                actionLabel="Engage Strategic Review"
                                onAction={onRunVC || (() => {})}
                                isBusy={isVCing}
                                colorClassName="text-indigo-400"
                            />
                        </div>
                    );
                }
                return (
                    <div className="space-y-6">
                        <VCView
                            vcAnalysis={vcAnalysis}
                            isVCing={!!isVCing}
                            isWorkspaceBusy={!!isProcessing}
                            marketResearch={marketResearch}
                            isIdeaLocked={isIdeaLocked}
                            onRunVC={onRunVC!}
                            onRunVCPivot={onRunVCPivot}
                            onStop={onStopCurrentAgent!}
                            onLockIdea={onLockIdea!}
                            onGlobalPivot={onGlobalPivot}
                            hasProceeded={isVCValidated}
                            onSelectAgent={onChangeAgentName}
                        />
                        {isVCReady && !isVCing && (
                            <div className="flex flex-col items-center gap-3 pt-8 border-t border-white/5 pb-12 w-full">
                                <div className="flex justify-center gap-4 w-full">
                                    <button 
                                        onClick={() => onReAnalyze?.("VC Simulator")}
                                        className="px-6 py-2.5 bg-white/5 text-white/60 text-[10px] font-black uppercase tracking-[0.2em] border border-white/10 rounded-full hover:bg-white/10 transition-all flex items-center gap-3 font-data group"
                                    >
                                        <RotateCw className="size-3.5 group-hover:rotate-180 transition-transform duration-500" />
                                        RE-ANALYZE
                                    </button>

                                    <button 
                                        onClick={onGlobalPivot}
                                        className="px-6 py-2.5 bg-amber-500/10 text-amber-500 text-[10px] font-black uppercase tracking-[0.2em] border border-amber-500/20 rounded-full hover:bg-amber-500 hover:text-white transition-all flex items-center gap-3 font-data group"
                                    >
                                        <AlertTriangle className="size-3.5 group-hover:scale-110 transition-transform" />
                                        STRATEGIC PIVOT (RESET)
                                    </button>
                                </div>

                                {!isVCValidated && (
                                    <div className="flex flex-col items-center gap-2 w-full max-w-lg">
                                        <button 
                                            onClick={() => onProceed?.("VC Simulator", "Architect")}
                                            className="w-full px-8 py-4 bg-emerald-500 text-white text-sm font-black uppercase tracking-[0.15em] rounded-xl hover:bg-emerald-400 transition-all flex items-center justify-center gap-3 shadow-lg shadow-emerald-500/20"
                                        >
                                            VALIDATE & PROCEED TO ARCHITECT →
                                        </button>
                                        <p className="text-[9px] text-zinc-500 text-center font-mono tracking-wide">Proceeding validates this phase and moves to the next agent</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                );

            case "Architect":
                if (!isArchitectReady && !isArchitecting) {
                    return (
                        <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in duration-700 w-full">
                            <EmptyAgentState 
                                icon={Layers}
                                title="System Architecture Blueprint"
                                description="Generate technical blueprints, infrastructure choice design, and comprehensive tech stack mapping."
                                actionLabel="Generate Blueprint"
                                onAction={onRunArchitect || (() => {})}
                                isBusy={isArchitecting}
                                colorClassName="text-amber-400"
                            />
                        </div>
                    );
                }
                return (
                    <div className="space-y-6">
                        <ArchitectureView 
                            productArchitecture={productArchitecture} 
                            isArchitecting={!!isArchitecting} 
                            onRunArchitect={onRunArchitect!}
                            onStop={onStopCurrentAgent!}
                        />
                        {isArchitectReady && !isArchitecting && (
                            <div className="flex justify-center gap-4 pt-8 border-t border-white/5 pb-12">
                                <button 
                                    onClick={() => onReAnalyze?.("Architect")}
                                    className="px-6 py-2 bg-white/5 text-white/60 text-[10px] font-bold uppercase tracking-widest border border-white/10 rounded-full hover:bg-white/10 transition-all flex items-center gap-2"
                                >
                                    <RotateCw className="size-3" />
                                    RE-ANALYZE
                                </button>
                                {!isArchitectValidated && (
                                    (() => {
                                        const isSchemaValid = productArchitecture?.data_schema && Array.isArray(productArchitecture.data_schema) && productArchitecture.data_schema.length > 0;
                                        return (
                                            <button 
                                                onClick={() => isSchemaValid && onProceed?.("Architect", "UI/UX")}
                                                disabled={!isSchemaValid}
                                                className={cn(
                                                    "px-8 py-3 bg-primary-brand text-white text-xs font-black uppercase tracking-widest rounded-full transition-all flex items-center gap-3",
                                                    isSchemaValid ? "hover:bg-blue-600" : "opacity-50 cursor-not-allowed grayscale hover:bg-primary-brand"
                                                )}
                                            >
                                                PROCEED TO UI DESIGN
                                            </button>
                                        );
                                    })()
                                )}
                            </div>
                        )}
                    </div>
                );

            case "UI/UX":
                if (!isUIUXReady && !isUIUXing) {
                    return (
                        <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in duration-700 w-full">
                            <EmptyAgentState 
                                icon={Palette}
                                title="UI/UX Master Genesis"
                                description="Translate architectural blueprints into design tokens, layout systems, and interactive logic."
                                actionLabel="Initiate Design Protocol"
                                onAction={onRunUIUX || (() => {})}
                                isBusy={isUIUXing}
                                colorClassName="text-cyan-400"
                            />
                        </div>
                    );
                }
                return (
                    <div className="space-y-6">
                        <UIUXMasterView 
                            uiUXDesign={uiUXDesign} 
                            isUIUXing={!!isUIUXing} 
                            onRunUIUX={onRunUIUX!}
                            onStop={onStopCurrentAgent!}
                            onSelectAgent={onChangeAgentName}
                        />
                        {isUIUXReady && !isUIUXing && (
                            <div className="flex justify-center gap-4 pt-8 border-t border-white/5 pb-12">
                                <button 
                                    onClick={() => onReAnalyze?.("UI/UX")}
                                    className="px-6 py-2 bg-white/5 text-white/60 text-[10px] font-bold uppercase tracking-widest border border-white/10 rounded-full hover:bg-white/10 transition-all flex items-center gap-2"
                                >
                                    <RotateCw className="size-3" />
                                    RE-ANALYZE
                                </button>
                                {!isUIUXValidated && (
                                    <button 
                                        onClick={() => onProceed?.("UI/UX", "Builder")}
                                        className="px-8 py-3 bg-primary-brand text-white text-xs font-black uppercase tracking-widest rounded-full hover:bg-blue-600 transition-all flex items-center gap-3"
                                    >
                                        PROCEED TO BUILDER
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                );

            case "Builder":
                return (
                    <MVPBuilderView 
                        workspaceId={workspaceId}
                        builderData={builderData} 
                        roadmap={productArchitecture?.roadmap}
                        uiUXDesign={uiUXDesign}
                        isBuilding={!!isBuilding} 
                        onRunBuild={onRunBuild!} 
                        onFixBuild={onFixBuild} 
                        onRunIteration={onRunIteration!}
                        onRunNextPhase={onRunNextPhase!}
                        onStop={onStopCurrentAgent!}
                    />
                );

            default:
                return (
                    <div className="flex-1 flex flex-col items-center justify-center opacity-20">
                        <Loader2 className="size-8 animate-spin mb-4" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Routing Agent Hub...</span>
                    </div>
                );
        }
    };

    return (
        <main className="flex-1 flex flex-col bg-[#030303] relative min-h-0">

            {/* Slim Phase Navigation Bar */}
            <PhaseNavigation activeAgentName={activeAgentName} />

            {/* Global Agent Header: Compacted (Obsidian) */}
            <div className="flex items-center justify-between px-6 py-1.5 border-b border-white/[0.05] bg-[#030303]/40 backdrop-blur-xl z-20 shrink-0">
                <div className="flex items-center gap-4">
                    <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em] font-data">Uplink:</span>
                    <div className="flex items-center gap-2">
                        {(() => {
                            const phase = PHASES.find(p => p.name === activeAgentName);
                            const Icon = phase?.icon || Search;
                            return <Icon className="size-3 text-primary-brand" />;
                        })()}
                        <h2 className="text-white text-[11px] font-extrabold tracking-tight font-display uppercase">{activeAgentName}</h2>
                    </div>
                    <div className="w-px h-2 bg-white/10 mx-1" />
                    <div className="flex items-center gap-1.5">
                        <div className="size-1 rounded-full bg-primary-brand mt-1" />
                        <span className="text-[8px] font-black text-white/30 uppercase tracking-widest font-data">Telemetry Active</span>
                    </div>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-hidden flex flex-col relative w-full max-w-7xl mx-auto container">
                <div className="flex-1 px-6 py-6 space-y-6 flex flex-col relative w-full overflow-y-auto custom-scrollbar shadow-inner">
                    {renderContent()}
                </div>
            </div>

            {/* Universal Insight Modal Portal */}
            <SmartAnalysisModal
                isOpen={!!selectedAnalysis}
                onClose={() => setSelectedAnalysis(null)}
                title={selectedAnalysis?.title || ""}
                content={selectedAnalysis?.content || ""}
                technicalData={selectedAnalysis?.technicalData}
                icon={selectedAnalysis?.icon}
                subtitle="Market Intelligence Phase"
                showActions={!isIdeaLocked && !!activeAgentName}
                onLockIdea={() => {
                    setSelectedAnalysis(null);
                    onLockIdea?.();
                }}
                onStrategicPivot={() => {
                    setSelectedAnalysis(null);
                    onStrategicPivot?.();
                }}
                isIdeaLocked={isIdeaLocked}
            />


            {/* Input Area / Sealed Phase Recovery */}
            {isIdeaLocked ? (
                <div className="h-24 p-4 border-t border-white/5 bg-[#030303]/90 backdrop-blur-xl z-40 shrink-0 w-full flex items-center">
                    <div className="max-w-4xl mx-auto w-full flex items-center justify-between gap-4 bg-zinc-950 border border-zinc-800 py-3 px-6 rounded-2xl transition-all">
                        <div className="flex items-center gap-4">
                            <Lock className="size-5 text-emerald-500" />
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black text-white uppercase tracking-[0.2em] font-data">Ideation Phase Sealed</span>
                                <span className="text-[9px] text-white/40 uppercase tracking-widest font-sans mt-0.5">Specifications Frozen • Ready for Execution</span>
                            </div>
                        </div>
                        {isProcessing && (
                            <button
                                onClick={() => onStopCurrentAgent?.()}
                                className="size-10 bg-red-600/10 border border-red-500/20 text-red-500 hover:bg-red-600 hover:text-white rounded-xl flex items-center justify-center transition-all active:scale-95 group/stop shrink-0"
                                title="Stop Protocol"
                            >
                                <div className="size-3 bg-current rounded-sm" />
                            </button>
                        )}
                    </div>
                </div>
            ) : activeAgentName === "Market Research" && !!rawIdea && (
                <div className="p-4 border-t border-white/5 bg-[#030303]/90 backdrop-blur-xl z-40 shrink-0 w-full">
                    <div className="max-w-4xl mx-auto relative group flex gap-3 items-end">
                         {isProcessing && (
                            <button
                                onClick={() => onStopCurrentAgent?.()}
                                className="size-11 bg-red-600/10 border border-red-500/20 text-red-500 hover:bg-red-600 hover:text-white rounded-xl flex items-center justify-center transition-all active:scale-95 group/stop shrink-0 mb-0.5"
                                title="Stop Protocol"
                            >
                                <div className="size-3 bg-current rounded-sm" />
                            </button>
                        )}
                        <div className="relative flex-1">
                            <textarea
                                ref={textareaRef}
                                value={messageDraft}
                                onChange={(e) => {
                                    setMessageDraft(e.target.value);
                                    e.target.style.height = 'auto';
                                    e.target.style.height = e.target.scrollHeight + 'px';
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSend();
                                    }
                                }}
                                placeholder="Refine your strategic thesis or ask for specific market details..."
                                className="w-full bg-white/[0.02] border border-white/10 rounded-2xl py-4 pl-6 pr-14 text-sm text-white placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-[#0070f3]/50 focus:border-[#0070f3]/50 transition-all resize-none min-h-[52px] max-h-[200px] custom-scrollbar"
                                rows={1}
                            />
                            
                            <button
                                onClick={handleSend}
                                disabled={!messageDraft.trim() || isProcessing}
                                className="absolute right-2 bottom-2 size-10 bg-zinc-900 border border-zinc-800 text-white rounded-xl flex items-center justify-center hover:bg-zinc-800 disabled:opacity-20 transition-all active:scale-95"
                            >
                                <Send className="size-5" />
                            </button>
                        </div>
                    </div>
                    {inputError && (
                        <p className="max-w-4xl mx-auto mt-2 text-[10px] text-red-400 font-bold uppercase tracking-widest flex items-center gap-2">
                            <AlertTriangle className="size-3" /> {inputError}
                        </p>
                    )}
                </div>
            )}



        </main>
    );
});

export default SprintBoard;
