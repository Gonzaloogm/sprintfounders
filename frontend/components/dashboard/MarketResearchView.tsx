"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import {
    Target, BarChart2, Crosshair, AlertTriangle,
    Wand2, RotateCw, Sparkles, CheckCircle, Shield, TrendingUp,
    Users, CreditCard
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
    const [loadingMessageIdx, setLoadingMessageIdx] = React.useState(0);
    const messages = [
        "Scanning competitive landscape...",
        "Identifying ideal customer profile...",
        "Estimating TAM, SAM, and SOM...",
        "Evaluating technical barriers...",
        "Scoring market viability...",
        "Cross-referencing global trends..."
    ];

    React.useEffect(() => {
        if (!marketResearch) {
            const interval = setInterval(() => {
                setLoadingMessageIdx((prev) => (prev + 1) % messages.length);
            }, 3000);
            return () => clearInterval(interval);
        }
    }, [marketResearch]);

    if (!marketResearch) return (
        <div className="flex-1 flex flex-col items-center justify-center p-20 space-y-6 bg-zinc-950 rounded-3xl border border-zinc-800 m-6">
            <div className="size-16 rounded-full border-2 border-white/10 border-t-white/40 animate-spin" />
            <div className="text-center space-y-2">
                <h3 className="text-white/40 text-[10px] font-black uppercase tracking-[0.3em]">Data Acquisition in Progress</h3>
                <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest transition-opacity duration-500">
                    {messages[loadingMessageIdx]}
                </p>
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

    // --- PARSERS FOR UI ---
    const mathText = marketResearch.market_size_estimation?.full_details || marketResearch.market_size_estimation?.summary || "";
    const extractMetric = (text: string, keyword: string) => {
        const regex = new RegExp(`(?:${keyword})[^$0-9]*(\\$[0-9.]+[a-zA-Z]+|[0-9.]+\\%)`, 'i');
        const match = text.match(regex);
        return match ? match[1] : null;
    };
    const metrics = {
        tam: extractMetric(mathText, 'TAM') || extractMetric(mathText, 'Total Addressable'),
        sam: extractMetric(mathText, 'SAM') || extractMetric(mathText, 'Serviceable Addressable'),
        som: extractMetric(mathText, 'SOM') || extractMetric(mathText, 'Serviceable Obtainable'),
        cagr: extractMetric(mathText, 'CAGR') || extractMetric(mathText, 'Growth'),
    };
    const mathSteps = mathText.split(/(?=(?:Step \d|STEP \d|\d+\.\s))/i).filter((s: string) => s.trim().length > 15);

    const icpText = (marketResearch.icp?.full_details || marketResearch.icp?.summary || "").toString();
    const icpBlocks = icpText.split('\n\n').filter((b: string) => b.trim().length > 10);
    const icpCategorized = {
        demographics: icpBlocks.find((b: string) => /(demographic|who|audience|profile|target)/i.test(b)),
        painPoints: icpBlocks.find((b: string) => /(pain|problem|challenge|struggle|frustration)/i.test(b)),
        wtp: icpBlocks.find((b: string) => /(pay|budget|price|cost|monetization|value)/i.test(b)),
        other: icpBlocks.filter((b: string) => !/(demographic|who|audience|profile|target|pain|problem|challenge|struggle|frustration|pay|budget|price|cost|monetization|value)/i.test(b))
    };

    const renderPills = (text: string) => {
        if (!text) return null;
        // Simple heuristic: extract short phrases separated by commas, semicolons, or newlines
        const phrases = text.split(/[,;|\n]/).map(p => p.trim()).filter(p => p.length > 2 && p.length < 35);
        if (phrases.length > 0) {
            return (
                <div className="flex flex-wrap gap-2 mt-3">
                    {phrases.slice(0, 5).map((phrase, idx) => (
                        <span key={idx} className="px-3 py-1 rounded-full bg-zinc-900 border border-zinc-700 text-[10px] uppercase font-bold text-zinc-300 tracking-wider">
                            {phrase}
                        </span>
                    ))}
                </div>
            );
        }
        return null;
    };

    return (
        <div className="flex flex-col gap-5 w-full p-6 container mx-auto">

            {/* ── SECTION 1: VIABILITY RADAR ── */}
            <div className="animate-fade-in-up" style={{ animationDelay: '0ms' }}>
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
                    {!isIdeaLocked && (isLow || isMod) && (
                        <div className="pt-4 border-t border-zinc-900 space-y-4">
                            <div className="flex items-start gap-4 p-4 border border-white/5 rounded-xl bg-white/[0.01]">
                                <AlertTriangle className={cn("size-4 mt-1 shrink-0", isLow ? "text-red-400" : "text-amber-400")} />
                                <p className={cn("text-[10px] leading-relaxed font-sans", isLow ? "text-red-300/80" : "text-amber-300/80")}>
                                    <span className="font-black uppercase tracking-widest block mb-1">{isLow ? 'Critical Warning' : 'Precautionary Notice'}</span> 
                                    {isLow ? 'This idea scored below the viability threshold. Consider refining your value proposition, narrowing the target market, or identifying a stronger technical moat before proceeding.' : 'This idea has moderate viability. Consider pivoting to a stronger moat or niche to improve your chances.'}
                                </p>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
            </div>

            {/* ── SECTION 2: MARKET VALIDATION MATH ── */}
            <div className="animate-fade-in-up" style={{ animationDelay: '80ms' }}>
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
                    </div>
                </CardHeader>
                <CardContent className="px-6 py-6 space-y-8">
                    {/* Metric Cards Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                            { label: "TAM", val: metrics.tam || "N/A", desc: "Total Addressable Market", color: "text-blue-400", bg: "bg-zinc-900/40", border: "border-zinc-800", hoverGlow: "hover:shadow-lg hover:shadow-blue-500/10" },
                            { label: "SOM", val: metrics.som || "N/A", desc: "Serviceable Obtainable Market", color: "text-emerald-400", bg: "bg-zinc-900/40", border: "border-zinc-800", hoverGlow: "hover:shadow-lg hover:shadow-emerald-500/10" },
                            { label: "CAGR", val: metrics.cagr || "N/A", desc: "Compound Annual Growth", color: "text-amber-400", bg: "bg-zinc-900/40", border: "border-zinc-800", hoverGlow: "hover:shadow-lg hover:shadow-amber-500/10" },
                        ].map((m, i) => (
                            <div key={i} className={cn("p-6 rounded-2xl border flex flex-col items-start justify-center gap-2 transition-all duration-300", m.bg, m.border, m.hoverGlow)}>
                                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-widest">{m.label}</span>
                                <span className={cn("text-3xl md:text-4xl font-black tracking-tighter tabular-nums", m.color)}>{m.val}</span>
                                <span className="text-xs text-zinc-500 font-medium">{m.desc}</span>
                            </div>
                        ))}
                    </div>

                    {/* Vertical Stepper for logic */}
                    <div className="space-y-4 relative">
                        {mathSteps.length > 0 ? (
                            <div className="space-y-6 before:absolute before:inset-0 before:ml-[1.125rem] before:h-full before:w-0.5 before:bg-gradient-to-b before:from-zinc-800/20 before:via-zinc-800 before:to-zinc-800/20">
                                {mathSteps.map((step: string, i: number) => (
                                    <div key={i} className="relative flex items-start w-full group">
                                        <div className="absolute left-0 mt-1 size-9 rounded-full bg-zinc-950 border-[3px] border-zinc-800 flex items-center justify-center z-10 group-hover:border-zinc-500 transition-colors shadow-sm">
                                            <span className="text-[11px] font-black text-zinc-400">{i + 1}</span>
                                        </div>
                                        <div className="w-full ml-14">
                                            <div className="bg-[#030303] border border-zinc-800/80 p-5 rounded-xl hover:border-zinc-700 hover:bg-zinc-900/40 transition-colors">
                                                <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
                                                    {step.replace(/^(Step \d|STEP \d|\d+\.\s)[:-]?\s*/i, '').trim()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-[#030303] border border-zinc-800 p-5 rounded-xl font-mono text-xs text-zinc-400 leading-relaxed whitespace-pre-wrap">
                                {mathText}
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
            </div>

            {/* ── SECTION 3: ICP ── */}
            <div className="animate-fade-in-up" style={{ animationDelay: '160ms' }}>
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
                <CardContent className="px-6 py-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {/* Demographics Block */}
                        <div className="bg-[#030303] border border-zinc-800/80 rounded-xl p-5 flex flex-col gap-3">
                            <div className="flex items-center gap-2">
                                <div className="size-6 rounded-md bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                                    <Users className="size-3 text-blue-400" />
                                </div>
                                <h4 className="text-[10px] font-bold text-zinc-300 uppercase tracking-widest">Demographics</h4>
                            </div>
                            <p className="text-sm text-zinc-400 leading-relaxed font-sans">
                                {icpCategorized.demographics || icpBlocks[0] || "Awaiting demographic data."}
                            </p>
                            {renderPills(icpCategorized.demographics || icpBlocks[0])}
                        </div>

                        {/* Core Pain Points Block */}
                        <div className="bg-[#030303] border border-zinc-800/80 rounded-xl p-5 flex flex-col gap-3">
                            <div className="flex items-center gap-2">
                                <div className="size-6 rounded-md bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                                    <AlertTriangle className="size-3 text-rose-400" />
                                </div>
                                <h4 className="text-[10px] font-bold text-zinc-300 uppercase tracking-widest">Core Pain Points</h4>
                            </div>
                            <p className="text-sm text-zinc-400 leading-relaxed font-sans">
                                {icpCategorized.painPoints || icpBlocks[1] || "Awaiting pain point data."}
                            </p>
                            {renderPills(icpCategorized.painPoints || icpBlocks[1])}
                        </div>

                        {/* Willingness to Pay Block */}
                        <div className="bg-[#030303] border border-zinc-800/80 rounded-xl p-5 flex flex-col gap-3">
                            <div className="flex items-center gap-2">
                                <div className="size-6 rounded-md bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                                    <CreditCard className="size-3 text-emerald-400" />
                                </div>
                                <h4 className="text-[10px] font-bold text-zinc-300 uppercase tracking-widest">Budget / WTP</h4>
                            </div>
                            <p className="text-sm text-zinc-400 leading-relaxed font-sans">
                                {icpCategorized.wtp || icpBlocks[2] || "Awaiting monetization data."}
                            </p>
                            {renderPills(icpCategorized.wtp || icpBlocks[2])}
                        </div>
                    </div>
                    
                    {/* Other blocks if they exist */}
                    {icpCategorized.other.length > 0 && icpCategorized.other.map((block: string, idx: number) => {
                        if (!icpCategorized.demographics && idx === 0) return null;
                        if (!icpCategorized.painPoints && idx === 1) return null;
                        if (!icpCategorized.wtp && idx === 2) return null;
                        
                        return (
                            <div key={`other-${idx}`} className="mt-5 bg-zinc-900/30 border border-zinc-800/50 p-4 rounded-xl">
                                <p className="text-xs text-zinc-400 leading-relaxed whitespace-pre-wrap">{block}</p>
                            </div>
                        );
                    })}
                </CardContent>
            </Card>
            </div>

            {/* ── SECTION 4: COMPETITIVE TRENCH MAP ── */}
            <div className="animate-fade-in-up" style={{ animationDelay: '240ms' }}>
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
            </div>

            {/* ── SECTION 5: DEEP ANALYSIS ── */}
            <div className="animate-fade-in-up" style={{ animationDelay: '320ms' }}>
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

            {/* ── STICKY ACTIONS BAR ── */}
            {!isIdeaLocked && (
                <div className="sticky bottom-6 z-50 mt-8 w-full flex flex-col gap-2">
                    
                    {/* Pivot Idea Presentation */}
                    {isRefining ? (
                        <div className="bg-blue-950/10 border-l-4 border-blue-500/30 p-6 rounded-r-xl shadow-lg backdrop-blur-md">
                            <h3 className="text-blue-400/50 text-[10px] font-black uppercase tracking-widest mb-3 flex items-center gap-2">
                                <RotateCw className="size-3 animate-spin" />
                                Generating Pivot Strategy...
                            </h3>
                            <div className="space-y-2">
                                <div className="h-4 bg-blue-900/20 animate-pulse rounded w-full" />
                                <div className="h-4 bg-blue-900/20 animate-pulse rounded w-5/6" />
                                <div className="h-4 bg-blue-900/20 animate-pulse rounded w-4/6" />
                            </div>
                        </div>
                    ) : refinedIdea && (
                        <div className="bg-blue-950/20 border-l-4 border-blue-500 p-6 rounded-r-xl shadow-lg backdrop-blur-md animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <h3 className="text-blue-400 text-[10px] font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                                <Sparkles className="size-3" />
                                Proposed Pivot Strategy
                            </h3>
                            {refinedIdea.improved_idea ? (
                                <p className="text-sm text-blue-50 leading-relaxed font-medium">
                                    {refinedIdea.improved_idea}
                                </p>
                            ) : (
                                (() => {
                                    console.error("Pivot UI Error: 'improved_idea' key is missing from refinedIdea object.", refinedIdea);
                                    return <div className="text-xs text-red-400 italic">Error: Pivot text missing. Check console.</div>;
                                })()
                            )}
                            
                            {refinedIdea.pivot_rationale && (
                                <div className="mt-4 pt-4 border-t border-blue-900/30">
                                    <h4 className="text-blue-500/70 text-[9px] font-bold uppercase tracking-wider mb-1">Rationale</h4>
                                    <p className="text-xs text-blue-200/70 italic">{refinedIdea.pivot_rationale}</p>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="bg-zinc-950/80 backdrop-blur-xl border border-zinc-800/80 p-4 rounded-2xl shadow-2xl shadow-black flex flex-col md:flex-row gap-4 items-center justify-between">
                        
                        {/* Status context */}
                        <div className="flex-1 px-2 hidden md:block">
                            <h4 className="text-[10px] font-black text-white uppercase tracking-widest">Next Step</h4>
                            <p className="text-[11px] text-zinc-400">Proceed to CFO Phase or Pivot your strategy.</p>
                        </div>

                        {/* Refined Idea UI inside Sticky Footer */}
                        {refinedIdea ? (
                            <div className="flex-1 flex gap-3 w-full">
                                <button
                                    onClick={onRejectPivot}
                                    className="flex-1 h-12 border border-white/10 text-white/60 hover:text-white hover:bg-white/5 font-black rounded-xl transition-all text-[10px] uppercase tracking-widest"
                                >
                                    Reject Pivot
                                </button>
                                <button
                                    onClick={() => onAcceptPivot(refinedIdea.improved_idea)}
                                    className="flex-1 h-12 bg-white text-black hover:bg-zinc-200 font-black rounded-xl transition-all text-[10px] flex items-center justify-center gap-2 uppercase tracking-widest"
                                >
                                    <CheckCircle className="size-4" />
                                    Accept & Re-Analyze
                                </button>
                            </div>
                        ) : (
                            <div className="flex-1 flex w-full flex-col md:flex-row gap-3">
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
                                    className="flex-1 h-12 bg-zinc-900 border border-zinc-800 text-white hover:bg-zinc-800 font-black rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-3 text-[10px] uppercase tracking-[0.2em] shadow-none"
                                >
                                    {isRefining ? (
                                        <>
                                            <RotateCw className="size-4 animate-spin" />
                                            Strategizing Pivot...
                                        </>
                                    ) : (
                                        <>
                                            <Wand2 className="size-4" />
                                            Auto-Pivot Idea
                                        </>
                                    )}
                                </button>

                                <button
                                    onClick={() => onProceed?.("Market Research", "CFO")}
                                    disabled={isProceeding || isRefining}
                                    className={cn(
                                        "flex-1 h-12 bg-primary-brand text-white font-black rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-3 text-[10px] uppercase tracking-[0.2em] shadow-none hover:bg-blue-600 shadow-blue-500/20 shadow-lg",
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
                                className="w-12 h-12 bg-transparent border border-white/10 text-white/40 hover:text-white hover:bg-white/5 font-black rounded-xl flex items-center justify-center transition-all active:scale-95 shadow-none shrink-0"
                                title="Refine Concept Below"
                            >
                                <RotateCw className="size-4" />
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
