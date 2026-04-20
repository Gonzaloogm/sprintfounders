"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Target, BarChart2, Crosshair, LockKeyhole, ShieldCheck, AlertTriangle } from "lucide-react";
import { MarketResearch, FinancialModel } from "@/types/workspace";

interface MarketResearchViewProps {
    marketResearch: MarketResearch;
    financialModel?: FinancialModel;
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
}

export default function MarketResearchView({
    marketResearch,
    financialModel,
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
            <div className="size-16 rounded-full border-2 border-primary-brand/20 border-t-primary-brand animate-spin" />
            <div className="text-center space-y-2">
                <h3 className="text-white/40 text-[10px] font-black uppercase tracking-[0.3em] font-data">Data Acquisition in Progress</h3>
                <p className="text-white/10 text-[8px] font-bold uppercase tracking-widest">Synchronizing Neural Market Fragments...</p>
            </div>
        </div>
    );

    const hasViability = marketResearch.viability_scoring !== undefined;
    const isEstimated = (text: string) => text && text.toLowerCase().includes("estimated:");

    return (
        <div className="flex flex-col gap-6 w-full p-6 container mx-auto auto-rows-min font-sans bg-zinc-950">
            {/* SECTION 1: THE VIABILITY RADAR */}
            <Card className="bg-zinc-950 border-zinc-800 transition-all p-6 relative overflow-hidden shadow-none rounded-2xl">
                <CardHeader className="pb-4 border-b border-zinc-800/50 mb-4 px-0 pt-0">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-zinc-900 flex items-center justify-center text-zinc-300 border border-zinc-800">
                            <Target className="w-5 h-5" />
                        </div>
                        <div>
                            <CardTitle className="text-lg font-black uppercase tracking-tight text-white/90">Viability Assessment</CardTitle>
                            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mt-1">
                                {marketResearch.viability_scoring?.viability_notes}
                            </p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="px-0 pb-0">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { label: "Pain", val: marketResearch.viability_scoring?.pain_score, color: "text-rose-500" },
                            { label: "Saturation", val: marketResearch.viability_scoring?.saturation_score, color: "text-amber-500" },
                            { label: "Tech Complexity", val: marketResearch.viability_scoring?.technical_score, color: "text-blue-500" },
                            { label: "Monetization", val: marketResearch.viability_scoring?.monetization_score, color: "text-emerald-500" }
                        ].map((s, idx) => (
                            <div key={idx} className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 flex flex-col items-center justify-center text-center">
                                <span className="text-[10px] uppercase font-bold text-zinc-600 tracking-widest mb-2">{s.label}</span>
                                <span className={`text-4xl font-mono font-bold tracking-tighter ${s.color}`}>{s.val !== undefined ? s.val : "-"}</span>
                                <span className="text-[9px] text-zinc-700 font-mono mt-1">MAX 25</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* SECTION 2: THE BOTTOM-UP MATH */}
            <Card className="bg-zinc-950 border-zinc-800 transition-all p-6 relative overflow-hidden shadow-none rounded-2xl">
                <CardHeader className="pb-4 border-b border-zinc-800/50 mb-4 px-0 pt-0">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="size-10 rounded-xl bg-zinc-900 flex items-center justify-center text-zinc-300 border border-zinc-800">
                                <BarChart2 className="w-5 h-5" />
                            </div>
                            <div>
                                <CardTitle className="text-lg font-black uppercase tracking-tight text-white/90">Market Validation Math</CardTitle>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mt-1">TAM / SAM / SOM Estimation</p>
                            </div>
                        </div>
                        {isEstimated(marketResearch.market_size_estimation?.summary || "") && (
                            <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-500 text-[9px] font-bold uppercase tracking-widest rounded-md flex items-center gap-2">
                                <AlertTriangle className="size-3" /> Model Derived
                            </div>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="px-0 pb-0">
                    <div className="text-2xl font-mono text-white font-black tracking-tight mb-4 border-l-2 border-zinc-700 pl-4 py-1">
                        {marketResearch.market_size_estimation?.summary}
                    </div>
                    <div className="bg-[#030303] border border-zinc-800 p-5 rounded-xl font-mono text-xs text-zinc-400 leading-relaxed whitespace-pre-wrap">
                        {marketResearch.market_size_estimation?.full_details || "Estimation details unavailable."}
                    </div>
                </CardContent>
            </Card>

            {/* SECTION 3: COMPETITIVE TRENCH MAP */}
            <Card className="bg-zinc-950 border-zinc-800 transition-all p-6 relative overflow-hidden shadow-none rounded-2xl">
                <CardHeader className="pb-4 border-b border-zinc-800/50 mb-4 px-0 pt-0">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-zinc-900 flex items-center justify-center text-zinc-300 border border-zinc-800">
                            <Crosshair className="w-5 h-5" />
                        </div>
                        <div>
                            <CardTitle className="text-lg font-black uppercase tracking-tight text-white/90">Competitive Trench Map</CardTitle>
                            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mt-1">Direct & Indirect Analysis</p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="px-0 pb-0 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-2 border-b border-zinc-800 pb-2">
                            Niche Competitors
                        </h4>
                        <div className="space-y-3">
                            {marketResearch.competitors?.map((comp: any, i: number) => (
                                <div key={i} className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
                                    <p className="text-white font-bold text-sm mb-2">{comp.name}</p>
                                    <p className="text-[11px] text-zinc-400 leading-relaxed font-mono">
                                        <span className="text-red-400 font-bold uppercase tracking-widest text-[9px] mr-1">Vulnerability:</span> {comp.weakness}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="space-y-4">
                        <h4 className="text-[10px] font-black text-blue-500 uppercase tracking-widest flex items-center gap-2 border-b border-zinc-800 pb-2">
                            Strategic Moats
                        </h4>
                        <div className="flex flex-wrap gap-2">
                            {marketResearch.strategic_differentiators?.map((diff: string, i: number) => (
                                <div key={i} className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-lg text-[10px] text-zinc-400 font-mono">
                                    {diff}
                                </div>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* SECTION 4: DEEP ANALYSIS (Technical, Regulatory, Trends) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-zinc-950 border-zinc-800 p-5 rounded-2xl shadow-none">
                    <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-4 border-b border-zinc-800 pb-2">Technical Barriers</h4>
                    <div className="space-y-3">
                        {typeof marketResearch.technical_barriers === 'object' ? Object.entries(marketResearch.technical_barriers).map(([k, v]: any, i) => (
                            <div key={i} className="bg-black/20 p-3 border-l-2 border-zinc-800 rounded">
                                <p className="text-[9px] font-bold text-zinc-500 uppercase mb-1">{k}</p>
                                <p className="text-[11px] text-zinc-400 leading-relaxed">{v}</p>
                            </div>
                        )) : <p className="text-xs text-zinc-500 italic">No technical barriers identified.</p>}
                    </div>
                </Card>

                <Card className="bg-zinc-950 border-zinc-800 p-5 rounded-2xl shadow-none">
                    <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-[0.2em] mb-4 border-b border-zinc-800 pb-2">Regulatory Landscape</h4>
                    <div className="space-y-3">
                        {typeof marketResearch.regulatory_landscape === 'object' ? Object.entries(marketResearch.regulatory_landscape).map(([k, v]: any, i) => (
                            <div key={i} className="bg-black/20 p-3 border-l-2 border-zinc-800 rounded">
                                <p className="text-[9px] font-bold text-zinc-500 uppercase mb-1">{k}</p>
                                <p className="text-[11px] text-zinc-400 leading-relaxed">{v}</p>
                            </div>
                        )) : <p className="text-xs text-zinc-500 italic">No regulatory constraints identified.</p>}
                    </div>
                </Card>

                <Card className="bg-zinc-950 border-zinc-800 p-5 rounded-2xl shadow-none">
                    <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-4 border-b border-zinc-800 pb-2">Global Trends</h4>
                    <div className="space-y-2">
                        {Array.isArray(marketResearch.global_trends) ? marketResearch.global_trends.map((t: string, i: number) => (
                            <div key={i} className="flex gap-2">
                                <div className="size-1.5 rounded-full bg-emerald-500/40 mt-1.5 shrink-0" />
                                <p className="text-[11px] text-zinc-400 leading-relaxed">{t}</p>
                            </div>
                        )) : <p className="text-xs text-zinc-500 italic">No global trends identified.</p>}
                    </div>
                </Card>
            </div>
        </div>
    );
}
