"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
    Target, BarChart2, Crosshair, AlertTriangle,
    Wand2, RotateCw, Sparkles, CheckCircle, Shield, TrendingUp
} from "lucide-react";
import { MarketResearch } from "@/types/workspace";
import { cn } from "@/lib/utils";

interface MarketResearchViewProps {
    marketResearch: MarketResearch;
    isIdeaLocked?: boolean;
    onProceed?: (phase: string, next: string) => void;
    onAutoPivot: () => void;
    isCFOing?: boolean;
    isRefining: boolean;
    refinedIdea: any;
    onRejectPivot: () => void;
    onAcceptPivot: (idea: string) => void;
    isProceeding: boolean;
    textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
    telemetryLog?: string[];
}

export default function MarketResearchView({
    marketResearch,
    isIdeaLocked,
    onProceed,
    onAutoPivot,
    isCFOing,
    isRefining,
    refinedIdea,
    onRejectPivot,
    onAcceptPivot,
    isProceeding,
    textareaRef
}: MarketResearchViewProps) {
    if (!marketResearch) return (
        <div className="flex-1 flex flex-col items-center justify-center p-20 space-y-6 bg-zinc-950 rounded-3xl border border-zinc-800 m-6">
            <div className="size-16 rounded-full border-2 border-white/10 border-t-white/40 animate-spin" />
            <div className="text-center space-y-2">
                <h3 className="text-white/40 text-[10px] font-black uppercase tracking-[0.3em]">Data Acquisition in Progress</h3>
                <p className="text-white/10 text-[8px] font-bold uppercase tracking-widest">Synchronizing Market Fragments...</p>
            </div>
        </div>
    );

    // Safe nested data access
    const vs = marketResearch.viability_scoring;
    const painScore = vs?.pain_score;
    const saturationScore = vs?.saturation_score;
    const technicalScore = vs?.technical_score;
    const monetizationScore = vs?.monetization_score;
    const viabilityNotes = vs?.viability_notes;
    const totalScore = (painScore ?? 0) + (saturationScore ?? 0) + (technicalScore ?? 0) + (monetizationScore ?? 0);
    const viabilityLevel = totalScore >= 80 ? "High" : totalScore >= 60 ? "Moderate" : "Low";
    const isHigh = viabilityLevel === "High";
    const isMod = viabilityLevel === "Moderate";
    const isLow = viabilityLevel === "Low";

    const levelColors = isHigh
        ? { text: "text-emerald-400", border: "border-emerald-500/30", bg: "bg-emerald-500/10", bar: "bg-emerald-500", badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" }
        : isMod
        ? { text: "text-amber-400", border: "border-amber-500/30", bg: "bg-amber-500/10", bar: "bg-amber-500", badge: "bg-amber-500/10 text-amber-400 border-amber-500/30" }
        : { text: "text-red-400", border: "border-red-500/30", bg: "bg-red-500/10", bar: "bg-red-500", badge: "bg-red-500/10 text-red-400 border-red-500/30" };

    const isEstimated = (text: string) => text && text.toLowerCase().includes("estimated:");

    return (
        <div className="flex flex-col gap-5 w-full p-6 container mx-auto">

            {/* ── SECTION 1: VIABILITY RADAR ── */}
            <Card className="bg-zinc-950 border border-zinc-800 shadow-none rounded-2xl overflow-hidden">
                <CardHeader className="pb-4 border-b border-zinc-800/60 px-6 pt-5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className={cn("size-10 rounded-xl flex items-center justify-center border", levelColors.bg, levelColors.border)}>
                                {isHigh ? <Shield className={cn("size-5", levelColors.text)} /> : isLow ? <AlertTriangle className={cn("size-5", levelColors.text)} /> : <TrendingUp className={cn("size-5", levelColors.text)} />}
                            </div>
                            <div>
                                <CardTitle className="text-base font-black text-white tracking-tight">Viability Assessment</CardTitle>
                                <p className="text-[9px] text-zinc-600 uppercase tracking-widest font-mono mt-0.5">Strategic Pressure Analysis</p>
                            </div>
                        </div>
                        {viabilityLevel && (
                            <span className={cn("px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border", levelColors.badge)}>
                                {viabilityLevel}
                            </span>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="px-6 py-5 space-y-5">
                    {/* Score bar */}
                    <div>
                        <div className="flex justify-between text-[9px] font-bold uppercase tracking-widest mb-2">
                            <span className="text-zinc-600">Viability Index</span>
                            <span className={cn("tabular-nums font-black", levelColors.text)}>{totalScore}/100</span>
                        </div>
                        <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                            <div
                                className={cn("h-full rounded-full transition-all duration-1000", levelColors.bar)}
                                style={{ width: `${Math.min(totalScore, 100)}%` }}
                            />
                        </div>
                    </div>

                    {/* Sub-score grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {[
                            { label: "Pain", val: painScore, color: "text-rose-400" },
                            { label: "Saturation", val: saturationScore, color: "text-amber-400" },
                            { label: "Tech Complexity", val: technicalScore, color: "text-blue-400" },
                            { label: "Monetization", val: monetizationScore, color: "text-emerald-400" },
                        ].map((s, idx) => (
                            <div key={idx} className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 flex flex-col items-center text-center">
                                <span className="text-[9px] uppercase font-bold text-zinc-600 tracking-widest mb-2">{s.label}</span>
                                <span className={cn("text-3xl font-mono font-black tracking-tighter tabular-nums", s.color)}>
                                    {s.val !== undefined ? s.val : "—"}
                                </span>
                                <span className="text-[8px] text-zinc-700 font-mono mt-1">/ 25</span>
                            </div>
                        ))}
                    </div>

                    {/* Viability notes */}
                    {viabilityNotes && (
                        <p className="text-[11px] text-zinc-500 leading-relaxed border-l-2 border-zinc-800 pl-3 italic">
                            {viabilityNotes}
                        </p>
                    )}

                    {/* ── ACTIONS & WARNINGS ── */}
                    {!isIdeaLocked && (
                        <div className="pt-4 border-t border-zinc-900 space-y-4">
                            {(isLow || isMod) && (
                                <div className="flex items-start gap-4 p-4 border border-white/5 rounded-xl bg-white/[0.01]">
                                    <AlertTriangle className={cn("size-4 mt-1 shrink-0", isLow ? "text-red-400" : "text-amber-400")} />
                                    <p className={cn("text-[10px] leading-relaxed font-sans", isLow ? "text-red-300/80" : "text-amber-300/80")}>
                                        <span className="font-black uppercase tracking-widest block mb-1">{isLow ? 'Critical Warning' : 'Precautionary Notice'}</span> 
                                        {isLow ? 'This idea scored below the viability threshold. Consider refining your value proposition, narrowing the target market, or identifying a stronger technical moat before proceeding.' : 'This idea has moderate viability. Consider pivoting to a stronger moat or niche to improve your chances.'}
                                    </p>
                                </div>
                            )}

                            {refinedIdea ? (
                                /* Pivot proposal card */
                                <div className="bg-[#030303] border border-white/5 rounded-xl p-5 space-y-4 animate-in fade-in slide-in-from-top-4">
                                    <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                                        <Sparkles className="size-4 text-white" />
                                        <h4 className="text-white font-black text-[10px] uppercase tracking-widest">AI Strategic Pivot</h4>
                                    </div>
                                    <div className="space-y-3">
                                        <div>
                                            <span className="text-[8px] font-bold text-zinc-600 uppercase tracking-[0.2em] block mb-1.5">Improved Idea</span>
                                            <p className="text-xs text-white/80 leading-relaxed bg-white/5 p-4 rounded-lg border border-white/10">
                                                {refinedIdea.improved_idea}
                                            </p>
                                        </div>
                                        <div>
                                            <span className="text-[8px] font-bold text-zinc-600 uppercase tracking-[0.2em] block mb-1.5">Pivot Rationale</span>
                                            <p className="text-[11px] text-zinc-400 leading-relaxed border-l-2 border-white/10 pl-3 italic">
                                                {refinedIdea.pivot_rationale}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex gap-3 pt-2">
                                        <button
                                            onClick={onRejectPivot}
                                            className="flex-1 h-10 border border-white/10 text-white/40 hover:text-white hover:bg-white/5 font-bold rounded-lg transition-all text-[9px] uppercase tracking-widest"
                                        >
                                            Reject
                                        </button>
                                        <button
                                            onClick={() => onAcceptPivot(refinedIdea.improved_idea)}
                                            className="flex-1 h-10 bg-white/5 border border-white/10 text-white/80 hover:bg-white/10 hover:text-white font-bold rounded-lg transition-all text-[9px] flex items-center justify-center gap-2 uppercase tracking-widest"
                                        >
                                            <CheckCircle className="size-3.5" />
                                            Accept & Re-Analyze
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                /* Action Buttons */
                                <div className="flex flex-col md:flex-row gap-3">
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
                                        disabled={isRefining || !!isCFOing}
                                        className="flex-1 h-12 bg-white/5 border border-white/10 text-white/80 hover:bg-white/10 hover:text-white font-black rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-3 text-[10px] uppercase tracking-[0.2em] shadow-none"
                                    >
                                        {isRefining ? (
                                            <>
                                                <RotateCw className="size-3.5 animate-spin" />
                                                Strategizing Pivot...
                                            </>
                                        ) : (
                                            <>
                                                <Wand2 className="size-3.5" />
                                                Auto-Pivot Idea with AI
                                            </>
                                        )}
                                    </button>

                                    <button
                                        onClick={() => onProceed?.("Market Research", "CFO")}
                                        disabled={isProceeding || isRefining}
                                        className={cn(
                                            "flex-1 h-12 bg-primary-brand text-white font-black rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-3 text-[10px] uppercase tracking-[0.2em] shadow-none hover:bg-blue-600",
                                            isProceeding && "opacity-0 pointer-events-none"
                                        )}
                                    >
                                        {isProceeding ? (
                                            <>
                                                <RotateCw className="size-4 animate-spin" />
                                                Navigating...
                                            </>
                                        ) : (
                                            <>
                                                <Shield className="size-4" />
                                                {isLow ? "Override & Proceed" : "Proceed to CFO Phase"}
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}

                            {!isProceeding && !refinedIdea && (
                                <button
                                    onClick={() => {
                                        textareaRef?.current?.focus();
                                        textareaRef?.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                    }}
                                    className="w-full h-12 bg-transparent border border-white/5 text-white/40 hover:text-white hover:bg-white/5 font-black rounded-xl text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-95 shadow-none mt-3"
                                >
                                    Refine Concept Below
                                </button>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* ── SECTION 2: MARKET VALIDATION MATH ── */}
            <Card className="bg-zinc-950 border border-zinc-800 shadow-none rounded-2xl overflow-hidden">
                <CardHeader className="pb-4 border-b border-zinc-800/60 px-6 pt-5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="size-10 rounded-xl bg-zinc-900 flex items-center justify-center border border-zinc-800">
                                <BarChart2 className="size-5 text-zinc-400" />
                            </div>
                            <div>
                                <CardTitle className="text-base font-black text-white tracking-tight">Market Validation Math</CardTitle>
                                <p className="text-[9px] text-zinc-600 uppercase tracking-widest font-mono mt-0.5">TAM / SAM / SOM Estimation</p>
                            </div>
                        </div>
                        {isEstimated(marketResearch.market_size_estimation?.summary || "") && (
                            <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[9px] font-bold uppercase tracking-widest rounded-md flex items-center gap-2">
                                <AlertTriangle className="size-3" /> Model Derived
                            </div>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="px-6 py-5 space-y-4">
                    <div className="text-xl font-mono text-white font-black tracking-tight border-l-2 border-zinc-700 pl-4 py-1">
                        {marketResearch.market_size_estimation?.summary}
                    </div>
                    <div className="bg-[#030303] border border-zinc-800 p-5 rounded-xl font-mono text-xs text-zinc-400 leading-relaxed whitespace-pre-wrap">
                        {marketResearch.market_size_estimation?.full_details || "Estimation details unavailable."}
                    </div>
                </CardContent>
            </Card>

            {/* ── SECTION 3: ICP ── */}
            <Card className="bg-zinc-950 border border-zinc-800 shadow-none rounded-2xl overflow-hidden">
                <CardHeader className="pb-4 border-b border-zinc-800/60 px-6 pt-5">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-zinc-900 flex items-center justify-center border border-zinc-800">
                            <Target className="size-5 text-zinc-400" />
                        </div>
                        <div>
                            <CardTitle className="text-base font-black text-white tracking-tight">Ideal Customer Profile</CardTitle>
                            <p className="text-[9px] text-zinc-600 uppercase tracking-widest font-mono mt-0.5">Primary Target Persona</p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="px-6 py-5 space-y-4">
                    <p className="text-sm text-white font-bold border-l-2 border-zinc-700 pl-4 leading-relaxed">
                        {marketResearch.icp?.summary}
                    </p>
                    {marketResearch.icp?.full_details && (
                        <div className="bg-[#030303] border border-zinc-800 p-5 rounded-xl text-xs text-zinc-400 leading-relaxed">
                            {marketResearch.icp.full_details}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* ── SECTION 4: COMPETITIVE TRENCH MAP ── */}
            <Card className="bg-zinc-950 border border-zinc-800 shadow-none rounded-2xl overflow-hidden">
                <CardHeader className="pb-4 border-b border-zinc-800/60 px-6 pt-5">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-zinc-900 flex items-center justify-center border border-zinc-800">
                            <Crosshair className="size-5 text-zinc-400" />
                        </div>
                        <div>
                            <CardTitle className="text-base font-black text-white tracking-tight">Competitive Trench Map</CardTitle>
                            <p className="text-[9px] text-zinc-600 uppercase tracking-widest font-mono mt-0.5">Direct & Indirect Analysis</p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="px-6 py-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-3">
                            <h4 className="text-[9px] font-black text-rose-500 uppercase tracking-widest border-b border-zinc-800 pb-2">Niche Competitors</h4>
                            <div className="space-y-2">
                                {marketResearch.competitors?.map((comp: any, i: number) => (
                                    <div key={i} className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl">
                                        <p className="text-white font-bold text-sm mb-1.5">{comp.name}</p>
                                        <p className="text-[11px] text-zinc-500 leading-relaxed">
                                            <span className="text-red-400/80 font-bold uppercase tracking-widest text-[8px] mr-1">Vulnerability:</span>
                                            {comp.weakness}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-3">
                            <h4 className="text-[9px] font-black text-blue-400 uppercase tracking-widest border-b border-zinc-800 pb-2">Strategic Moats</h4>
                            <div className="flex flex-wrap gap-2">
                                {marketResearch.strategic_differentiators?.map((diff: string, i: number) => (
                                    <div key={i} className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-[10px] text-zinc-400">
                                        {diff}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* ── SECTION 5: DEEP ANALYSIS ── */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <Card className="bg-zinc-950 border border-zinc-800 shadow-none rounded-2xl p-5">
                    <h4 className="text-[9px] font-black text-blue-400 uppercase tracking-[0.2em] mb-4 border-b border-zinc-800 pb-2">Technical Barriers</h4>
                    <div className="space-y-3">
                        {typeof marketResearch.technical_barriers === 'object'
                            ? Object.entries(marketResearch.technical_barriers).map(([k, v]: any, i) => (
                                <div key={i} className="bg-zinc-900/30 p-3 border-l-2 border-zinc-800 rounded">
                                    <p className="text-[8px] font-bold text-zinc-600 uppercase mb-1">{k}</p>
                                    <p className="text-[11px] text-zinc-400 leading-relaxed">{v}</p>
                                </div>
                            ))
                            : <p className="text-xs text-zinc-600 italic">No technical barriers identified.</p>
                        }
                    </div>
                </Card>

                <Card className="bg-zinc-950 border border-zinc-800 shadow-none rounded-2xl p-5">
                    <h4 className="text-[9px] font-black text-amber-500 uppercase tracking-[0.2em] mb-4 border-b border-zinc-800 pb-2">Regulatory Landscape</h4>
                    <div className="space-y-3">
                        {typeof marketResearch.regulatory_landscape === 'object'
                            ? Object.entries(marketResearch.regulatory_landscape).map(([k, v]: any, i) => (
                                <div key={i} className="bg-zinc-900/30 p-3 border-l-2 border-zinc-800 rounded">
                                    <p className="text-[8px] font-bold text-zinc-600 uppercase mb-1">{k}</p>
                                    <p className="text-[11px] text-zinc-400 leading-relaxed">{v}</p>
                                </div>
                            ))
                            : <p className="text-xs text-zinc-600 italic">No regulatory constraints identified.</p>
                        }
                    </div>
                </Card>

                <Card className="bg-zinc-950 border border-zinc-800 shadow-none rounded-2xl p-5">
                    <h4 className="text-[9px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-4 border-b border-zinc-800 pb-2">Global Trends</h4>
                    <div className="space-y-2">
                        {Array.isArray(marketResearch.global_trends)
                            ? marketResearch.global_trends.map((t: string, i: number) => (
                                <div key={i} className="flex gap-2 items-start">
                                    <div className="size-1.5 rounded-full bg-emerald-500/40 mt-1.5 shrink-0" />
                                    <p className="text-[11px] text-zinc-400 leading-relaxed">{t}</p>
                                </div>
                            ))
                            : <p className="text-xs text-zinc-600 italic">No global trends identified.</p>
                        }
                    </div>
                </Card>
            </div>
        </div>
    );
}
