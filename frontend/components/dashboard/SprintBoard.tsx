"use client";

import React, { useState, forwardRef, useImperativeHandle } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AlertTriangle, ShieldCheck, TrendingUp, CheckCircle, ChevronRight, Target, BarChart2, Swords, Lightbulb, LineChart, Hammer, Scale, Send, Square, ArrowRight, MessageSquare, Loader2, Search, DollarSign, Layers, Palette, Code, MonitorPlay, Sparkles, RotateCw, Wand2, Lock } from "lucide-react";
import CFOView from "./CFOView";
import VCView from "./VCView";
import ArchitectureView from "./ArchitectureView";
import MVPBuilderView from "./MVPBuilderView";
import UIUXMasterView from "@/components/dashboard/UIUXMasterView";
import SandboxVisualizerView from "./SandboxVisualizerView";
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
}



// ─── Phase Navigation Component ─────────────────────────────────────────────

const PHASES = [
    { id: "market_research", name: "Market Research", label: "Research", icon: Search },
    { id: "cfo", name: "CFO", label: "Financials", icon: DollarSign },
    { id: "vc_simulator", name: "VC Simulator", label: "VC Gate", icon: LineChart },
    { id: "architect", name: "Architect", label: "Architecture", icon: Layers },
    { id: "ui_ux", name: "UI/UX", label: "UI Design", icon: Palette },
    { id: "builder", name: "Builder", label: "Builder", icon: Code },
    { id: "visualizer", name: "Visualizer", label: "Visualizer", icon: MonitorPlay }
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
                            <Icon className={cn("size-3", isActive ? "animate-pulse" : "")} />
                            <span className="text-[9px] font-black uppercase tracking-[0.1em] font-sans">{phase.label}</span>
                            {isActive && (
                                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-brand shadow-[0_0_10px_#0070f3]" />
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
        <Card className={cn(
            "obsidian-card text-white transition-all duration-500 animate-in fade-in slide-in-from-bottom-4 md:col-span-2",
            colorClasses.border
        )}>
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
                    <div className="flex justify-between text-[10px] mb-3 font-black uppercase tracking-[0.2em] font-data">
                        <span className="text-white/30">Viability Index</span>
                        <span className={cn("font-black", colorClasses.text)}>{viabilityScore}/100</span>
                    </div>
                    <div className="w-full h-1.5 bg-white/[0.02] rounded-full overflow-hidden border border-white/5 p-[1px]">
                        <div
                            className={cn("h-full rounded-full transition-all duration-1000 ease-out", colorClasses.bar)}
                            style={{ 
                                width: `${viabilityScore}%`,
                                boxShadow: `0 0 15px currentColor`
                            }}
                        />
                    </div>
                </div>

                {/* Sub-Scores Grid */}
                {(painScore !== undefined || saturationScore !== undefined) && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                        {painScore !== undefined && (
                            <div className="bg-white/[0.01] p-3.5 rounded-2xl border border-white/5 flex flex-col justify-center">
                                <div className="flex justify-between items-end mb-2">
                                    <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] font-data">Pain</span>
                                    <span className="text-[10px] font-black text-white/60 font-data">{painScore}/25</span>
                                </div>
                                <div className="w-full h-1 bg-white/[0.02] rounded-full overflow-hidden">
                                    <div className="h-full bg-white/10 rounded-full" style={{ width: `${(painScore / 25) * 100}%` }} />
                                </div>
                            </div>
                        )}
                        {saturationScore !== undefined && (
                            <div className="bg-white/[0.01] p-3.5 rounded-2xl border border-white/5 flex flex-col justify-center">
                                <div className="flex justify-between items-end mb-2">
                                    <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] font-data">Niche</span>
                                    <span className="text-[10px] font-black text-white/60 font-data">{saturationScore}/25</span>
                                </div>
                                <div className="w-full h-1 bg-white/[0.02] rounded-full overflow-hidden">
                                    <div className="h-full bg-white/10 rounded-full" style={{ width: `${(saturationScore / 25) * 100}%` }} />
                                </div>
                            </div>
                        )}
                        {technicalScore !== undefined && (
                            <div className="bg-white/[0.01] p-3.5 rounded-2xl border border-white/5 flex flex-col justify-center">
                                <div className="flex justify-between items-end mb-2">
                                    <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] font-data">Tech</span>
                                    <span className="text-[10px] font-black text-white/60 font-data">{technicalScore}/25</span>
                                </div>
                                <div className="w-full h-1 bg-white/[0.02] rounded-full overflow-hidden">
                                    <div className="h-full bg-white/10 rounded-full" style={{ width: `${(technicalScore / 25) * 100}%` }} />
                                </div>
                            </div>
                        )}
                        {monetizationScore !== undefined && (
                            <div className="bg-white/[0.01] p-3.5 rounded-2xl border border-white/5 flex flex-col justify-center">
                                <div className="flex justify-between items-end mb-2">
                                    <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] font-data">Rev</span>
                                    <span className="text-[10px] font-black text-white/60 font-data">{monetizationScore}/25</span>
                                </div>
                                <div className="w-full h-1 bg-white/[0.02] rounded-full overflow-hidden">
                                    <div className="h-full bg-white/10 rounded-full" style={{ width: `${(monetizationScore / 25) * 100}%` }} />
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Notes */}
                <ExpandableText text={viabilityNotes} clamp={3} className="italic border-l-2 border-slate-700 pl-3" />

                {/* Auto-Pivot CTA (Available for all levels) */}
                <div className="pt-4 border-t border-white/5">
                    {refinedIdea ? (
                        <div className="obsidian-card border-white/10 rounded-xl p-5 space-y-4 animate-in fade-in slide-in-from-top-4">
                            <div className="flex items-center gap-2 border-b border-white/5 pb-3 mb-2">
                                <Sparkles className="size-5 text-[#7928ca] shadow-[0_0_10px_rgba(121,40,202,0.3)]" />
                                <h4 className="text-white font-black text-xs uppercase tracking-widest font-display">AI Strategic Pivot</h4>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] font-data">Improved Idea</span>
                                    <p className="text-sm text-white mt-1.5 leading-relaxed bg-[#030303]/40 p-4 rounded-xl border border-white/5 font-sans">
                                        {refinedIdea.improved_idea}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] font-data">Pivot Rationale</span>
                                    <p className="text-sm text-white/70 mt-1.5 italic leading-relaxed border-l-2 border-[#7928ca] pl-4 font-sans">
                                        {refinedIdea.pivot_rationale}
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-3 pt-3">
                                <button
                                    onClick={onRejectPivot}
                                    className="flex-1 h-10 border border-white/10 text-white/40 hover:text-white hover:bg-white/[0.05] font-black rounded-lg transition-all text-[10px] uppercase tracking-widest font-data"
                                >
                                    Reject Pivot
                                </button>
                                <button
                                    onClick={() => onAcceptPivot(refinedIdea.improved_idea)}
                                    className="flex-1 h-10 bg-[#7928ca]/10 border border-[#7928ca]/30 hover:bg-[#7928ca] text-[#7928ca] hover:text-white font-black rounded-lg shadow-lg hover:shadow-[#7928ca]/40 transition-all text-[10px] flex items-center justify-center gap-2 uppercase tracking-widest font-data"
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
                            className="w-full h-12 bg-white/[0.02] border border-[#7928ca]/30 text-[#7928ca] hover:bg-[#7928ca] hover:text-white font-black rounded-xl transition-all shadow-[0_0_15px_rgba(121,40,202,0.1)] hover:shadow-[0_0_20px_rgba(121,40,202,0.3)] disabled:opacity-50 flex items-center justify-center gap-3 text-[10px] uppercase tracking-[0.2em] font-data group"
                        >
                            {isRefining ? (
                                <>
                                    <RotateCw className="size-4 animate-spin" />
                                    Strategizing Pivot...
                                </>
                            ) : (
                                <>
                                    <Wand2 className="size-4 group-hover:scale-125 transition-transform" />
                                    Auto-Pivot Idea with AI
                                </>
                            )}
                        </button>
                    )}
                </div>

                {/* Primary Proceed CTA / Warnings */}
                {(isLow || isMod) ? (
                    <div className="space-y-4 pt-4">
                        <div className={cn(
                            "flex items-start gap-4 p-4 border rounded-xl bg-white/[0.01]",
                            isLow ? "border-red-500/20" : "border-amber-500/20"
                        )}>
                            <AlertTriangle className={cn("size-4 mt-1 shrink-0", isLow ? "text-red-400" : "text-amber-400")} />
                            <p className={cn("text-[10px] leading-relaxed font-sans", isLow ? "text-red-300/80" : "text-amber-300/80")}>
                                <span className="font-black uppercase tracking-widest block mb-1">{isLow ? 'Critical Warning' : 'Precautionary Notice'}</span> {isLow ? 'This idea scored below the viability threshold. Consider refining your value proposition, narrowing the target market, or identifying a stronger technical moat before proceeding.' : 'This idea has moderate viability. Consider pivoting to a stronger moat or niche to improve your chances.'}
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={onProceed}
                                disabled={isCFOing || isRefining}
                                className={cn(
                                    "flex-1 h-12 border font-black rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed text-[10px] uppercase tracking-widest font-data",
                                    isLow ? "border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white" : "border-white/10 text-white/40 hover:text-white hover:bg-white/[0.05]"
                                )}
                            >
                                {isCFOing ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <RotateCw className="size-4 animate-spin" />
                                        Generating Finance...
                                    </span>
                                ) : (isLow ? "Override & Proceed" : "Proceed Anyway")}
                            </button>
                            <button
                                onClick={() => textareaRef?.current?.focus()}
                                className="flex-1 h-12 bg-white/[0.02] border border-white/10 text-white/40 hover:text-white hover:border-[#0070f3] font-black rounded-xl text-[10px] uppercase tracking-widest font-data flex items-center justify-center gap-2 transition-all active:scale-95 group"
                            >
                                <Lightbulb className="size-5 group-hover:scale-125 transition-transform text-[#0070f3]" />
                                Refine Concept
                            </button>
                        </div>
                    </div>
                ) : (
                    <button
                        onClick={onProceed}
                        disabled={isCFOing}
                        className="w-full h-14 bg-[#0070f3]/10 border border-[#0070f3]/40 hover:bg-[#0070f3] text-[#0070f3] hover:text-white font-black rounded-xl transition-all active:scale-[0.98] shadow-lg hover:shadow-[#0070f3]/30 flex items-center justify-center gap-4 group relative overflow-hidden uppercase tracking-[0.3em] text-[10px] font-data"
                    >
                        {isCFOing ? (
                            <>
                                <RotateCw className="size-5 animate-spin" />
                                <span>Developing Financial Strategy...</span>
                            </>
                        ) : (
                            <>
                                <DollarSign className="size-5 group-hover:translate-x-1 transition-transform" />
                                <span>Authorize CFO Analysis</span>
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
        onRunAdaptation,
        onRunNextPhase,
        onLockIdea,
        onFinalizeArchitecture,
        onUpdateWorkspace,
        onCancelResearch,
        onStopCurrentAgent,
        setIsWorkspaceBusy,
        isAdapting,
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
        <main className="flex-1 flex flex-col bg-[#030303] relative min-h-0">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:60px_60px] pointer-events-none opacity-20" />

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
                        <div className="size-1 rounded-full bg-primary-brand animate-pulse shadow-[0_0_8px_#0070f3]" />
                        <span className="text-[8px] font-black text-white/30 uppercase tracking-widest font-data">Telemetry Active</span>
                    </div>
                </div>
            </div>

            {/* Content Area */}
            <div className={`flex-1 px-6 pt-6 ${(marketResearch?.icp || isIdeaLocked) ? 'pb-16' : 'pb-24'} space-y-6 flex flex-col relative w-full max-w-7xl mx-auto container overflow-y-auto custom-scrollbar`}>

                {isInitialLoading || isFullReanalyzing ? (
                    <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in duration-500">
                        <div className="size-12 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-center mb-4 shadow-2xl backdrop-blur-xl">
                           <Loader2 className="size-6 text-primary-brand animate-spin" />
                        </div>
                        <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] animate-pulse">
                            {isFullReanalyzing ? "System Re-calculating..." : "Synchronizing Phase..."}
                        </span>
                    </div>
                ) : (!marketResearch || !marketResearch.icp) && activeAgentName !== "Builder" && activeAgentName !== "Visualizer" ? (
                    <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in duration-500">
                        <div className="size-12 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-center mb-4 shadow-2xl backdrop-blur-xl">
                           <MessageSquare className="size-6 text-white/20" />
                        </div>
                        <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em]">
                            Awaiting System Uplink
                        </span>
                    </div>
                ) : activeAgentName === "Market Research" ? (
                    <>
                        {/* Market Research Header Removed (Globalized above) */}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full p-6 container mx-auto">
                            {/* ICP Card */}
                            <Card className="obsidian-card hover:border-[#0070f3]/30 transition-all duration-500 group">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="size-8 rounded bg-primary/20 flex items-center justify-center text-primary">
                                            <Target className="w-5 h-5" />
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
                                                icon: <Target className="w-5 h-5" />
                                            })}
                                            className="text-xs font-bold text-primary hover:text-blue-400 transition-colors flex items-center gap-1"
                                        >
                                            Read Full Analysis <ArrowRight className="w-3.5 h-3.5" />
                                        </button>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Market Size Card */}
                            <Card className="obsidian-card hover:border-[#0070f3]/30 transition-all duration-500 group">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="size-8 rounded bg-[#0070f3]/10 flex items-center justify-center text-[#0070f3] border border-[#0070f3]/20">
                                            <BarChart2 className="w-5 h-5" />
                                        </div>
                                        <CardTitle className="text-lg font-display uppercase tracking-tight">Market Size Estimation</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-white/70 line-clamp-3 mb-4 font-sans">
                                        {marketResearch.market_size_estimation?.summary ?? marketResearch.market_size_estimation}
                                    </p>
                                    {marketResearch.market_size_estimation && (
                                        <button 
                                            onClick={() => setSelectedAnalysis({ 
                                                title: "Market Size Estimation", 
                                                content: marketResearch.market_size_estimation?.full_details ?? marketResearch.market_size_estimation, 
                                                technicalData: { context: "TAM/SAM/SOM Breakdown" },
                                                icon: <BarChart2 className="w-5 h-5" />
                                            })}
                                            className="text-[10px] font-black text-[#0070f3] hover:text-[#0070f3]/80 transition-colors flex items-center gap-1 uppercase tracking-widest font-data"
                                        >
                                            Read Full Analysis <ArrowRight className="w-3.5 h-3.5" />
                                        </button>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Competitors Card */}
                            <Card className="obsidian-card hover:border-[#7928ca]/30 transition-all duration-500 group md:col-span-2">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="size-8 rounded bg-[#7928ca]/10 flex items-center justify-center text-[#7928ca] border border-[#7928ca]/20">
                                            <Swords className="w-5 h-5" />
                                        </div>
                                        <CardTitle className="text-lg font-display uppercase tracking-tight">Competitor Analysis</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {marketResearch?.competitors?.map((comp: any, idx: number) => (
                                            <div key={idx} className="obsidian-card p-4 rounded-xl border border-white/5 bg-white/[0.01]">
                                                <h4 className="font-extrabold text-white text-sm mb-2 font-display uppercase tracking-tight">{comp.name}</h4>
                                                <p className="text-[10px] text-white/50 font-data"><span className="text-red-400/80 font-black uppercase tracking-widest mr-1">Weakness:</span> {comp.weakness}</p>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Strategic Differentiators Card */}
                            <Card className="obsidian-card hover:border-emerald-500/30 transition-all duration-500 group md:col-span-2">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="size-8 rounded bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20">
                                            <Lightbulb className="w-5 h-5" />
                                        </div>
                                        <CardTitle className="text-lg font-display uppercase tracking-tight">Strategic Differentiators</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <ul className="space-y-3">
                                        {marketResearch?.strategic_differentiators?.map((diff: string, idx: number) => (
                                            <li key={idx} className="text-sm text-white/70 flex items-start gap-3 group/item font-sans">
                                                <div className="size-1.5 rounded-full bg-emerald-500 mt-2 shrink-0 group-hover/item:scale-125 transition-transform" />
                                                {diff}
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>

                            {/* Market Analysis Card */}
                            <Card className="obsidian-card border-blue-500/10 hover:border-blue-500/30 transition-all duration-500 group relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[80px] -mr-16 -mt-16 group-hover:bg-blue-500/10 transition-all" />
                                <CardHeader>
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="size-8 rounded bg-blue-500/10 flex items-center justify-center text-blue-500 border border-blue-500/20">
                                            <LineChart className="w-5 h-5" />
                                        </div>
                                        <CardTitle className="text-lg font-display uppercase tracking-tight text-blue-400">Market Analysis</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-white/50 line-clamp-3 mb-6 font-sans border-l border-blue-500/30 pl-4 py-1">{marketResearch.market_analysis}</p>
                                    <button 
                                        onClick={() => setSelectedAnalysis({ 
                                            title: "Comprehensive Market Analysis", 
                                            content: marketResearch.market_analysis, 
                                            technicalData: { context: "Market Trends & Trajectory" },
                                            icon: <LineChart className="w-5 h-5 text-blue-500" />
                                        })}
                                        className="text-[10px] font-black text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-2 uppercase tracking-[0.2em] font-data group/btn"
                                    >
                                        Inspect Data <ChevronRight className="size-3 group-hover/btn:translate-x-1 transition-transform" />
                                    </button>
                                </CardContent>
                            </Card>

                            {/* Technical Barriers Card */}
                            <Card className="obsidian-card border-amber-500/10 hover:border-amber-500/30 transition-all duration-500 group relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-[80px] -mr-16 -mt-16 group-hover:bg-amber-500/10 transition-all" />
                                <CardHeader>
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="size-8 rounded bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20">
                                            <Hammer className="w-5 h-5" />
                                        </div>
                                        <CardTitle className="text-lg font-display uppercase tracking-tight text-amber-400">Technical Barriers</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-white/50 line-clamp-3 mb-6 font-sans border-l border-amber-500/30 pl-4 py-1">{marketResearch.technical_barriers || "System processing technical vectors..."}</p>
                                    {marketResearch.technical_barriers && (
                                        <button 
                                            onClick={() => setSelectedAnalysis({ 
                                                title: "Technical Barriers Analysis", 
                                                content: marketResearch.technical_barriers, 
                                                technicalData: { context: "Feasibility Assessment" },
                                                icon: <Hammer className="w-5 h-5 text-amber-500" />
                                            })}
                                            className="text-[10px] font-black text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-2 uppercase tracking-[0.2em] font-data group/btn"
                                        >
                                            Inspect Barriers <ChevronRight className="size-3 group-hover/btn:translate-x-1 transition-transform" />
                                        </button>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Regulatory Landscape Card */}
                            <Card className="obsidian-card border-cyan-500/10 hover:border-cyan-500/30 transition-all duration-500 group relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 blur-[80px] -mr-16 -mt-16 group-hover:bg-cyan-500/10 transition-all" />
                                <CardHeader>
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="size-8 rounded bg-cyan-500/10 flex items-center justify-center text-cyan-500 border border-cyan-500/20">
                                            <Scale className="w-5 h-5" />
                                        </div>
                                        <CardTitle className="text-lg font-display uppercase tracking-tight text-cyan-400">Regulatory Framework</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-white/50 line-clamp-3 mb-6 font-sans border-l border-cyan-500/30 pl-4 py-1">{marketResearch.regulatory_landscape || "No significant regulatory hurdles found."}</p>
                                    {marketResearch.regulatory_landscape && (
                                        <button 
                                            onClick={() => setSelectedAnalysis({ 
                                                title: "Regulatory Compliance Audit", 
                                                content: marketResearch.regulatory_landscape, 
                                                technicalData: { context: "Regulatory Outlook" },
                                                icon: <Scale className="w-5 h-5 text-cyan-500" />
                                            })}
                                            className="text-[10px] font-black text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-2 uppercase tracking-[0.2em] font-data group/btn"
                                        >
                                            Inspect Compliance <ChevronRight className="size-3 group-hover/btn:translate-x-1 transition-transform" />
                                        </button>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Global Trends Card */}
                            <Card className="obsidian-card border-indigo-500/10 hover:border-indigo-500/30 transition-all duration-500 group relative overflow-hidden md:col-span-2">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-[80px] -mr-16 -mt-16 group-hover:bg-indigo-500/10 transition-all" />
                                <CardHeader>
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="size-8 rounded bg-indigo-500/10 flex items-center justify-center text-indigo-500 border border-indigo-500/20">
                                            <TrendingUp className="w-5 h-5" />
                                        </div>
                                        <CardTitle className="text-lg font-display uppercase tracking-tight text-indigo-400">Global Trends & Macro Shifts</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-white/50 line-clamp-2 mb-6 font-sans border-l border-indigo-500/30 pl-4 py-1">{marketResearch.global_trends || "Market stability projected for current cycle."}</p>
                                    {marketResearch.global_trends && (
                                        <button 
                                            onClick={() => setSelectedAnalysis({ 
                                                title: "Global Market Trends", 
                                                content: marketResearch.global_trends, 
                                                technicalData: { context: "Core Business Model" },
                                                icon: <TrendingUp className="w-5 h-5 text-indigo-500" />
                                            })}
                                            className="text-[10px] font-black text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-2 uppercase tracking-[0.2em] font-data group/btn"
                                        >
                                            View Trend Matrix <ChevronRight className="size-3 group-hover/btn:translate-x-1 transition-transform" />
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
                                    isCFOing={isCFOing || false}
                                    onProceed={onRunCFO || (() => {})}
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
                        isArchitecting={isArchitecting || false}
                        onRunArchitect={onRunArchitect || (() => {})}
                        onStop={onStopCurrentAgent || (() => { })}
                        onSelectAgent={onChangeAgentName}
                        onFinalizeBlueprint={onFinalizeArchitecture}
                    />
                ) : activeAgentName === "CFO" ? (
                    <CFOView
                        financialModel={financialModel}
                        isCFOing={isCFOing || false}
                        isIdeaLocked={isIdeaLocked}
                        hasProceeded={!!vcAnalysis}
                        onRunCFO={onRunCFO || (() => {})}
                        onRunVC={onRunVC}
                        onStrategicPivot={onStrategicPivot}
                        onStop={onStopCurrentAgent || (() => { })}
                        workspaceId={workspaceId}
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
                        onLockIdea={onLockIdea || (() => {})}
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
                ) : null}

                {/* Persistent Builder/Visualizer container */}
                {(builderData || activeAgentName === "Builder" || activeAgentName === "Visualizer") ? (
                    <div className={(activeAgentName === "Builder" || activeAgentName === "Visualizer") ? "flex-1 flex flex-col min-h-0 relative animate-in fade-in duration-500" : "hidden"}>
                        <div className={activeAgentName === "Builder" ? "flex-1 flex flex-col" : "hidden"}>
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
                        </div>
                        <div className={activeAgentName === "Visualizer" ? "flex-1 flex flex-col" : "hidden"}>
                            <SandboxVisualizerView
                                workspaceId={workspaceId}
                                builderData={builderData}
                                isAdapting={isAdapting}
                                onRunAdaptation={onRunAdaptation || (() => { })}
                            />
                        </div>
                    </div>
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
                        onLockIdea?.();
                    }}
                    onStrategicPivot={() => {
                        setSelectedAnalysis(null);
                        onStrategicPivot?.();
                    }}
                    isIdeaLocked={isIdeaLocked}
                />
            </div>

            {/* Input Area / Sealed Phase Recovery */}
            {isIdeaLocked ? (
                <div className="sticky bottom-0 p-4 border-t border-white/5 bg-[#030303]/90 backdrop-blur-xl z-50 shrink-0 w-full">
                    <div className="max-w-4xl mx-auto flex items-center justify-center gap-4 bg-emerald-500/10 border border-emerald-500/20 py-4 px-6 rounded-2xl shadow-[0_0_30px_rgba(16,185,129,0.05)] animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <Lock className="size-5 text-emerald-500" />
                        <div className="flex flex-col">
                            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] font-data">Ideation Phase Sealed</span>
                            <span className="text-[9px] text-white/40 uppercase tracking-widest font-sans mt-0.5">Specifications Frozen • Investment Thesis Validated</span>
                        </div>
                    </div>
                </div>
            ) : (activeAgentName === "Market Research" || !marketResearch?.icp) && !isIdeaLocked ? (
                <div className="sticky bottom-0 p-4 border-t border-white/5 bg-[#030303]/90 backdrop-blur-xl z-50 shrink-0 w-full animate-in slide-in-from-bottom-5 duration-500 max-h-[120px]">
                    <div className="max-w-4xl mx-auto space-y-4">
                        {/* Progress Bar for Researching State */}
                        {isResearching && (
                            <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden animate-in fade-in duration-500">
                                <div className="h-full bg-primary-brand animate-pulse" style={{ width: '100%' }} />
                                <div className="flex justify-between mt-2">
                                    <span className="text-[8px] font-black text-primary-brand uppercase tracking-widest animate-pulse">Analyzing Market Viability...</span>
                                    <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">Quantum Engine Active</span>
                                </div>
                            </div>
                        )}

                        <div className={cn(
                            "flex items-end gap-3 bg-[#0a0a0c] p-2 rounded-xl border border-white/5 focus-within:border-primary-brand/50 transition-all inner-glow relative shadow-2xl",
                            isResearching && "opacity-50 pointer-events-none"
                        )}>
                            <textarea
                                ref={textareaRef}
                                value={messageDraft}
                                onChange={(e) => {
                                    setMessageDraft(e.target.value);
                                    if (inputError) setInputError("");
                                    e.target.style.height = 'auto';
                                    e.target.style.height = e.target.scrollHeight + 'px';
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSend();
                                    }
                                }}
                                placeholder={isResearching ? "Agent is working..." : (!rawIdea || rawIdea === "New Project" || rawIdea === "New Project Idea") ? "Describe your startup idea to start the sprint..." : "Submit to refine your idea..."}
                                className="flex-1 bg-transparent border-none focus:ring-0 text-slate-200 text-sm py-2 px-3 resize-none min-h-[44px] max-h-[200px] font-sans custom-scrollbar disabled:opacity-50"
                                disabled={isResearching}
                            />
                            <div className="flex items-center gap-2 mb-1 mr-1">
                                <button
                                    onClick={handleSend}
                                    disabled={isResearching || !messageDraft.trim()}
                                    className={cn(
                                        "size-9 rounded-lg flex items-center justify-center transition-all px-0",
                                        messageDraft.trim() && !isResearching 
                                            ? "bg-primary-brand text-white shadow-lg shadow-primary-brand/20 hover:scale-105 active:scale-95" 
                                            : "bg-white/5 text-white/20"
                                    )}
                                >
                                    {isResearching ? <RotateCw className="size-4 animate-spin" /> : <Send className="size-4" />}
                                </button>
                            </div>
                        </div>
                        {inputError && (
                            <p className="text-[10px] text-red-400/80 font-bold uppercase tracking-widest text-center px-4 animate-in slide-in-from-top-1 duration-300 flex items-center justify-center gap-2">
                                <AlertTriangle className="size-3" />
                                {inputError}
                            </p>
                        )}
                    </div>
                </div>
            ) : null}

            {/* OBSIDIAN STATUS BAR (MINIMAL & HIGH-CONTRAST) */}
            <footer className="h-8 bg-[#030303] border-t border-white/[0.05] flex items-center justify-between px-6 z-30 shrink-0">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <div className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[8px] font-black text-white/40 uppercase tracking-[0.2em] font-data">System Nominal</span>
                    </div>
                    <div className="w-px h-3 bg-white/5" />
                    <div className="flex items-center gap-2">
                        <span className="text-[8px] font-black text-white/40 uppercase tracking-[0.2em] font-data">Workspace ID:</span>
                        <span className="text-[8px] font-bold text-white/60 font-data">{workspaceId}</span>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <span className="text-[8px] font-black text-white/40 uppercase tracking-[0.2em] font-data">Active Agent:</span>
                        <span className="text-[8px] font-bold text-[#0070f3] font-data uppercase">{activeAgentName}</span>
                    </div>
                    <div className="w-px h-3 bg-white/5" />
                    <div className="flex items-center gap-2">
                        <span className="text-[8px] font-black text-white/40 uppercase tracking-[0.2em] font-data">Lat:</span>
                        <span className="text-[8px] font-bold text-white/60 font-data">14ms</span>
                    </div>
                </div>
            </footer>
        </main>
    );
});

export default SprintBoard;
