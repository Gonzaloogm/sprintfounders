"use client";

import React, { useState, forwardRef, useImperativeHandle } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AlertTriangle, ShieldCheck, TrendingUp, CheckCircle } from "lucide-react";
import CFOView from "./CFOView";
import VCView from "./VCView";
import ArchitectureView from "./ArchitectureView";
import MVPBuilderView from "./MVPBuilderView";
import UIUXMasterView from "@/components/dashboard/UIUXMasterView";
import { ExpandableText } from "@/components/ui/ExpandableText";
import SmartExpandableText from "@/components/ui/SmartExpandableText";
import SmartAnalysisModal from "@/components/ui/SmartAnalysisModal";
import { cn } from "@/lib/utils";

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
    isArchitecting: boolean;
    isUIUXing?: boolean;
    isCFOing: boolean;
    isVCing?: boolean;
    isBuilding?: boolean;
    isIdeaLocked?: boolean;
    activeAgentName: string;
    onChangeAgentName: (name: string) => void;
    onRunResearch: (idea: string) => Promise<void> | void;
    onRunArchitect: () => void;
    onRunUIUX?: () => void;
    onRunCFO: () => void;
    onRunVC?: () => void;
    onRunVCPivot?: () => void;
    onStrategicPivot?: () => void;
    onRunBuild?: () => void;
    onFixBuild?: () => void;
    onRunIteration?: (prompt: string) => void;
    onRunNextPhase?: () => void;
    onLockIdea: () => void;
    onFinalizeArchitecture?: () => void;
    onUpdateWorkspace?: (workspace: any) => void;
    onCancelResearch?: () => void;
    onStopCurrentAgent?: () => void;
    setIsWorkspaceBusy: (busy: boolean) => void;
}



// ─── Viability Traffic Light Component ───────────────────────────────────────

function ViabilityGate({
    viabilityScore,
    viabilityLevel,
    viabilityNotes,
    painScore,
    saturationScore,
    technicalScore,
    monetizationScore,
    isCFOing,
    onProceed,
    onAutoPivot,
    isRefining,
    refinedIdea,
    onRejectPivot,
    onAcceptPivot,
    isIdeaLocked,
    textareaRef,
}: {
    viabilityScore: number;
    viabilityLevel: string;
    viabilityNotes: string;
    painScore?: number;
    saturationScore?: number;
    technicalScore?: number;
    monetizationScore?: number;
    isCFOing: boolean;
    onProceed: () => void;
    onAutoPivot: () => void;
    isRefining: boolean;
    refinedIdea: any;
    onRejectPivot: () => void;
    onAcceptPivot: (idea: string) => void;
    isIdeaLocked: boolean;
    textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
}) {
    const isHigh = viabilityLevel === "High";
    const isMod = viabilityLevel === "Moderate";
    const isLow = viabilityLevel === "Low";

    const colorClasses = isHigh
        ? { border: "border-green-500/50", bg: "bg-green-500/10", text: "text-green-400", bar: "bg-green-500", badge: "bg-green-500/20 text-green-400 border-green-500/30", glow: "shadow-[0_0_20px_rgba(34,197,94,0.2)]" }
        : isMod
            ? { border: "border-amber-500/50", bg: "bg-amber-500/10", text: "text-amber-400", bar: "bg-amber-500", badge: "bg-amber-500/20 text-amber-400 border-amber-500/30", glow: "shadow-[0_0_20px_rgba(245,158,11,0.2)]" }
            : { border: "border-red-500/50", bg: "bg-red-500/10", text: "text-red-400", bar: "bg-red-500", badge: "bg-red-500/20 text-red-400 border-red-500/30", glow: "shadow-[0_0_20px_rgba(239,68,68,0.2)]" };

    return (
        <Card className={`bg-surface-dark ${colorClasses.border} text-white ${colorClasses.glow} transition-all duration-500 animate-in fade-in slide-in-from-bottom-4 md:col-span-2`}>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className={`size-10 rounded-xl ${colorClasses.bg} flex items-center justify-center`}>
                            {isLow ? (
                                <AlertTriangle className={`size-5 ${colorClasses.text}`} />
                            ) : isHigh ? (
                                <ShieldCheck className={`size-5 ${colorClasses.text}`} />
                            ) : (
                                <TrendingUp className={`size-5 ${colorClasses.text}`} />
                            )}
                        </div>
                        <div>
                            <CardTitle className="text-lg">Viability Assessment</CardTitle>
                            <p className="text-xs text-slate-500 mt-0.5">Human-in-the-Loop Gate</p>
                        </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${colorClasses.badge}`}>
                        {viabilityLevel}
                    </span>
                </div>
            </CardHeader>
            <CardContent className="space-y-5">
                {/* Score Bar */}
                <div>
                    <div className="flex justify-between text-xs mb-2">
                        <span className="text-slate-400">Viability Score</span>
                        <span className={`font-mono font-bold ${colorClasses.text}`}>{viabilityScore}/100</span>
                    </div>
                    <div className="w-full h-2.5 bg-background-dark rounded-full overflow-hidden">
                        <div
                            className={`h-full ${colorClasses.bar} rounded-full transition-all duration-1000 ease-out`}
                            style={{ width: `${viabilityScore}%` }}
                        />
                    </div>
                </div>

                {/* Sub-Scores Grid */}
                {(painScore !== undefined || saturationScore !== undefined) && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
                        {painScore !== undefined && (
                            <div className="bg-background-dark p-2.5 rounded-lg border border-border-dark flex flex-col justify-center">
                                <div className="flex justify-between items-end mb-1">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Pain</span>
                                    <span className="text-xs font-mono text-slate-300">{painScore}/25</span>
                                </div>
                                <div className="w-full h-1.5 bg-surface-dark rounded-full overflow-hidden">
                                    <div className="h-full bg-slate-400 rounded-full" style={{ width: `${(painScore / 25) * 100}%` }} />
                                </div>
                            </div>
                        )}
                        {saturationScore !== undefined && (
                            <div className="bg-background-dark p-2.5 rounded-lg border border-border-dark flex flex-col justify-center">
                                <div className="flex justify-between items-end mb-1">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Niche</span>
                                    <span className="text-xs font-mono text-slate-300">{saturationScore}/25</span>
                                </div>
                                <div className="w-full h-1.5 bg-surface-dark rounded-full overflow-hidden">
                                    <div className="h-full bg-slate-400 rounded-full" style={{ width: `${(saturationScore / 25) * 100}%` }} />
                                </div>
                            </div>
                        )}
                        {technicalScore !== undefined && (
                            <div className="bg-background-dark p-2.5 rounded-lg border border-border-dark flex flex-col justify-center">
                                <div className="flex justify-between items-end mb-1">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Tech</span>
                                    <span className="text-xs font-mono text-slate-300">{technicalScore}/25</span>
                                </div>
                                <div className="w-full h-1.5 bg-surface-dark rounded-full overflow-hidden">
                                    <div className="h-full bg-slate-400 rounded-full" style={{ width: `${(technicalScore / 25) * 100}%` }} />
                                </div>
                            </div>
                        )}
                        {monetizationScore !== undefined && (
                            <div className="bg-background-dark p-2.5 rounded-lg border border-border-dark flex flex-col justify-center">
                                <div className="flex justify-between items-end mb-1">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Revenue</span>
                                    <span className="text-xs font-mono text-slate-300">{monetizationScore}/25</span>
                                </div>
                                <div className="w-full h-1.5 bg-surface-dark rounded-full overflow-hidden">
                                    <div className="h-full bg-slate-400 rounded-full" style={{ width: `${(monetizationScore / 25) * 100}%` }} />
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Notes */}
                <ExpandableText text={viabilityNotes} clamp={3} className="italic border-l-2 border-slate-700 pl-3" />

                {/* Auto-Pivot CTA (Available for all levels) */}
                <div className="pt-2 border-t border-border-dark/50">
                    {refinedIdea ? (
                        <div className="bg-background-dark border border-border-dark rounded-xl p-4 space-y-4 animate-in fade-in slide-in-from-top-4">
                            <div className="flex items-center gap-2 border-b border-border-dark pb-2 mb-2">
                                <span className="material-symbols-outlined text-accent-purple text-[20px]">auto_awesome</span>
                                <h4 className="text-white font-bold text-sm">AI Strategic Pivot</h4>
                            </div>
                            <div className="space-y-3">
                                <div>
                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Improved Idea</span>
                                    <p className="text-sm text-white mt-1 leading-relaxed bg-surface-dark p-3 rounded-lg border border-border-dark">
                                        {refinedIdea.improved_idea}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Pivot Rationale</span>
                                    <p className="text-sm text-slate-300 mt-1 italic leading-relaxed border-l-2 border-accent-purple pl-3">
                                        {refinedIdea.pivot_rationale}
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={onRejectPivot}
                                    className="flex-1 px-4 py-2 border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800 font-semibold rounded-xl transition-colors text-sm"
                                >
                                    Reject Pivot
                                </button>
                                <button
                                    onClick={() => onAcceptPivot(refinedIdea.improved_idea)}
                                    className="flex-1 px-4 py-2 bg-accent-purple hover:bg-accent-purple/90 text-white font-bold rounded-xl shadow-lg shadow-accent-purple/20 transition-all text-sm flex items-center justify-center gap-2"
                                >
                                    Accept & Re-Analyze
                                </button>
                            </div>
                        </div>
                    ) : !isIdeaLocked && (
                        <button
                            onClick={() => {
                                if (isHigh) {
                                    if (window.confirm("Your idea already has a High viability score. Pivoting might alter the core concept and lower the score. Are you sure you want the AI to alter your idea?")) {
                                        onAutoPivot();
                                    }
                                } else {
                                    onAutoPivot();
                                }
                            }}
                            disabled={isCFOing || isRefining}
                            className="w-full px-4 py-3 bg-surface-dark border border-accent-purple/50 text-accent-purple hover:bg-accent-purple/10 font-bold rounded-xl transition-all shadow-[0_0_15px_rgba(168,85,247,0.1)] hover:shadow-[0_0_20px_rgba(168,85,247,0.2)] disabled:opacity-50 flex items-center justify-center gap-2 text-sm"
                        >
                            {isRefining ? (
                                <>
                                    <span className="material-symbols-outlined text-[18px] animate-spin">sync</span>
                                    Strategizing Pivot...
                                </>
                            ) : (
                                <>
                                    Auto-Pivot Idea with AI
                                </>
                            )}
                        </button>
                    )}
                </div>

                {/* Primary Proceed CTA / Warnings */}
                {(isLow || isMod) ? (
                    <div className="space-y-4 pt-2">
                        <div className={`flex items-start gap-2 p-3 border rounded-lg ${isLow ? 'bg-red-500/5 border-red-500/20' : 'bg-amber-500/5 border-amber-500/20'}`}>
                            <AlertTriangle className={`size-4 mt-0.5 shrink-0 ${isLow ? 'text-red-400' : 'text-amber-400'}`} />
                            <p className={`text-xs ${isLow ? 'text-red-300' : 'text-amber-300'}`}>
                                <span className="font-bold">{isLow ? 'Warning:' : 'Notice:'}</span> {isLow ? 'This idea scored below the viability threshold. Consider refining your value proposition, narrowing the target market, or identifying a stronger technical moat before proceeding.' : 'This idea has moderate viability. Consider pivoting to a stronger moat or niche to improve your chances.'}
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={onProceed}
                                disabled={isCFOing || isRefining}
                                className={`flex-1 px-4 py-3 border ${isLow ? 'border-red-500/30 text-red-400 hover:bg-red-500/10' : 'border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800'} font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm`}
                            >
                                {isCFOing ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <span className="material-symbols-outlined text-[16px] animate-spin">sync</span>
                                        Generating Finance Model...
                                    </span>
                                ) : (isLow ? "Proceed Anyway (Override)" : "Proceed Anyway")}
                            </button>
                            <button
                                onClick={() => textareaRef?.current?.focus()}
                                className="flex-1 px-4 py-3 bg-surface-dark border border-border-dark text-slate-400 hover:text-white hover:border-slate-500 font-medium rounded-xl text-sm justify-center items-center flex transition-all active:scale-[0.98] group"
                            >
                                <span className="group-hover:scale-110 transition-transform mr-1">💡</span> Refine idea below
                            </button>
                        </div>
                    </div>
                ) : (
                    <button
                        onClick={onProceed}
                        disabled={isCFOing}
                        className="w-full px-6 py-3.5 bg-[#2563eb] hover:bg-blue-700 text-white font-bold rounded-xl transition-all active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 group relative overflow-hidden border-none shadow-none"
                    >
                        <div className="absolute inset-0 bg-white/10 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out z-0"></div>
                        {isCFOing ? (
                            <>
                                <span className="material-symbols-outlined text-xl relative z-10 animate-spin">sync</span>
                                <span className="relative z-10">Generating Finance Model...</span>
                            </>
                        ) : (
                            <>
                                <span className="material-symbols-outlined text-xl relative z-10 transition-transform group-hover:rotate-12">payments</span>
                                <span className="relative z-10">PROCEED TO CFO</span>
                            </>
                        )}
                    </button>
                )}
            </CardContent>
        </Card>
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
        onRunNextPhase,
        onLockIdea,
        onFinalizeArchitecture,
        onUpdateWorkspace,
        onCancelResearch,
        onStopCurrentAgent,
        setIsWorkspaceBusy,
    } = props;
    const [messageDraft, setMessageDraft] = useState("");
    const [isDebating] = useState(true);
    const textareaRef = React.useRef<HTMLTextAreaElement>(null);
    const pivotAbortControllerRef = React.useRef<AbortController | null>(null);

    const [isRefining, setIsRefining] = useState(false);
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
                    raw_idea: improvedIdea
                }),
                signal: pivotAbortControllerRef.current.signal
            });

            if (res.ok) {
                const data = await res.json();
                setRefinedIdea(null);
                if (onUpdateWorkspace) onUpdateWorkspace(data);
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

    const generateMarkdownString = () => {
        let content = `# Sprint Founders - ${(workspaceName || "New Project").toUpperCase()}\n`;
        content += `Generated: ${new Date().toLocaleDateString()}\n\n`;

        if (marketResearch && Object.keys(marketResearch).length > 0) {
            content += `## Market Research\n\n`;
            if (marketResearch.icp) content += `### Ideal Customer Profile\n${marketResearch.icp}\n\n`;
            if (marketResearch.market_size_estimation) content += `### Market Size Estimation\n${marketResearch.market_size_estimation}\n\n`;
            if (marketResearch.strategic_differentiators && marketResearch.strategic_differentiators.length > 0) {
                content += `### Strategic Differentiators\n`;
                marketResearch.strategic_differentiators.forEach((diff: string) => {
                    content += `- ${diff}\n`;
                });
                content += `\n`;
            }
            if (marketResearch.competitors && marketResearch.competitors.length > 0) {
                content += `### Competitor Analysis\n`;
                marketResearch.competitors.forEach((comp: any) => {
                    content += `- **${comp.name}**: ${comp.weakness}\n`;
                });
                content += `\n`;
            }
            if (marketResearch.viability_score !== undefined) {
                content += `### Viability Assessment\nScore: ${marketResearch.viability_score}/100 (${marketResearch.viability_level})\nNotes: ${marketResearch.viability_notes}\n\n`;
            }
        }

        if (productArchitecture && Object.keys(productArchitecture).length > 0) {
            content += `## Product Architecture\n\n`;
            if (productArchitecture.mvp_scope) content += `### Strict MVP Scope\n${productArchitecture.mvp_scope}\n\n`;
            if (productArchitecture.tech_stack && productArchitecture.tech_stack.length > 0) {
                content += `### Modern Tech Stack\n${productArchitecture.tech_stack.join(', ')}\n\n`;
            }
            if (productArchitecture.roadmap && productArchitecture.roadmap.length > 0) {
                content += `### Step-by-Step Roadmap\n`;
                productArchitecture.roadmap.forEach((phase: any) => {
                    content += `#### ${phase.phase_name} (${phase.duration})\n`;
                    if (phase.key_tasks) {
                        phase.key_tasks.forEach((task: string) => {
                            content += `- ${task}\n`;
                        });
                    }
                    content += `\n`;
                });
            }
        }

        if (financialModel && Object.keys(financialModel).length > 0) {
            content += `## Financial Model\n\n`;
            if (financialModel.pricing_tiers && financialModel.pricing_tiers.length > 0) {
                content += `### Pricing Tiers\n`;
                financialModel.pricing_tiers.forEach((tier: any) => {
                    content += `- **${tier.tier_name}**: $${tier.monthly_price}/mo - ${tier.features.join(', ')}\n`;
                });
                content += `\n`;
            }
            if (financialModel.break_even_metrics) {
                content += `### Break-even Metrics\n`;
                content += `- Target MRR: $${financialModel.break_even_metrics.target_mrr?.toLocaleString()}\n`;
                content += `- Customers Needed: ${financialModel.break_even_metrics.customers_needed}\n\n`;
            }
        }

        if (vcAnalysis && Object.keys(vcAnalysis).length > 0) {
            content += `## VC Simulator Analysis\n\n`;
            content += `### Funding Probability: ${vcAnalysis.vc_score}%\n\n`;
            if (vcAnalysis.the_bear_case) content += `### The Bear Case\n${vcAnalysis.the_bear_case}\n\n`;
            if (vcAnalysis.critical_questions && vcAnalysis.critical_questions.length > 0) {
                content += `### Critical Questions\n`;
                vcAnalysis.critical_questions.forEach((q: string) => {
                    content += `- ${q}\n`;
                });
                content += `\n`;
            }
        }

        return content;
    };

    const handleCopyMarkdown = () => {
        const content = generateMarkdownString();
        navigator.clipboard.writeText(content).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        });
    };

    const handleExport = () => {
        const content = generateMarkdownString();
        const blob = new Blob([content], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const safeName = (workspaceName || "sprint").replace(/[^a-z0-9]/gi, '_').toLowerCase();
        a.download = `${safeName}_sprint.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    useImperativeHandle(ref, () => ({
        handleCopy: () => handleCopyMarkdown(),
        handleExport: () => handleExport(),
    }));

    const isFullReanalyzing = isAcceptingPivot;
    const isPivoting = isRefining;
    const isInitialLoading = isResearching && (!marketResearch || !marketResearch.icp);
    const isManualRefining = isResearching && !!marketResearch?.icp;
    const isProcessing = isResearching || isArchitecting || isUIUXing || isCFOing || isVCing || isPivoting || isFullReanalyzing;
    const isVCPivoting = isVCing; // Shared load state for visual simplicity
    const hasViability = marketResearch && marketResearch.icp && marketResearch.viability_score !== undefined;

    return (
        <main className="flex-1 flex flex-col bg-background-dark relative min-h-0">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />


            {/* Content Area */}
            <div className={`flex-1 overflow-y-auto px-6 pt-0 ${activeAgentName === "Market Research" && (marketResearch?.icp || isIdeaLocked) ? 'pb-12' : 'pb-24'} space-y-6 flex flex-col relative w-full`}>

                {isInitialLoading || isFullReanalyzing ? (
                    <div className="flex-1 flex flex-col items-center justify-center opacity-70 animate-in fade-in zoom-in-95 duration-500">
                        <div className="size-16 rounded-2xl bg-surface-dark border border-border-dark flex items-center justify-center mb-4 shadow-xl">
                            <span className="material-symbols-outlined text-[32px] text-accent-purple animate-spin">sync</span>
                        </div>
                        <h3 className="text-white text-lg font-bold mb-2">
                            {isFullReanalyzing ? "Re-Analyzing Market Viability..." : "Analyzing Market Viability..."}
                        </h3>
                        <p className="text-slate-400 text-sm max-w-sm text-center">
                            {isFullReanalyzing
                                ? "Re-evaluating competitors, estimating market size, and calculating a new viability score for your pivot."
                                : "Analyzing competitors, estimating market size, and calculating viability score."}
                        </p>
                    </div>
                ) : (!marketResearch || !marketResearch.icp) ? (
                    <div className="flex-1 flex flex-col items-center justify-center opacity-70 animate-in fade-in zoom-in-95 duration-500">
                        <div className="size-16 rounded-2xl bg-surface-dark border border-border-dark flex items-center justify-center mb-4 shadow-xl">
                            <span className="material-symbols-outlined text-[32px] text-slate-400 animate-pulse">forum</span>
                        </div>
                        <h3 className="text-white text-lg font-bold mb-2">Awaiting Sprint Initiation</h3>
                        <p className="text-slate-400 text-sm max-w-sm text-center">
                            Submit your startup idea below. The Market Research agent will analyze it and present a viability assessment for your review.
                        </p>
                    </div>
                ) : activeAgentName === "Market Research" ? (
                    <>
                        {/* Market Research Cards */}
                        <div className="flex items-center justify-between mb-8">
                            <span className="text-xs font-mono text-slate-500 bg-surface-dark px-3 py-1 rounded-full border border-border-dark">
                                Market Research Generated
                            </span>
                            
                            {/* Viability Score Card: Permanent & Elegant */}
                            <div className="bg-[#1e1e1e] border border-white/5 rounded-xl px-5 py-3 shadow-2xl flex items-center gap-4 animate-in fade-in slide-in-from-right-4 duration-700">
                                <div className="flex flex-col">
                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Viability Score</span>
                                    <div className="flex items-end gap-1.5">
                                        <span className="text-xl font-black text-white leading-none tracking-tighter">{marketResearch.viability_score}</span>
                                        <span className="text-[10px] font-bold text-slate-600 mb-0.5">/100</span>
                                    </div>
                                </div>
                                <div className="h-8 w-px bg-white/5" />
                                <div className="flex flex-col">
                                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1 text-right">Status</span>
                                    <span className={cn(
                                        "text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded",
                                        marketResearch.viability_level === "High" ? "bg-green-500/10 text-green-400" :
                                        marketResearch.viability_level === "Moderate" ? "bg-amber-500/10 text-amber-400" : "bg-red-500/10 text-red-400"
                                    )}>
                                        {marketResearch.viability_level} VIABILITY
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                            {/* ICP Card */}
                            <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-primary/50 transition-colors">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="size-8 rounded bg-primary/20 flex items-center justify-center text-primary">
                                            <span className="material-symbols-outlined text-[20px]">target</span>
                                        </div>
                                        <CardTitle className="text-lg">Ideal Customer Profile</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-slate-300 line-clamp-3 mb-4">
                                        {marketResearch.icp?.summary ?? marketResearch.icp}
                                    </p>
                                    {marketResearch.icp && (
                                        <button 
                                            onClick={() => setSelectedAnalysis({ 
                                                title: "Ideal Customer Profile", 
                                                content: marketResearch.icp?.full_details ?? marketResearch.icp, 
                                                technicalData: { context: "Target Audience Insights" },
                                                icon: <span className="material-symbols-outlined">target</span>
                                            })}
                                            className="text-xs font-bold text-primary hover:text-blue-400 transition-colors flex items-center gap-1"
                                        >
                                            Read Full Analysis <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                                        </button>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Market Size Card */}
                            <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-accent-cyan/50 transition-colors">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="size-8 rounded bg-accent-cyan/20 flex items-center justify-center text-accent-cyan">
                                            <span className="material-symbols-outlined text-[20px]">monitoring</span>
                                        </div>
                                        <CardTitle className="text-lg">Market Size Estimation</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-slate-300 line-clamp-3 mb-4">
                                        {marketResearch.market_size_estimation?.summary ?? marketResearch.market_size_estimation}
                                    </p>
                                    {marketResearch.market_size_estimation && (
                                        <button 
                                            onClick={() => setSelectedAnalysis({ 
                                                title: "Market Size Estimation", 
                                                content: marketResearch.market_size_estimation?.full_details ?? marketResearch.market_size_estimation, 
                                                technicalData: { context: "TAM/SAM/SOM Breakdown" },
                                                icon: <span className="material-symbols-outlined">monitoring</span>
                                            })}
                                            className="text-xs font-bold text-accent-cyan hover:text-cyan-400 transition-colors flex items-center gap-1"
                                        >
                                            Read Full Analysis <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                                        </button>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Competitors Card */}
                            <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-accent-purple/50 transition-colors md:col-span-2">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="size-8 rounded bg-accent-purple/20 flex items-center justify-center text-accent-purple">
                                            <span className="material-symbols-outlined text-[20px]">swords</span>
                                        </div>
                                        <CardTitle className="text-lg">Competitor Analysis</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {marketResearch?.competitors?.map((comp: any, idx: number) => (
                                            <div key={idx} className="bg-background-dark p-4 rounded-lg border border-border-dark">
                                                <h4 className="font-bold text-white mb-2">{comp.name}</h4>
                                                <p className="text-xs text-slate-400"><span className="text-red-400 font-semibold">Weakness:</span> {comp.weakness}</p>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Strategic Differentiators Card */}
                            <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-green-500/50 transition-colors md:col-span-2">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="size-8 rounded bg-green-500/20 flex items-center justify-center text-green-500">
                                            <span className="material-symbols-outlined text-[20px]">lightbulb</span>
                                        </div>
                                        <CardTitle className="text-lg">Strategic Differentiators</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <ul className="list-disc pl-5 space-y-2">
                                        {marketResearch?.strategic_differentiators?.map((diff: string, idx: number) => (
                                            <li key={idx} className="text-sm text-slate-300">{diff}</li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>

                            {/* Technical Barriers Card [NEW] */}
                            <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-amber-500/50 transition-colors">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="size-8 rounded bg-amber-500/20 flex items-center justify-center text-amber-500">
                                            <span className="material-symbols-outlined text-[20px]">engineering</span>
                                        </div>
                                        <CardTitle className="text-lg">Technical Barriers</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-slate-300 line-clamp-3 mb-4">{marketResearch.technical_barriers || "No critical technical barriers identified."}</p>
                                    {marketResearch.technical_barriers && (
                                        <button 
                                            onClick={() => setSelectedAnalysis({ 
                                                title: "Technical Barriers Analysis", 
                                                content: marketResearch.technical_barriers, 
                                                technicalData: { context: "Engineering Hurdles & Backend Complexity" },
                                                icon: <span className="material-symbols-outlined">engineering</span>
                                            })}
                                            className="text-xs font-bold text-amber-500 hover:text-amber-400 transition-colors flex items-center gap-1"
                                        >
                                            Read Full Audit <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                                        </button>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Regulatory Landscape Card [NEW] */}
                            <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-sky-500/50 transition-colors">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="size-8 rounded bg-sky-500/20 flex items-center justify-center text-sky-500">
                                            <span className="material-symbols-outlined text-[20px]">gavel</span>
                                        </div>
                                        <CardTitle className="text-lg">Regulatory Landscape</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-slate-300 line-clamp-3 mb-4">{marketResearch.regulatory_landscape || "No significant regulatory hurdles found."}</p>
                                    {marketResearch.regulatory_landscape && (
                                        <button 
                                            onClick={() => setSelectedAnalysis({ 
                                                title: "Regulatory Compliance Audit", 
                                                content: marketResearch.regulatory_landscape, 
                                                technicalData: { context: "Legal & Regulatory Framework" },
                                                icon: <span className="material-symbols-outlined">gavel</span>
                                            })}
                                            className="text-xs font-bold text-sky-500 hover:text-sky-400 transition-colors flex items-center gap-1"
                                        >
                                            Read Legal Analysis <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                                        </button>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Global Trends Card [NEW] */}
                            <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-indigo-500/50 transition-colors md:col-span-2">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="size-8 rounded bg-indigo-500/20 flex items-center justify-center text-indigo-500">
                                            <span className="material-symbols-outlined text-[20px]">trending_up</span>
                                        </div>
                                        <CardTitle className="text-lg">Global Trends & Macro Shifts</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-slate-300 line-clamp-2 mb-4">{marketResearch.global_trends || "Market stability projected for current cycle."}</p>
                                    {marketResearch.global_trends && (
                                        <button 
                                            onClick={() => setSelectedAnalysis({ 
                                                title: "Global Market Trends", 
                                                content: marketResearch.global_trends, 
                                                technicalData: { context: "Macroeconomic & Sector Shifts" },
                                                icon: <span className="material-symbols-outlined">trending_up</span>
                                            })}
                                            className="text-xs font-bold text-indigo-500 hover:text-indigo-400 transition-colors flex items-center gap-1"
                                        >
                                            View Trend Matrix <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                                        </button>
                                    )}
                                </CardContent>
                            </Card>

                            {/* ────── VIABILITY GATE ────── */}
                            {hasViability && !financialModel && (
                                <ViabilityGate
                                    viabilityScore={marketResearch.viability_score}
                                    viabilityLevel={marketResearch.viability_level}
                                    viabilityNotes={marketResearch.viability_notes}
                                    painScore={marketResearch.pain_score}
                                    saturationScore={marketResearch.saturation_score}
                                    technicalScore={marketResearch.technical_score}
                                    monetizationScore={marketResearch.monetization_score}
                                    isCFOing={isCFOing}
                                    onProceed={onRunCFO}
                                    onAutoPivot={handleAutoPivot}
                                    isRefining={isRefining}
                                    refinedIdea={refinedIdea}
                                    onRejectPivot={() => setRefinedIdea(null)}
                                    onAcceptPivot={handleAcceptPivot}
                                    isIdeaLocked={!!isIdeaLocked}
                                    textareaRef={textareaRef}
                                />
                            )}

                            {/* If CFO already exists, show a success badge */}
                            {financialModel && hasViability && (
                                <div className="md:col-span-2 flex justify-center">
                                    <span className="text-xs font-mono text-green-400 bg-green-500/10 px-4 py-1.5 rounded-full border border-green-500/20 flex items-center gap-2">
                                        <CheckCircle className="size-3.5" />
                                        Viability reviewed • Proceeded to CFO Analysis
                                    </span>
                                </div>
                            )}
                        </div>
                    </>
                ) : activeAgentName === "Architect" ? (
                    <ArchitectureView
                        productArchitecture={productArchitecture}
                        isArchitecting={isArchitecting}
                        onRunArchitect={onRunArchitect}
                        onStop={onStopCurrentAgent || (() => { })}
                        onSelectAgent={onChangeAgentName}
                        onFinalizeBlueprint={onFinalizeArchitecture}
                    />
                ) : activeAgentName === "CFO" ? (
                    <CFOView
                        financialModel={financialModel}
                        isCFOing={isCFOing}
                        isIdeaLocked={isIdeaLocked}
                        hasProceeded={!!vcAnalysis}
                        onRunCFO={onRunCFO}
                        onRunVC={onRunVC}
                        onStrategicPivot={onStrategicPivot}
                        onStop={onStopCurrentAgent || (() => { })}
                    />
                ) : activeAgentName === "VC Simulator" ? (
                    <VCView
                        vcAnalysis={vcAnalysis}
                        isVCing={!!isVCing}
                        isWorkspaceBusy={isProcessing}
                        marketResearch={marketResearch}
                        isIdeaLocked={isIdeaLocked}
                        onRunVC={onRunVC || (() => { })}
                        onRunVCPivot={onRunVCPivot}
                        onStrategicPivot={onStrategicPivot}
                        onStop={onStopCurrentAgent || (() => { })}
                        onLockIdea={onLockIdea}
                        hasProceeded={!!productArchitecture}
                    />
                ) : activeAgentName === "UI/UX" ? (
                    <UIUXMasterView
                        uiUXDesign={uiUXDesign}
                        productArchitecture={productArchitecture}
                        isUIUXing={isUIUXing || false}
                        onRunUIUX={onRunUIUX || (() => { })}
                        onStop={onStopCurrentAgent || (() => { })}
                        onSelectAgent={onChangeAgentName}
                    />
                ) : activeAgentName === "Builder" ? (
                    <MVPBuilderView
                        workspaceId={workspaceId}
                        builderData={builderData}
                        roadmap={productArchitecture?.roadmap}
                        uiUXDesign={uiUXDesign}
                        isBuilding={isBuilding || false}
                        onRunBuild={onRunBuild || (() => { })}
                        onFixBuild={onFixBuild || (() => { })}
                        onRunIteration={onRunIteration || (() => { })}
                        onRunNextPhase={onRunNextPhase || (() => { })}
                        onStop={onStopCurrentAgent || (() => { })}
                    />
                ) : null}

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
                        onLockIdea();
                    }}
                    onStrategicPivot={() => {
                        setSelectedAnalysis(null);
                        onStrategicPivot?.();
                    }}
                    isIdeaLocked={isIdeaLocked}
                />
            </div>

            {/* Input Area / Sealed Phase Recovery */}
            {activeAgentName === "Market Research" && (financialModel || isIdeaLocked) ? (
                <div className="flex flex-col items-center py-8 bg-green-500/5 border-t border-green-500/10 animate-in fade-in slide-in-from-bottom-2">
                    <div className="flex flex-col items-center gap-3">
                        <div className="size-10 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center text-green-500">
                             <CheckCircle className="size-5" />
                        </div>
                        <span className="text-xs font-mono text-green-400 font-bold uppercase tracking-widest">
                            Viability reviewed • Proceeded to CFO Analysis
                        </span>
                    </div>
                </div>
            ) : activeAgentName === "Market Research" ? (
                <div className="p-4 border-t border-border-dark bg-surface-dark z-10">
                    {inputError && (
                        <div className="mb-3 px-4 py-3 bg-red-500/10 border border-red-500/20 text-red-500 text-sm rounded-xl animate-in fade-in slide-in-from-bottom-2 flex items-center gap-3">
                            <span className="material-symbols-outlined text-[18px]">error</span>
                            <span className="font-medium">{inputError}</span>
                        </div>
                    )}
                    <div className="flex items-end gap-3 bg-background-dark p-2 rounded-xl border border-border-dark focus-within:border-primary/50 transition-colors">
                        <textarea
                            ref={textareaRef}
                            className={`w-full bg-transparent border-none text-white placeholder:text-slate-600 focus:ring-0 focus:outline-none resize-none py-2 text-sm max-h-48 overflow-y-auto ${isIdeaLocked ? "opacity-60 cursor-not-allowed text-slate-400 italic bg-black/10" : ""}`}
                            placeholder={isIdeaLocked ? "Idea Locked - Read Only Mode" : isProcessing ? "Agent is working..." : financialModel ? "Refine your idea or add more context..." : !rawIdea || rawIdea === "New Project" ? "Describe your startup idea to start the sprint..." : "Submit to analyze..."}
                            rows={1}
                            value={messageDraft}
                            disabled={!isDebating || isProcessing || isIdeaLocked}
                            onChange={(e) => {
                                setMessageDraft(e.target.value);
                                if (inputError) setInputError("");
                                if (textareaRef.current) {
                                    textareaRef.current.style.height = "auto";
                                    textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
                                }
                            }}
                            readOnly={isIdeaLocked}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault();
                                    if (!isIdeaLocked) handleSend();
                                }
                            }}
                        />

                        {isProcessing ? (
                            <button
                                onClick={handleCancelGeneration}
                                className="p-2 bg-red-600 hover:bg-red-500 text-white rounded-lg shadow-lg shadow-red-500/20 transition-colors animate-pulse"
                                title="Stop Generation"
                            >
                                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>stop</span>
                            </button>
                        ) : (
                            <button
                                onClick={handleSend}
                                disabled={!messageDraft.trim() || !isDebating}
                                className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-lg shadow-indigo-500/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Send context"
                            >
                                <span className="material-symbols-outlined text-[20px]">send</span>
                            </button>
                        )}
                    </div>
                    <div className="flex justify-between mt-2 px-1">
                        <span className="text-[10px] text-slate-600 font-mono">
                            Engine: Gemini 2.5 Flash • Pipeline: LangGraph HITL
                        </span>
                        <div className="flex gap-3" />
                    </div>
                </div>
            ) : null}
        </main >
    );
});

export default SprintBoard;
