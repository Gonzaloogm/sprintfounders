"use client";

import React, { useState, forwardRef, useImperativeHandle } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AlertTriangle, ShieldCheck, TrendingUp, CheckCircle, ChevronRight, Target, BarChart2, Lightbulb, LineChart, DollarSign, Layers, Palette, Code, MonitorPlay, Sparkles, RotateCw, Wand2, Lock, ArrowRight, Loader2, Swords, Search, Hammer, Scale, Send, Square, Users } from "lucide-react";
import CFOView from "./CFOView";
import VCView from "./VCView";
import ArchitectureView from "./ArchitectureView";
import MVPBuilderView from "./MVPBuilderView";
import UIUXMasterView from "@/components/dashboard/UIUXMasterView";
import SandboxVisualizerView from "./SandboxVisualizerView";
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
    isProceeding,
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
    onProceed: (currentPhase: string, nextAgent: string) => void;
    onAutoPivot: () => void;
    isRefining: boolean;
    refinedIdea: any;
    onRejectPivot: () => void;
    onAcceptPivot: (idea: string) => void;
    isIdeaLocked: boolean;
    textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
    isProceeding?: boolean;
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
                        <span className={cn("font-black", colorClasses.text)}>{viabilityScore ? `${viabilityScore}/100` : "--/100"}</span>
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
                                    <span className="text-[10px] font-black text-white/60 font-data">{painScore ? `${painScore}/25` : "--/25"}</span>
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
                                    <span className="text-[10px] font-black text-white/60 font-data">{saturationScore ? `${saturationScore}/25` : "--/25"}</span>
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
                                    <span className="text-[10px] font-black text-white/60 font-data">{technicalScore ? `${technicalScore}/25` : "--/25"}</span>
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
                                    <span className="text-[10px] font-black text-white/60 font-data">{monetizationScore ? `${monetizationScore}/25` : "--/25"}</span>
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
                                onClick={() => onProceed?.("Market Research", "CFO")}
                                disabled={isProceeding || isRefining || isIdeaLocked}
                                className={cn(
                                    "flex-1 h-12 border font-black rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed text-[10px] uppercase tracking-widest font-data shadow-lg",
                                    isLow ? "border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white" : "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-white shadow-emerald-500/10",
                                    isProceeding && "opacity-0 pointer-events-none"
                                )}
                            >
                                {isProceeding ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <RotateCw className="size-4 animate-spin" />
                                        Navigating...
                                    </span>
                                ) : (isLow ? "Override & Proceed" : "Proceed to CFO Phase")}
                            </button>
                            {!isIdeaLocked && !isProceeding && (
                                <button
                                    onClick={() => {
                                        textareaRef?.current?.focus();
                                        textareaRef?.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                    }}
                                    className="flex-1 h-12 bg-white/[0.02] border border-white/10 text-white/40 hover:text-white hover:border-[#0070f3] font-black rounded-xl text-[10px] uppercase tracking-widest font-data flex items-center justify-center gap-2 transition-all active:scale-95 group"
                                >
                                    <Lightbulb className="size-5 group-hover:scale-125 transition-transform text-[#0070f3]" />
                                    REFINE CONCEPT BELOW
                                </button>
                            )}
                        </div>
                    </div>
                ) : (
                    <button
                        onClick={() => onProceed?.("Market Research", "CFO")}
                        disabled={isProceeding}
                        className={cn(
                            "w-full h-14 bg-[#0070f3]/10 border border-[#0070f3]/40 hover:bg-[#0070f3] text-[#0070f3] hover:text-white font-black rounded-xl transition-all active:scale-[0.98] shadow-lg hover:shadow-[#0070f3]/30 flex items-center justify-center gap-4 group relative overflow-hidden uppercase tracking-[0.3em] text-[10px] font-data",
                            isProceeding && "opacity-0 pointer-events-none"
                        )}
                    >
                        {isProceeding ? (
                            <>
                                <RotateCw className="size-5 animate-spin" />
                                <span>Navigating...</span>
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
    const hasViability = !!marketResearch && !!marketResearch.icp && marketResearch.viability_score !== undefined;

    const renderMarketResearch = () => {
        if (!marketResearch) return (
            <div className="flex-1 flex flex-col items-center justify-center p-20 space-y-6 animate-pulse bg-white/[0.01] rounded-3xl border border-white/5 m-6">
                <div className="size-16 rounded-full border-2 border-primary-brand/20 border-t-primary-brand animate-spin" />
                <div className="text-center space-y-2">
                    <h3 className="text-white/40 text-[10px] font-black uppercase tracking-[0.3em] font-data">Data Acquisition in Progress</h3>
                    <p className="text-white/10 text-[8px] font-bold uppercase tracking-widest">Synchronizing Neural Market Fragments...</p>
                </div>
            </div>
        );

        const hasViability = marketResearch.viability_score !== undefined;

        return (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 w-full p-6 container mx-auto auto-rows-min">
                {/* 1. TOP ROW: PRIMARY METRICS (TAM/SAM/SOM & VIABILITY) */}
                <Card className="md:col-span-8 obsidian-card bg-white/[0.03] border-white/[0.05] backdrop-blur-xl transition-all duration-700 min-h-[300px] flex flex-col group relative overflow-hidden shadow-[0_0_25px_rgba(59,130,246,0.1)] hover:border-blue-500/30">
                    <div className="absolute top-0 right-0 p-10 opacity-5 -rotate-12 pointer-events-none group-hover:rotate-0 transition-transform duration-1000">
                        <TrendingUp className="size-40" />
                    </div>
                    <CardHeader className="pb-2">
                        <div className="flex items-center gap-4 mb-2">
                            <div className="size-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400 border border-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.15)]">
                                <BarChart2 className="w-6 h-6" />
                            </div>
                            <div className="flex flex-col">
                                <CardTitle className="text-2xl font-display uppercase tracking-tight text-white/95">Market Analysis</CardTitle>
                                <span className="text-[9px] font-black text-blue-500/60 uppercase tracking-[0.3em] font-data">TAM / SAM / SOM Projections</span>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col pt-4">
                        <div className="text-[14px] text-white/80 leading-relaxed font-mono drop-shadow-[0_0_10px_rgba(59,130,246,0.5)] mb-8 border-l-2 border-blue-500/40 pl-6 py-2 flex-1 bg-white/[0.01] rounded-r-xl tracking-tight">
                            {marketResearch?.market_size_estimation?.summary || marketResearch?.market_size_estimation || "Synthesizing market velocity..."}
                        </div>
                        <div className="flex justify-end pr-2">
                            <button 
                                onClick={() => setSelectedAnalysis({ 
                                    title: "Market Size Estimation", 
                                    content: marketResearch?.market_size_estimation?.full_details || marketResearch?.market_size_estimation || "Detailed analysis pending.", 
                                    technicalData: { context: "TAM/SAM/SOM Breakdown" },
                                    icon: <BarChart2 className="w-5 h-5" />
                                })}
                                className="px-8 py-3 bg-blue-500/10 border border-blue-500/30 text-blue-400 hover:bg-blue-500 hover:text-white transition-all text-[11px] font-black rounded-xl uppercase tracking-[0.2em] font-data flex items-center gap-3 group/btn shadow-lg"
                            >
                                INSPECT DATA
                                <ChevronRight className="size-4 group-hover/btn:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </CardContent>
                </Card>

                {/* 2. VIABILITY SCORE (Hero Card) */}
                <Card className="md:col-span-4 obsidian-card bg-white/[0.03] border-white/[0.05] backdrop-blur-xl transition-all duration-700 min-h-[300px] flex flex-col group relative overflow-hidden shadow-[0_0_30px_rgba(16,185,129,0.05)] md:border-l border-white/5">
                    <CardHeader className="text-center pt-8">
                        <CardTitle className="text-[11px] font-black text-emerald-500/50 uppercase tracking-[0.4em] font-data mb-2">Neural Viability Index</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col items-center justify-center pb-12">
                        <div className="relative size-40 mb-6 group-hover:scale-105 transition-transform duration-700">
                            {/* Inner Glow */}
                            <div className="absolute inset-4 rounded-full bg-emerald-500/5 blur-2xl animate-pulse" />
                            <svg className="size-full -rotate-90 filter drop-shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                                <circle cx="80" cy="80" r="72" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/[0.02]" />
                                <circle
                                    cx="80" cy="80" r="72" stroke="currentColor" strokeWidth="8" fill="transparent"
                                    strokeDasharray={452}
                                    strokeDashoffset={452 - (452 * (marketResearch?.viability_score || 0)) / 100}
                                    strokeLinecap="round"
                                    className="text-emerald-500 transition-all duration-1000 ease-out"
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-5xl font-black text-white font-display tracking-tighter italic drop-shadow-2xl">{marketResearch?.viability_score || 0}%</span>
                            </div>
                        </div>
                        <div className="px-6 py-2 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-black uppercase tracking-[0.25em] font-data shadow-lg">
                            {marketResearch?.viability_level || "CALCULATING..."}
                        </div>
                    </CardContent>
                </Card>

                {/* NEW ROW: STRATEGIC THESIS & ICP */}
                {marketResearch?.strategic_thesis && (
                    <Card className="md:col-span-12 obsidian-card bg-white/[0.03] border-white/[0.05] backdrop-blur-xl transition-all p-6 flex flex-col group relative overflow-hidden">
                        <CardHeader className="pb-4">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20">
                                    <Target className="w-5 h-5" />
                                </div>
                                <CardTitle className="text-lg font-display uppercase tracking-tight text-white/90">Strategic Thesis</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 flex flex-col">
                            {marketResearch.strategic_thesis.length > 500 ? (
                                <>
                                    <div className="text-[12px] text-white/60 leading-relaxed font-mono line-clamp-4 mb-4 border-l-2 border-purple-500/30 pl-5 bg-white/[0.01] py-3 rounded-r-lg">
                                        <ReactMarkdown>{marketResearch.strategic_thesis}</ReactMarkdown>
                                    </div>
                                    <div className="flex justify-end">
                                        <button 
                                            onClick={() => setSelectedAnalysis({ 
                                                title: "Strategic Thesis", 
                                                content: marketResearch.strategic_thesis, 
                                                technicalData: { context: "Core Value Proposition" },
                                                icon: <Target className="w-5 h-5 text-purple-500" />
                                            })}
                                            className="px-6 py-2 bg-purple-500/10 border border-purple-500/30 text-purple-400 hover:bg-purple-500 hover:text-white transition-all text-[10px] font-black rounded-lg uppercase tracking-[0.2em] font-data flex items-center gap-2 group/btn shadow-lg"
                                        >
                                            INSPECT THESIS
                                            <ChevronRight className="size-3 group-hover/btn:translate-x-1 transition-transform" />
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <div className="text-[13px] text-white/70 leading-relaxed font-sans mb-4 border-l-2 border-purple-500/30 pl-5 py-3 rounded-r-lg">
                                    <ReactMarkdown>{marketResearch.strategic_thesis}</ReactMarkdown>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}

                {marketResearch?.icp && (
                    <Card className="md:col-span-12 obsidian-card bg-white/[0.03] border-white/[0.05] backdrop-blur-xl transition-all p-6 flex flex-col group relative overflow-hidden">
                        <CardHeader className="pb-4">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-xl bg-pink-500/10 flex items-center justify-center text-pink-400 border border-pink-500/20">
                                    <Users className="w-5 h-5" />
                                </div>
                                <CardTitle className="text-lg font-display uppercase tracking-tight text-white/90">Ideal Customer Profile (ICP)</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 flex flex-col">
                            <div className="text-[12px] text-white/60 leading-relaxed font-sans mb-4 border-l-2 border-pink-500/30 pl-5 bg-white/[0.01] py-3 rounded-r-lg">
                                {typeof marketResearch.icp === 'string' ? (
                                    <ReactMarkdown>{marketResearch.icp}</ReactMarkdown>
                                ) : marketResearch.icp.summary ? (
                                    <ReactMarkdown>{marketResearch.icp.summary}</ReactMarkdown>
                                ) : (
                                    <pre className="whitespace-pre-wrap font-mono text-[10px]">{JSON.stringify(marketResearch.icp, null, 2)}</pre>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* 3. MIDDLE ROW: STRATEGIC PILLARS */}
                <Card className="md:col-span-6 obsidian-card bg-white/[0.03] border-white/[0.05] backdrop-blur-xl hover:border-cyan-500/40 transition-all p-2 flex flex-col group relative overflow-hidden">
                    <CardHeader className="pb-4">
                        <div className="flex items-center gap-3">
                            <div className="size-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/20">
                                <Scale className="w-5 h-5" />
                            </div>
                            <CardTitle className="text-[13px] font-black uppercase tracking-[0.2em] text-cyan-400/90">Regulatory Framework</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col">
                        <div className="text-[11px] text-white/50 line-clamp-5 font-mono mb-8 leading-relaxed border-l-2 border-cyan-500/30 pl-5 bg-cyan-500/[0.02] py-2 rounded-r-lg">
                            {typeof marketResearch?.regulatory_landscape === 'string' ? (
                                <ReactMarkdown>{marketResearch.regulatory_landscape || "No significant regulatory hurdles found."}</ReactMarkdown>
                            ) : marketResearch?.regulatory_landscape ? (
                                <pre className="whitespace-pre-wrap">{JSON.stringify(marketResearch.regulatory_landscape, null, 2)}</pre>
                            ) : "Evaluating compliance parameters..."}
                        </div>
                        <div className="flex justify-end">
                            <button 
                                onClick={() => setSelectedAnalysis({ 
                                    title: "Regulatory Compliance Audit", 
                                    content: typeof marketResearch?.regulatory_landscape === 'string' ? marketResearch.regulatory_landscape : JSON.stringify(marketResearch?.regulatory_landscape, null, 2), 
                                    technicalData: { context: "Regulatory Outlook" },
                                    icon: <Scale className="w-5 h-5 text-cyan-500" />
                                })}
                                className="text-[10px] font-black text-cyan-400/70 hover:text-cyan-400 transition-colors uppercase tracking-[0.2em] font-data flex items-center gap-3 group/btn"
                            >
                                <span className="border-b border-cyan-500/30 group-hover:border-cyan-500 transition-all">INSPECT COMPLIANCE</span>
                                <ChevronRight className="size-3 group-hover/btn:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </CardContent>
                </Card>

                <Card className="md:col-span-6 obsidian-card bg-white/[0.03] border-white/[0.05] backdrop-blur-xl hover:border-amber-500/40 transition-all p-2 flex flex-col group relative overflow-hidden">
                    <CardHeader className="pb-4">
                        <div className="flex items-center gap-3">
                            <div className="size-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 border border-amber-500/20">
                                <Hammer className="w-5 h-5" />
                            </div>
                            <CardTitle className="text-[13px] font-black uppercase tracking-[0.2em] text-amber-400/90">Technical Barriers</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col">
                        <div className="text-[11px] text-white/50 line-clamp-5 font-mono mb-8 leading-relaxed border-l-2 border-amber-500/30 pl-5 bg-amber-500/[0.02] py-2 rounded-r-lg">
                            {typeof marketResearch?.technical_barriers === 'string' ? (
                                <ReactMarkdown>{marketResearch.technical_barriers || "Scanning infrastructure constraints..."}</ReactMarkdown>
                            ) : marketResearch?.technical_barriers ? (
                                <pre className="whitespace-pre-wrap">{JSON.stringify(marketResearch.technical_barriers, null, 2)}</pre>
                            ) : "Assessing feasibility metrics..."}
                        </div>
                        <div className="flex justify-end">
                            <button 
                                onClick={() => setSelectedAnalysis({ 
                                    title: "Technical Barriers Analysis", 
                                    content: typeof marketResearch?.technical_barriers === 'string' ? marketResearch.technical_barriers : JSON.stringify(marketResearch?.technical_barriers, null, 2), 
                                    technicalData: { context: "Feasibility Assessment" },
                                    icon: <Hammer className="w-5 h-5 text-amber-500" />
                                })}
                                className="text-[10px] font-black text-amber-400/70 hover:text-amber-400 transition-colors uppercase tracking-[0.2em] font-data flex items-center gap-3 group/btn"
                            >
                                <span className="border-b border-amber-500/30 group-hover:border-amber-500 transition-all">INSPECT BARRIERS</span>
                                <ChevronRight className="size-3 group-hover/btn:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </CardContent>
                </Card>

                {/* 4. BOTTOM ROW: COMPETITOR ANALYSIS (Full Width) */}
                <Card className="md:col-span-12 obsidian-card bg-white/[0.03] border-white/[0.05] backdrop-blur-xl hover:border-white/20 transition-all p-4 flex flex-col">
                    <CardHeader className="border-b border-white/5 pb-6 mb-8 mt-2">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="size-10 rounded-xl bg-white/5 flex items-center justify-center text-white/60 border border-white/10 shadow-inner">
                                    <Swords className="w-5 h-5" />
                                </div>
                                <div className="flex flex-col">
                                    <CardTitle className="text-xl font-display uppercase tracking-tight text-white/90">Competitive Landscape</CardTitle>
                                    <span className="text-[9px] font-black text-rose-500/70 uppercase tracking-[0.3em] font-data">Vulnerability & Weakness Mapping active</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/20">
                                <div className="size-1.5 rounded-full bg-rose-500 animate-pulse" />
                                <span className="text-[9px] font-black text-rose-400 uppercase tracking-widest font-data">Live intelligence</span>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {marketResearch?.competitors && marketResearch.competitors.length > 0 ? (
                                marketResearch.competitors.map((comp: any, idx: number) => (
                                    <div key={idx} className="bg-white/[0.01] p-6 rounded-2xl border border-white/5 hover:border-rose-500/20 group/comp transition-all flex flex-col min-h-[180px] relative overflow-hidden">
                                         {/* Red accent on hover */}
                                        <div className="absolute top-0 left-0 w-1 h-0 bg-rose-500 group-hover/comp:h-full transition-all duration-500" />
                                        
                                        <h4 className="font-display font-black text-white text-base uppercase tracking-tight mb-4 border-b border-white/5 pb-3 group-hover/comp:text-rose-400 transition-colors">{comp.name}</h4>
                                        <div className="flex-1 space-y-4">
                                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-500 text-[10px] font-black uppercase tracking-tighter shadow-lg shadow-rose-950/20">
                                                <AlertTriangle className="size-3.5" />
                                                STRATEGIC WEAKNESS
                                            </div>
                                            <p className="text-[12px] text-rose-500/80 leading-relaxed font-mono line-clamp-5 italic bg-rose-500/5 p-4 rounded-lg border border-rose-500/10 group-hover/comp:text-rose-400 transition-colors">
                                                {comp.weakness || "Vulnerability mapping in progress..."}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="col-span-full py-20 text-center flex flex-col items-center justify-center space-y-4">
                                    <div className="size-12 rounded-full border-2 border-white/5 border-t-white/20 animate-spin" />
                                    <span className="text-white/10 text-[11px] uppercase font-black tracking-[0.4em] font-data">Scanning competitive horizon...</span>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Global Trends Card */}
                <Card className="md:col-span-12 obsidian-card bg-white/[0.03] border-white/[0.05] backdrop-blur-xl hover:border-indigo-500/30 transition-all duration-500 group relative overflow-hidden">
                    <CardHeader>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="size-8 rounded bg-indigo-500/10 flex items-center justify-center text-indigo-500 border border-indigo-500/20">
                                <TrendingUp className="w-5 h-5" />
                            </div>
                            <CardTitle className="text-lg font-display uppercase tracking-tight text-indigo-400">Global Trends & Macro Shifts</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-sm text-white/50 line-clamp-2 mb-6 font-sans border-l border-indigo-500/30 pl-4 py-1">
                            {typeof marketResearch.global_trends === 'string' ? (
                                <ReactMarkdown>{marketResearch.global_trends || "Market stability projected for current cycle."}</ReactMarkdown>
                            ) : marketResearch.global_trends ? (
                                <pre className="whitespace-pre-wrap">{JSON.stringify(marketResearch.global_trends, null, 2)}</pre>
                            ) : "Market stability projected for current cycle."}
                        </div>
                        {marketResearch.global_trends && (
                            <button 
                                onClick={() => setSelectedAnalysis({ 
                                    title: "Global Market Trends", 
                                    content: typeof marketResearch.global_trends === 'string' ? marketResearch.global_trends : JSON.stringify(marketResearch.global_trends, null, 2), 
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
                <div className="md:col-span-12 space-y-6">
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
                            onProceed={(phase, next) => {
                                setIsProceeding(true);
                                onProceed?.(phase, next);
                            }}
                            onAutoPivot={handleAutoPivot}
                            isRefining={isRefining}
                            refinedIdea={refinedIdea}
                            onRejectPivot={() => setRefinedIdea(null)}
                            onAcceptPivot={handleAcceptPivot}
                            isIdeaLocked={!!isIdeaLocked}
                            textareaRef={textareaRef}
                            isProceeding={isProceeding}
                        />
                    )}

                    {/* If Idea is Locked, show the finality badge */}
                    {isIdeaLocked && (
                        <div className="flex justify-center py-8">
                            <div className="flex items-center gap-4 bg-emerald-500/10 border border-emerald-500/20 py-4 px-8 rounded-2xl shadow-[0_0_30px_rgba(16,185,129,0.05)]">
                                <CheckCircle className="size-6 text-emerald-500" />
                                <div className="flex flex-col">
                                    <span className="text-xs font-black text-emerald-400 uppercase tracking-[0.2em] font-data">Viability Assessment Finalized</span>
                                    <span className="text-[10px] text-white/40 uppercase tracking-widest font-sans mt-0.5">Strategic Thesis Sealed • Proceeded to CFO Analysis</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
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
                    <span className="text-[10px] font-black text-white/40 font-mono uppercase tracking-[0.2em] animate-pulse">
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
                        {isMarketResearchReady && !isResearching && !isResearchValidated && (
                            <div className="flex justify-center pt-8 border-t border-white/5 pb-12">
                                <button 
                                    onClick={() => onProceed?.("Market Research", "CFO")}
                                    className="px-8 py-3 bg-primary-brand text-white text-xs font-black uppercase tracking-widest rounded-full hover:bg-blue-600 transition-all flex items-center gap-3 shadow-[0_0_20px_rgba(0,112,243,0.3)] animate-in slide-in-from-bottom-2 duration-700"
                                >
                                    <CheckCircle className="size-4" />
                                    PROCEED TO FINANCIALS
                                </button>
                            </div>
                        )}
                    </div>
                );

            case "CFO":
                return (
                    <div className="space-y-6">
                        <CFOView 
                            workspaceId={workspaceId}
                            financialModel={financialModel} 
                            isCFOing={!!isCFOing} 
                            isIdeaLocked={isIdeaLocked}
                            onRunCFO={onRunCFO!}
                            onStop={onStopCurrentAgent!}
                            onRunVC={onRunVC}
                            onStrategicPivot={onRunVCPivot}
                        />
                        {isCFOReady && !isCFOing && (
                            <div className="flex justify-center gap-4 pt-8 border-t border-white/5 pb-12">
                                <button 
                                    onClick={() => onReAnalyze?.("CFO")}
                                    className="px-6 py-2 bg-white/5 text-white/60 text-[10px] font-bold uppercase tracking-widest border border-white/10 rounded-full hover:bg-white/10 transition-all flex items-center gap-2"
                                >
                                    <RotateCw className="size-3" />
                                    RE-SIMULATE
                                </button>
                                {!isCFOValidated && (
                                    <button 
                                        onClick={() => onProceed?.("CFO", "VC Simulator")}
                                        className="px-8 py-3 bg-primary-brand text-white text-xs font-black uppercase tracking-widest rounded-full hover:bg-blue-600 transition-all flex items-center gap-3 shadow-[0_0_20px_rgba(0,112,243,0.3)]"
                                    >
                                        PROCEED TO VC
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                );

            case "VC Simulator":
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
                            <div className="flex justify-center gap-4 pt-8 border-t border-white/5 pb-12">
                                <button 
                                    onClick={() => onReAnalyze?.("VC Simulator")}
                                    className="px-6 py-2.5 bg-white/5 text-white/60 text-[10px] font-black uppercase tracking-[0.2em] border border-white/10 rounded-full hover:bg-white/10 transition-all flex items-center gap-3 font-data group"
                                >
                                    <RotateCw className="size-3.5 group-hover:rotate-180 transition-transform duration-500" />
                                    RE-ANALYZE
                                </button>

                                {!isVCValidated && (
                                    <button 
                                        onClick={() => onProceed?.("VC Simulator", "Architect")}
                                        className="px-8 py-3 bg-primary-brand text-white text-xs font-black uppercase tracking-[0.2em] rounded-full hover:bg-blue-600 transition-all flex items-center gap-3 shadow-[0_0_25px_rgba(0,112,243,0.4)] font-data group"
                                    >
                                        PROCEED TO ARCHITECT
                                        <ChevronRight className="size-4 group-hover:translate-x-1 transition-transform" />
                                    </button>
                                )}
                                
                                <button 
                                    onClick={onGlobalPivot}
                                    className="px-6 py-2.5 bg-amber-500/10 text-amber-500 text-[10px] font-black uppercase tracking-[0.2em] border border-amber-500/20 rounded-full hover:bg-amber-500 hover:text-white transition-all flex items-center gap-3 font-data group"
                                >
                                    <AlertTriangle className="size-3.5 group-hover:scale-110 transition-transform" />
                                    STRATEGIC PIVOT (RESET)
                                </button>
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
                                                    "px-8 py-3 bg-primary-brand text-white text-xs font-black uppercase tracking-widest rounded-full transition-all flex items-center gap-3 shadow-[0_0_20px_rgba(0,112,243,0.3)]",
                                                    isSchemaValid ? "hover:bg-blue-600" : "opacity-50 cursor-not-allowed grayscale shadow-none hover:bg-primary-brand"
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
                                        className="px-8 py-3 bg-primary-brand text-white text-xs font-black uppercase tracking-widest rounded-full hover:bg-blue-600 transition-all flex items-center gap-3 shadow-[0_0_20px_rgba(0,112,243,0.3)]"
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

            case "Visualizer":
                return (
                    <SandboxVisualizerView 
                        workspaceId={workspaceId}
                        builderData={builderData} 
                        isAdapting={isAdapting}
                        onRunAdaptation={onRunAdaptation!}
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
                        <div className="size-1 rounded-full bg-primary-brand animate-pulse shadow-[0_0_8px_#0070f3]" />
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
                <div className="h-24 p-4 border-t border-white/5 bg-[#030303]/90 backdrop-blur-xl z-50 shrink-0 w-full flex items-center">
                    <div className="max-w-4xl mx-auto w-full flex items-center justify-center gap-4 bg-emerald-500/10 border border-emerald-500/20 py-3 px-6 rounded-2xl shadow-[0_0_30px_rgba(16,185,129,0.05)] animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <Lock className="size-5 text-emerald-500" />
                        <div className="flex flex-col">
                            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] font-data">Ideation Phase Sealed</span>
                            <span className="text-[9px] text-white/40 uppercase tracking-widest font-sans mt-0.5">Specifications Frozen • Investment Thesis Validated</span>
                        </div>
                    </div>
                </div>
            ) : activeAgentName === "Market Research" && !!rawIdea && (
                <div className="p-4 border-t border-white/5 bg-[#030303]/90 backdrop-blur-xl z-50 shrink-0 w-full">
                    <div className="max-w-4xl mx-auto relative group">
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
                            className="w-full bg-white/[0.02] border border-white/10 rounded-2xl py-4 pl-6 pr-16 text-sm text-white placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-[#0070f3]/50 focus:border-[#0070f3]/50 transition-all resize-none min-h-[60px] max-h-[200px] custom-scrollbar"
                            rows={1}
                        />
                        {/* Send / Stop toggle */}
                        {isResearching ? (
                            <button
                                onClick={() => onStopCurrentAgent?.()}
                                className="absolute right-3 bottom-3 size-10 bg-zinc-900 border border-red-900/50 text-red-700 hover:text-red-500 hover:bg-zinc-800 rounded-xl flex items-center justify-center transition-all active:scale-95"
                                title="Stop Execution"
                            >
                                <Square className="size-4 fill-current" />
                            </button>
                        ) : (
                            <button
                                onClick={handleSend}
                                disabled={!messageDraft.trim()}
                                className="absolute right-3 bottom-3 size-10 bg-[#0070f3] text-white rounded-xl flex items-center justify-center hover:bg-blue-600 disabled:opacity-20 disabled:grayscale transition-all shadow-lg hover:shadow-blue-500/40 active:scale-95"
                            >
                                <Send className="size-5" />
                            </button>
                        )}
                    </div>
                    {inputError && (
                        <p className="max-w-4xl mx-auto mt-2 text-[10px] text-red-400 font-bold uppercase tracking-widest flex items-center gap-2 animate-pulse">
                            <AlertTriangle className="size-3" /> {inputError}
                        </p>
                    )}
                </div>
            )}

            {/* Matte Kill Switch — only for agents that don't have a chat bar (all except Research) */}
            {(isArchitecting || isUIUXing || isCFOing || isVCing || isBuilding || isRefining || isAcceptingPivot) && (
                <div className="absolute left-6 bottom-6 z-[9990] animate-in fade-in duration-300">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => onStopCurrentAgent?.()}
                            className="flex items-center justify-center size-10 bg-zinc-900 border border-red-900/50 rounded-lg hover:bg-zinc-800 transition-colors group cursor-pointer"
                            title="Stop Execution"
                        >
                            <div className="size-3.5 bg-red-800/80 rounded-sm group-hover:bg-red-500 transition-colors" />
                        </button>
                        <span className="text-[10px] font-bold font-mono text-zinc-500 uppercase tracking-widest">[ STOP PROTOCOL ]</span>
                    </div>
                </div>
            )}

        </main>
    );
});

export default SprintBoard;
