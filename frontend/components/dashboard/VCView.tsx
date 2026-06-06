import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AlertTriangle, ShieldCheck, DoorOpen, Target, CheckCircle, RefreshCw, X, ShieldAlert, Crosshair, HelpCircle } from "lucide-react";
import EmptyAgentState from "./EmptyAgentState";
import { cn } from "@/lib/utils";
import { VCAnalysis, MarketResearch } from "@/types/workspace";



interface VCViewProps {
    vcAnalysis?: VCAnalysis;
    isVCing: boolean;
    isWorkspaceBusy: boolean;
    marketResearch?: MarketResearch;
    isIdeaLocked?: boolean;
    onRunVC: () => void;
    onRunVCPivot?: () => void;
    onStop: () => void;
    onLockIdea: () => void;
    onGlobalPivot?: () => void;
    hasProceeded?: boolean;
    onSelectAgent?: (name: string) => void;
}

export default function VCView({ 
    vcAnalysis, 
    isVCing, 
    isWorkspaceBusy, 
    marketResearch, 
    isIdeaLocked,
    onRunVC, 
    onRunVCPivot, 
    onStop,
    onLockIdea,
    onGlobalPivot,
    hasProceeded,
    onSelectAgent
}: VCViewProps) {
    const [showPivotModal, setShowPivotModal] = useState(false);

    const hasMarketResearch = !!(marketResearch?.icp || (marketResearch && Object.keys(marketResearch).length > 0));

    if (!hasMarketResearch) {
        return (
            <div className="w-full animate-in fade-in duration-700">
                <EmptyAgentState 
                    icon={ShieldAlert}
                    title="Venture Protocol Blocked"
                    description="The VC Simulator requires a validated market research dataset before evaluation can begin."
                    actionLabel="Return to Research"
                    onAction={() => onSelectAgent?.("Market Research")} 
                    isBusy={false}
                    colorClassName="text-rose-500"
                />
            </div>
        );
    }

    if (!vcAnalysis) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-20 space-y-6 bg-zinc-950 rounded-3xl border border-zinc-800 m-6">
                {isVCing || isWorkspaceBusy ? (
                    <>
                        <div className="relative">
                            <div className="size-16 rounded-full border border-rose-500/30 bg-rose-500/10 flex items-center justify-center animate-pulse">
                                <Target className="size-6 text-rose-500" />
                            </div>
                            <div className="absolute inset-0 rounded-full border border-rose-500 animate-ping opacity-20" />
                        </div>
                        <div className="flex flex-col items-center gap-2">
                            <h3 className="text-xl font-bold tracking-tight text-white">Roasting Startup...</h3>
                            <p className="text-sm text-slate-400 font-data">Evaluating market fit and investment potential...</p>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="size-16 rounded-full border border-zinc-800 bg-zinc-900 flex items-center justify-center">
                            <Target className="size-6 text-zinc-500" />
                        </div>
                        <div className="flex flex-col items-center gap-2">
                            <h3 className="text-xl font-bold tracking-tight text-white">VC Simulator Ready</h3>
                            <p className="text-sm text-zinc-500 mb-6 font-sans text-center max-w-sm">Execute the VC Roast to evaluate market fit, investment potential, and identify critical due diligence risks.</p>
                            <button
                                onClick={onRunVC}
                                className="px-8 py-4 bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500 hover:text-white text-rose-500 font-black uppercase tracking-[0.2em] text-[11px] rounded-xl transition-all hover:scale-105 shadow-lg shadow-rose-500/10"
                            >
                                Run VC Simulation
                            </button>
                        </div>
                    </>
                )}
            </div>
        );
    }

    let m = vcAnalysis as any;
    if (typeof m === 'string') { try { m = JSON.parse(m); } catch(e) {} }
    if (m && m.vc_score === undefined && m.VCAnalysisResult) m = m.VCAnalysisResult;
    if (m && m.vc_score === undefined && m.vc_analysis) m = m.vc_analysis;
    
    // Safety Fallback for nested elements during schema transition
    const displayScoreBreakdown = m.score_breakdown || {};
    const displayQuestions = m.critical_questions || [];
    const displayExits = m.exit_scenarios || [];

    return (
        <div className="flex flex-col gap-6 w-full p-6 container mx-auto auto-rows-min font-sans bg-black">
            
            {/* SECTION 1: SCORE & BREAKDOWN */}
            <Card className="bg-zinc-950 border-zinc-800 rounded-2xl overflow-hidden shadow-none">
                <CardHeader className="border-b border-zinc-800/50 pb-4 flex flex-row items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300">
                            <Target className="w-5 h-5" />
                        </div>
                        <div>
                            <CardTitle className="text-lg font-black uppercase text-white tracking-tight">Venture Score</CardTitle>
                            <p className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase mt-1">Funding Probability Index</p>
                        </div>
                    </div>
                    {/* Badge Logic */}
                    {m.vc_score > 75 && (
                        <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-[10px] font-black tracking-widest uppercase rounded">
                            FUNDABLE THESIS
                        </div>
                    )}
                    {m.vc_score < 40 && (
                        <div className="px-3 py-1 bg-rose-500/10 border border-rose-500/30 text-rose-500 text-[10px] font-black tracking-widest uppercase rounded">
                            HIGH EXECUTION RISK
                        </div>
                    )}
                </CardHeader>
                <CardContent className="p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-center">
                        <div className="flex flex-col items-center justify-center border-r border-zinc-800/50 pr-6">
                            <div className="text-[10px] font-bold tracking-widest uppercase text-zinc-500 mb-2">Aggregate Score</div>
                            <div className="text-7xl font-mono font-black tracking-tighter text-white">
                                {m.vc_score}
                            </div>
                            <div className="text-[10px] font-mono tracking-widest text-zinc-600 mt-1">OUT OF 100</div>
                        </div>
                        <div className="lg:col-span-3 grid grid-cols-2 md:grid-cols-4 gap-4">
                            {Object.entries(displayScoreBreakdown).map(([key, val], idx) => (
                                <div key={idx} className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl flex flex-col items-center justify-center">
                                    <span className="text-[9px] font-bold uppercase text-zinc-500 tracking-widest text-center h-8 flex items-center">{key}</span>
                                    <span className="text-2xl font-mono font-black text-zinc-300 mt-2">{val}</span>
                                    <span className="text-[8px] font-mono uppercase text-zinc-600 mt-1">/ 25</span>
                                </div>
                            ))}
                            {Object.keys(displayScoreBreakdown).length === 0 && (
                                <div className="col-span-4 text-center text-zinc-600 text-xs font-mono py-4">Score breakdown legacy mode active.</div>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* SECTION 2.5: DUE DILIGENCE RISKS */}
            <Card className="bg-zinc-950 border-zinc-800 rounded-2xl overflow-hidden shadow-none">
                <CardHeader className="border-b border-zinc-800/50 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300">
                            <ShieldAlert className="w-5 h-5" />
                        </div>
                        <div>
                            <CardTitle className="text-lg font-black uppercase text-white tracking-tight">Due Diligence Risks</CardTitle>
                            <p className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase mt-1">Audit Vectors & Vulnerabilities</p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="grid grid-cols-1 divide-y divide-zinc-800/50">
                        {m.due_diligence_risks?.map((risk, i) => (
                            <div key={i} className="p-6 grid grid-cols-1 md:grid-cols-4 gap-6 items-start hover:bg-zinc-900/30 transition-colors">
                                <div className="space-y-1 md:col-span-1">
                                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Category</h4>
                                    <p className="text-xs font-bold text-white uppercase">{risk.risk_category}</p>
                                </div>
                                <div className="space-y-1 md:col-span-2">
                                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Description</h4>
                                    <p className="text-xs text-zinc-400 leading-relaxed">{risk.risk_description}</p>
                                </div>
                                <div className="space-y-2 md:col-span-1 bg-[#030303] border border-zinc-800 p-3 rounded-lg">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-[9px] font-bold text-rose-500 uppercase tracking-widest">Deal Breaker</span>
                                        <span className="text-xs font-mono font-bold text-rose-400">{risk.deal_breaker_potential}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Probability</span>
                                        <span className="text-xs font-mono font-bold text-zinc-400">{risk.probability}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                {/* BULL CASE */}
                <Card className="bg-zinc-950 border-zinc-800 rounded-2xl shadow-none">
                    <CardHeader className="border-b border-zinc-800/50 pb-4">
                        <div className="flex items-center gap-3">
                            <div className="size-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                <Crosshair className="w-4 h-4" />
                            </div>
                            <CardTitle className="text-sm font-black uppercase text-emerald-500 tracking-tight">The Bull Case (100x)</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6">
                        <p className="text-xs text-zinc-300 leading-relaxed font-sans">{m.the_bull_case}</p>
                    </CardContent>
                </Card>

                {/* SECTION 3: BEAR CASE WARNING */}
                <Card className="bg-red-950/20 border-red-900/40 rounded-2xl shadow-none relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                        <AlertTriangle className="size-32" />
                    </div>
                    <CardHeader className="border-b border-red-900/30 pb-4 relative z-10">
                        <div className="flex items-center gap-3">
                            <div className="size-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500">
                                <AlertTriangle className="w-4 h-4" />
                            </div>
                            <CardTitle className="text-sm font-black uppercase text-red-500 tracking-tight">The Bear Case (Fatal Flaw)</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6 relative z-10">
                        <p className="text-xs text-red-400/90 leading-relaxed font-sans font-bold">{m.the_bear_case}</p>
                    </CardContent>
                </Card>
            </div>

            {/* SECTION 4: EXIT & RETURNS */}
            <Card className="bg-zinc-950 border-zinc-800 rounded-2xl overflow-hidden shadow-none">
                <CardHeader className="border-b border-zinc-800/50 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300">
                            <DoorOpen className="w-5 h-5" />
                        </div>
                        <div>
                            <CardTitle className="text-lg font-black uppercase text-white tracking-tight">Exit Strategy & Returns</CardTitle>
                            <p className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase mt-1">Acquirer Profiles & ARR Triggers</p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="grid grid-cols-1 divide-y divide-zinc-800/50">
                        {displayExits.length > 0 ? displayExits.map((exit, idx) => (
                            <div key={idx} className="p-6 grid grid-cols-1 md:grid-cols-4 gap-6 items-start hover:bg-zinc-900/30 transition-colors">
                                <div className="space-y-1 md:col-span-1">
                                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Exit Type</h4>
                                    <p className="text-xs font-bold text-white uppercase">{exit.exit_type}</p>
                                </div>
                                <div className="space-y-1 md:col-span-1">
                                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Acquirer</h4>
                                    <p className="text-xs text-zinc-400 line-clamp-2">{exit.acquirer_profile}</p>
                                </div>
                                <div className="space-y-1 md:col-span-1">
                                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-cyan-500/70">Trigger Conditions</h4>
                                    <p className="text-[11px] font-mono text-cyan-400/90">{exit.trigger_conditions}</p>
                                </div>
                                <div className="space-y-3 md:col-span-1 bg-[#030303] border border-zinc-800 p-3 rounded-lg max-w-full break-words">
                                    <div>
                                        <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">
                                            VALUATION MULTIPLE
                                        </p>
                                        <p className="text-white text-sm font-mono">
                                            {exit?.valuation_multiple ? (typeof exit.valuation_multiple === 'string' ? exit.valuation_multiple : JSON.stringify(exit.valuation_multiple)) : 'N/A'}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1">
                                            VC RETURN MATH
                                        </p>
                                        <p className="text-xs text-emerald-400 font-mono leading-relaxed">
                                            {exit?.vc_return_math ? (typeof exit.vc_return_math === 'string' ? exit.vc_return_math : JSON.stringify(exit.vc_return_math)) : 'N/A'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="p-6">
                                <div className="text-center text-xs font-mono text-zinc-600 py-4">No structured exit data available for this thesis.</div>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
            
            {/* Action Bar */}
            <div className="flex justify-end pt-4 gap-4">
                {!isIdeaLocked ? (
                    <>
                        <button 
                            onClick={() => setShowPivotModal(true)}
                            className="px-6 py-3 bg-red-950/20 text-red-500 font-black uppercase tracking-widest text-[11px] rounded-xl hover:bg-red-900/30 border border-red-900/30 transition-colors active:scale-[0.98]"
                        >
                            STRATEGIC PIVOT
                        </button>
                    </>
                ) : (
                    <div className="flex items-center gap-4 bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
                        <CheckCircle className="size-5 text-emerald-500" />
                        <div className="flex flex-col">
                            <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Platform Locked</span>
                            <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mt-0.5">Proceed to Product Design</span>
                        </div>
                    </div>
                )}
            </div>

            {vcAnalysis && (
                <div className="mt-8 pt-6 border-t border-white/5 flex justify-end">
                  <button
                    onClick={() => onSelectAgent?.("Architect")}
                    className="flex items-center gap-3 px-8 py-3 bg-primary-brand text-white text-xs font-black uppercase tracking-widest rounded-xl hover:opacity-90 transition-opacity"
                  >
                    PROCEED TO ARCHITECT
                    <span>→</span>
                  </button>
                </div>
            )}

            {/* Pivot Confirmation Modal */}
            {!isIdeaLocked && showPivotModal && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 font-sans">
                    <div 
                        className="absolute inset-0 bg-black/80 backdrop-blur-xl animate-in fade-in duration-500"
                        onClick={() => setShowPivotModal(false)}
                    />
                     <div className="bg-[#030303] border border-white/5 rounded-3xl max-w-md w-full relative z-10 animate-in zoom-in-95 duration-300 p-1">
                        <div className="bg-[#030303] border border-white/5 rounded-[22px] p-8 text-center">
                            <div className="flex justify-center mb-8">
                                <div className="size-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500">
                                    <RefreshCw className="size-8" />
                                </div>
                            </div>
                            <h3 className="text-2xl font-display font-black text-white mb-2 uppercase tracking-tight">Strategic Pivot</h3>
                            <p className="text-[10px] text-red-500 font-data font-black uppercase tracking-[0.3em] mb-6">Security Override: State Reset</p>
                            
                            <p className="text-white/50 text-xs leading-relaxed mb-10 font-sans px-4">
                                This protocol will reset the core idea scope based on VC pushback. Previous phases will be re-opened for modification.
                            </p>
                            
                            <div className="flex gap-4">
                                <button 
                                    onClick={() => setShowPivotModal(false)}
                                    className="flex-1 h-12 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-white text-[10px] font-black rounded-xl transition-all uppercase tracking-[0.2em] font-data"
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={() => {
                                        setShowPivotModal(false);
                                        onGlobalPivot?.();
                                    }}
                                    className="flex-1 h-12 bg-red-600 hover:bg-red-500 border border-red-400/50 text-white text-[10px] font-black rounded-xl transition-all active:scale-[0.98] uppercase tracking-[0.2em] font-data"
                                >
                                    Confirm Pivot
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
