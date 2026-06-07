import React, { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { DollarSign, Target, ShieldCheck, LineChart, RefreshCw, Activity } from "lucide-react";
import { FinancialModel } from "@/types/workspace";

interface CFOViewProps {
    financialModel?: FinancialModel;
    isCFOing: boolean;
    isIdeaLocked?: boolean;
    onRunCFO: () => void;
    onStop: () => void;
    onRunVC?: () => void;
    onStrategicPivot?: () => void;
    telemetryLog?: string[];
    onProceed?: (current: string, next: string) => void;
    onReAnalyze?: (agent: string) => void;
}

import { AgentActionBar } from "./AgentActionBar";

export default function CFOView({
    financialModel,
    isCFOing,
    isIdeaLocked,
    onRunCFO,
    onStop,
    onRunVC,
    onStrategicPivot,
    telemetryLog = [],
    onProceed,
    onReAnalyze
}: CFOViewProps) {
    const [scenario, setScenario] = useState<"Base Case" | "Slow Growth Case">("Base Case");
    const [showWarningModal, setShowWarningModal] = useState(false);
    const [showPivotModal, setShowPivotModal] = useState(false);

    const hasData = financialModel && Object.keys(financialModel).length > 0;

    if (!hasData && !isCFOing) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-20 space-y-6 bg-zinc-950 rounded-3xl border border-zinc-800 m-6">
                <div className="size-16 rounded-full border border-zinc-800 bg-zinc-900 flex items-center justify-center">
                    <DollarSign className="size-6 text-zinc-500" />
                </div>
                <div className="flex flex-col items-center gap-2">
                    <h3 className="text-xl font-bold tracking-tight text-white">Financial Analysis Pending</h3>
                    <p className="text-sm text-zinc-500 mb-6 font-sans text-center max-w-sm">Trigger the AI CFO to calculate runway, pricing tiers, and burn rate based on your market research.</p>
                    <button
                        onClick={onRunCFO}
                        className="px-8 py-4 bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500 hover:text-black text-emerald-500 font-black uppercase tracking-[0.2em] text-[11px] rounded-xl transition-all hover:scale-105 shadow-lg shadow-emerald-500/10"
                    >
                        Initialize Financial Analysis
                    </button>
                </div>
            </div>
        );
    }

    let m = financialModel || {} as any;
    if (typeof m === 'string') { try { m = JSON.parse(m); } catch(e) {} }
    if (m && !m.pricing_tiers && m.FinancialModelResult) m = m.FinancialModelResult;
    
    // Chart dimensions
    const width = 800;
    const height = 180;
    const padding = 40;

    // Safety check for projections
    const projections = m["12_month_projection"] || m.twelve_month_projection || [];
    const xStep = (width - padding * 2) / Math.max(1, projections.length - 1);
    
    // Helper to safely parse strings like "$5,000" or "5000 USD" into raw numbers
    const parseNum = (val: any) => {
        if (typeof val === 'number') return val;
        if (typeof val === 'string') {
            const parsed = Number(val.replace(/[^0-9.-]+/g, ""));
            return isNaN(parsed) ? 0 : parsed;
        }
        return 0;
    };

    const maxVal = Math.max(
        ...projections.map((d: any) => Math.max(parseNum(d.projected_revenue), parseNum(d.projected_expenses)) * 1.2),
        1000 // avoid 0 div
    );

    // Death Valley params (defaulting safely if not explicit)
    const dvEntry = m.death_valley_analysis?.month_entry || 3;
    const dvExit = m.death_valley_analysis?.month_exit || 9;

    const scaleY = (val: number) => height - padding - (val / maxVal) * (height - padding * 2);

    const revLine = projections.map((d: any, i: number) => `${i === 0 ? 'M' : 'L'} ${padding + i * xStep} ${scaleY(parseNum(d.projected_revenue))}`).join(" ");
    const expLine = projections.map((d: any, i: number) => `${i === 0 ? 'M' : 'L'} ${padding + i * xStep} ${scaleY(parseNum(d.projected_expenses))}`).join(" ");

    // Diagnóstico temporal solicitado:
    console.log('BURN MAP DATA:', JSON.stringify(financialModel, null, 2));
    console.log('CLEANED PROJECTIONS:', projections.map((d: any) => ({ rev: parseNum(d.projected_revenue), exp: parseNum(d.projected_expenses) })));

    return (
        <div className="flex flex-col gap-6 w-full p-6 container mx-auto auto-rows-min font-sans bg-black">

            {/* 1. THE BURN MAP (Line Chart) */}
            <div className="animate-fade-in-up" style={{ animationDelay: '0ms' }}>
            <Card className="bg-zinc-950 border-zinc-800 rounded-2xl overflow-hidden shadow-none min-h-[350px] flex flex-col">
                <CardHeader className="border-b border-zinc-800/50 pb-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="size-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300">
                                <LineChart className="w-5 h-5" />
                            </div>
                            <div>
                                <CardTitle className="text-lg font-black uppercase text-white tracking-tight">The Burn Map</CardTitle>
                                <p className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase mt-1">12-Month Cumulative Cash Model</p>
                            </div>
                        </div>
                        {isCFOing && !hasData && (
                            <div className="flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase text-emerald-500/80">
                                <Activity className="size-3 animate-pulse" /> Modeling Operations
                            </div>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="p-6 relative flex-1 flex flex-col justify-center">
                    {isCFOing && !hasData ? (
                        <div className="w-full h-full flex flex-col gap-6 animate-pulse justify-center">
                             <div className="w-full h-40 bg-zinc-900/60 rounded-xl" />
                             <div className="w-1/2 h-4 bg-zinc-900/60 rounded-full mx-auto" />
                        </div>
                    ) : (
                        <div className="w-full overflow-x-auto">
                            <svg width={width} height={height} className="overflow-visible mx-auto font-mono text-[10px] fill-zinc-600">
                                {/* Death Valley highlight zone */}
                                <rect
                                    x={padding + (dvEntry - 1) * xStep}
                                    y={padding}
                                    width={Math.max(0, (dvExit - dvEntry) * xStep)}
                                    height={height - padding * 2}
                                    className="fill-red-950/30"
                                />

                                {dvEntry < projections.length && (
                                    <text x={padding + (dvEntry - 1) * xStep + 10} y={padding + 20} className="fill-red-500/50 font-bold tracking-widest text-[8px] uppercase">
                                        DEATH VALLEY
                                    </text>
                                )}

                                {/* Base grid */}
                                <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#27272a" strokeWidth="1" />
                                <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#27272a" strokeWidth="1" />

                                {/* Lines */}
                                <path d={expLine} fill="none" stroke="#ef4444" strokeWidth="2" strokeDasharray="4 4" />
                                <path d={revLine} fill="none" stroke="#10b981" strokeWidth="2" />

                                {/* Data Points */}
                                {projections.map((d: any, i: number) => (
                                    <g key={i}>
                                        <circle cx={padding + i * xStep} cy={scaleY(d.projected_revenue || 0)} r="3" fill="#10b981" />
                                        <text x={padding + i * xStep} y={height - padding + 15} textAnchor="middle">M{i + 1}</text>
                                    </g>
                                ))}
                            </svg>
                        </div>
                    )}
                </CardContent>
            </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 w-full animate-fade-in-up" style={{ animationDelay: '80ms' }}>

                {/* 2. PRICING TIERS */}
                <Card className="md:col-span-8 bg-zinc-950 border-zinc-800 rounded-2xl shadow-none min-h-[350px] flex flex-col">
                    <CardHeader className="border-b border-zinc-800/50 pb-4">
                        <div className="flex items-center gap-3">
                            <div className="size-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300">
                                <DollarSign className="w-5 h-5" />
                            </div>
                            <div>
                                <CardTitle className="text-lg font-black uppercase text-white tracking-tight">Pricing Architecture</CardTitle>
                                <p className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase mt-1">Tier structuring & Margin</p>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6 flex-1">
                        {isCFOing && !hasData ? (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse h-full">
                                {[1,2,3].map(i => (
                                    <div key={i} className="bg-zinc-900/40 border border-zinc-800/50 rounded-xl p-5 h-48" />
                                ))}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {m.pricing_tiers?.map((t: any, idx: number) => (
                                    <div key={idx} className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 flex flex-col hover:border-zinc-700 transition-colors">
                                        <div className="flex items-center justify-between mb-2">
                                            <h4 className="font-bold text-white text-sm uppercase">{t.tier_name}</h4>
                                            <span className="text-[9px] px-2 py-1 bg-zinc-800 text-zinc-400 rounded-md uppercase font-bold tracking-widest">
                                                TRGT: {t.revenue_mix_target}%
                                            </span>
                                        </div>
                                        <div className="text-3xl font-mono font-black text-emerald-400 mb-6">
                                            ${t.monthly_price}
                                            <span className="text-sm text-zinc-600">/mo</span>
                                        </div>
                                        <div className="space-y-3 flex-1">
                                            {t.key_features?.map((f: any, i: number) => (
                                                <div key={i} className="flex gap-2">
                                                    <Target className="size-3 text-zinc-500 mt-0.5 shrink-0" />
                                                    <span className="text-xs text-zinc-400 font-mono line-clamp-2 leading-relaxed">{f}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* 3. SCENARIO TOGGLE */}
                <Card className="md:col-span-4 bg-zinc-950 border-zinc-800 rounded-2xl shadow-none min-h-[350px] flex flex-col">
                    <CardHeader className="border-b border-zinc-800/50 pb-4">
                        <div className="flex flex-col gap-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="size-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300">
                                        <Activity className="w-5 h-5" />
                                    </div>
                                    <CardTitle className="text-lg font-black uppercase text-white tracking-tight">Runway Scenarios</CardTitle>
                                </div>
                            </div>
                            <div className="flex mt-2 bg-zinc-900 rounded-lg p-1">
                                <button
                                    className={`flex-1 py-2 rounded-md text-[10px] font-bold tracking-widest uppercase transition-all ${scenario === 'Base Case' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                                    onClick={() => setScenario("Base Case")}
                                >
                                    Base Case
                                </button>
                                <button
                                    className={`flex-1 py-2 rounded-md text-[10px] font-bold tracking-widest uppercase transition-all ${scenario === 'Slow Growth Case' ? 'bg-amber-950 text-amber-500' : 'text-zinc-500 hover:text-zinc-300'}`}
                                    onClick={() => setScenario("Slow Growth Case")}
                                >
                                    Slow Growth
                                </button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6 flex-1 flex flex-col items-center justify-center">
                        {isCFOing && !hasData ? (
                            <div className="flex flex-col items-center gap-4 animate-pulse w-full">
                                <div className="w-1/2 h-16 bg-zinc-900/60 rounded-xl" />
                                <div className="w-3/4 h-6 bg-zinc-900/60 rounded-full" />
                            </div>
                        ) : (
                            <>
                                <div className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mb-2">Estimated Runway Remaining</div>
                                <div className={`text-6xl font-mono font-black tracking-tighter mb-4 ${scenario === "Base Case" ? "text-emerald-500" : "text-amber-500"}`}>
                                    {scenario === "Base Case" ? m.scenario_base_case_months_runway : m.scenario_slow_growth_months_runway}
                                    <span className="text-xl text-zinc-600 block text-center mt-1">MONTHS</span>
                                </div>
                                <p className="text-[10px] text-zinc-500 text-center font-mono leading-relaxed px-4 border-l-2 border-zinc-800 py-1">
                                    {scenario === "Base Case" ? "Based on targeted user acquisition assumptions." : "Stress-tested assuming 50% slower traction."}
                                </p>
                            </>
                        )}
                    </CardContent>
                </Card>

            </div>

            {/* 4. ASSUMPTIONS & MOATS */}
            <div className="animate-fade-in-up" style={{ animationDelay: '160ms' }}>
            <Card className="bg-zinc-950 border-zinc-800 rounded-2xl shadow-none">
                <CardHeader className="border-b border-zinc-800/50 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300">
                            <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                            <CardTitle className="text-lg font-black uppercase text-white tracking-tight">Core Financial Thesis</CardTitle>
                            <p className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase mt-1">Assumptions & Strategy</p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {isCFOing && !hasData ? (
                        <div className="p-12 flex justify-center w-full">
                            <div className="w-1/2 h-16 bg-zinc-900/60 rounded-xl animate-pulse" />
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-zinc-800/50">
                                <div className="p-6">
                                    <h4 className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-4">Unit Economics Assumptions</h4>
                                    <div className="space-y-4">
                                        {m.unit_economics_ledger && Object.entries(m.unit_economics_ledger).map(([k, v], i) => (
                                            <div key={i} className="flex items-center justify-between group">
                                                <div className="flex flex-col">
                                                    <span className="font-mono text-zinc-300 text-xs font-bold uppercase">{k.replace(/_/g, ' ')}</span>
                                                    {/* Hover tooltip for assumption context */}
                                                    <span className="text-[9px] text-zinc-600 mt-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-pre-wrap">
                                                        {m.detailed_break_even ? "Based on " + m.detailed_break_even.slice(0, 60) + "..." : "Algorithmic assumption applied"}
                                                    </span>
                                                </div>
                                                <span className="font-mono text-emerald-400 font-bold text-sm tracking-tight">{v as React.ReactNode}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="p-6">
                                    <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-4">Survival Levers (Runway Extension)</h4>
                                    <div className="space-y-3">
                                        {m.survival_levers?.map((lever: any, i: number) => (
                                            <div key={i} className="bg-emerald-950/10 border border-emerald-500/20 p-3 flex gap-3 rounded-lg">
                                                <ShieldCheck className="size-4 text-emerald-500 shrink-0 mt-0.5" />
                                                <span className="text-xs font-mono leading-relaxed text-emerald-200/70">{lever}</span>
                                            </div>
                                        ))}
                                        {(!m.survival_levers || m.survival_levers.length === 0) && (
                                            <div className="bg-[#030303] border border-zinc-800/50 p-3 flex gap-3 rounded-lg opacity-40">
                                                <span className="text-xs font-mono text-zinc-500 italic uppercase tracking-widest">No levers identified.</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="p-6 bg-[#030303] border-t border-zinc-800/50">
                                <h4 className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-2">CFO Verdict</h4>
                                <p className="text-xs font-sans leading-relaxed text-zinc-400 border-l-2 border-zinc-800 pl-4">
                                    {m.cfo_summary}
                                </p>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>
            </div>

            {/* Assumptions & Open Questions */}
            {(m.weak_points?.length > 0 || m.open_questions?.length > 0) && (
                <div className="mt-8 border-t border-amber-900/30 pt-6">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="text-amber-500 font-bold uppercase tracking-widest text-xs">⚠ Assumptions & Open Questions</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {m.weak_points?.length > 0 && (
                            <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4">
                                <h4 className="text-[10px] text-amber-400 font-bold uppercase mb-2 tracking-widest">Weak Points</h4>
                                <ul className="list-disc pl-4 space-y-1">
                                    {m.weak_points.map((point: string, i: number) => (
                                        <li key={i} className="text-[11px] text-amber-300/80 leading-relaxed">{point}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        {m.open_questions?.length > 0 && (
                            <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4">
                                <h4 className="text-[10px] text-amber-400 font-bold uppercase mb-2 tracking-widest">Open Questions</h4>
                                <ul className="list-disc pl-4 space-y-1">
                                    {m.open_questions.map((question: string, i: number) => (
                                        <li key={i} className="text-[11px] text-amber-300/80 leading-relaxed">{question}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {hasData && (
                <AgentActionBar
                    primaryLabel="Validate & Proceed to VC Simulator"
                    onPrimary={() => onProceed?.('CFO', 'VC Simulator')}
                    secondaryActions={[
                        { 
                            label: '↺ Re-analyze', 
                            onClick: () => onReAnalyze?.('CFO'),
                            variant: 'default'
                        }
                    ]}
                    hint="Proceeding validates this phase and runs the VC Simulator"
                />
            )}

            {/* Strategic Pivot Confirmation Modal */}
            {!isIdeaLocked && showPivotModal && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 font-sans">
                    <div
                        className="absolute inset-0 bg-black/80 backdrop-blur-xl animate-in fade-in duration-500"
                        onClick={() => setShowPivotModal(false)}
                    />
                    <div className="bg-[#030303] border border-white/5 rounded-3xl max-w-md w-full relative z-10 animate-in zoom-in-95 duration-300 p-1">
                        <div className="bg-[#030303] border border-white/5 rounded-[22px] p-8 text-center">
                            <div className="flex justify-center mb-8">
                                <div className="size-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
                                    <RefreshCw className="size-8" />
                                </div>
                            </div>
                            <h3 className="text-2xl font-display font-black text-white mb-2 uppercase tracking-tight">Strategic Pivot</h3>
                            <p className="text-[10px] text-amber-500 font-data font-black uppercase tracking-[0.3em] mb-6">Security Override: State Reset</p>

                            <p className="text-white/50 text-xs leading-relaxed mb-10 font-sans px-4">
                                This protocol will <span className="text-white font-bold">reset the core idea lock</span>. Previous phases will be re-opened for modification while preserving research integrity.
                            </p>

                            <div className="flex gap-4">
                                <button
                                    onClick={() => setShowPivotModal(false)}
                                    className="flex-1 h-12 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-white text-[10px] font-black rounded-xl transition-all uppercase tracking-[0.2em] font-data"
                                >
                                    Abort
                                </button>
                                <button
                                    onClick={() => {
                                        setShowPivotModal(false);
                                        onStrategicPivot?.();
                                    }}
                                    className="flex-1 h-12 bg-amber-600 hover:bg-amber-500 border border-amber-400/50 text-white text-[10px] font-black rounded-xl transition-all active:scale-[0.98] uppercase tracking-[0.2em] font-data"
                                >
                                    Confirm
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
