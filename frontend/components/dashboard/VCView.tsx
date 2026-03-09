import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface VCAnalysis {
    vc_score: number;
    the_bull_case: string;
    the_bear_case: string;
    critical_questions: string[];
}

interface VCViewProps {
    vcAnalysis?: VCAnalysis;
    isVCing: boolean;
    isWorkspaceBusy: boolean;
    financialModel?: any;
    onRunVC: () => void;
    onRunVCPivot?: () => void;
    onStop: () => void;
}

export default function VCView({ vcAnalysis, isVCing, isWorkspaceBusy, financialModel, onRunVC, onRunVCPivot, onStop }: VCViewProps) {
    const hasFinancials = !!(financialModel?.target_mrr || (financialModel && Object.keys(financialModel).length > 0));
    const progress = hasFinancials ? 100 : 0;

    if (!hasFinancials) {
        return (
            <div className="w-full max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <Card className="bg-surface-dark border-border-dark text-white shadow-xl overflow-hidden relative group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <CardHeader className="pb-4">
                        <div className="flex items-center gap-3">
                            <div className={`size-10 rounded-xl ${progress === 100 ? 'bg-red-500/20 text-red-500' : 'bg-slate-800 text-slate-500'} flex items-center justify-center`}>
                                <span className="material-symbols-outlined text-[20px]">lock</span>
                            </div>
                            <div>
                                <CardTitle className="text-xl">Financial Model Required</CardTitle>
                                <p className="text-xs text-slate-500 font-mono mt-0.5">Simulation Locked</p>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="py-12 flex flex-col items-center">
                        <div className="size-16 rounded-full bg-slate-800/50 flex items-center justify-center text-slate-500 mb-6 border border-border-dark">
                            <span className="material-symbols-outlined text-[32px]">monitoring</span>
                        </div>
                        <h4 className="text-lg font-bold text-white mb-2">Investment Prerequisites</h4>
                        <p className="text-sm text-slate-400 max-w-md mx-auto mb-10 text-center">
                            The VC Simulator needs your pricing and cost estimates to stress-test the business. Please run the Virtual CFO first before pitching.
                        </p>

                        <div className="w-full max-w-sm space-y-6">
                            {/* Progress bar */}
                            <div className="space-y-2">
                                <div className="flex justify-between items-end mb-1">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Readiness Score</span>
                                    <span className="text-xs font-mono font-bold text-red-500">{progress}%</span>
                                </div>
                                <div className="w-full h-2 bg-background-dark/50 rounded-full overflow-hidden border border-white/5">
                                    <div
                                        className="h-full bg-red-500 transition-all duration-1000 ease-out"
                                        style={{ width: `${progress}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* Checklist */}
                            <div className="space-y-3 bg-black/20 p-4 rounded-xl border border-white/5">
                                <div className="flex items-center gap-3">
                                    <div className={`size-5 rounded-full flex items-center justify-center ${hasFinancials ? 'bg-green-500/20 text-green-500' : 'bg-slate-800 text-slate-600'}`}>
                                        <span className="material-symbols-outlined text-[14px]">{hasFinancials ? 'check' : 'circle'}</span>
                                    </div>
                                    <span className={`text-sm ${hasFinancials ? 'text-slate-200' : 'text-slate-500'}`}>Step 1: Virtual CFO Projections</span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (!vcAnalysis) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-6 w-full relative z-20">
                <div className="flex flex-col items-center max-w-lg text-center animate-in fade-in zoom-in-95 duration-500">
                    <div className="size-16 rounded-2xl bg-surface-dark border border-red-500/20 flex items-center justify-center mb-4 shadow-xl shadow-red-500/10">
                        <span className="material-symbols-outlined text-[32px] text-red-400 animate-pulse">local_fire_department</span>
                    </div>
                    <h3 className="text-white text-lg font-bold mb-2">Awaiting the VC Roast</h3>
                    <p className="text-slate-400 text-sm max-w-sm text-center mb-6">
                        The Devil's Advocate VC is ready to ruthlessly tear down your startup idea and find fatal flaws in the market and financials.
                    </p>
                    {isWorkspaceBusy ? (
                        <button
                            onClick={onStop}
                            className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-lg shadow-red-500/20 transition-all active:scale-[0.98] flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined animate-spin text-[18px]">sync</span>
                            Stop Execution
                        </button>
                    ) : (
                        <button
                            onClick={onRunVC}
                            className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-lg shadow-red-500/20 transition-all active:scale-[0.98] flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined text-[18px]">gavel</span>
                            Run VC Roast
                        </button>
                    )}
                    <p className="text-xs text-slate-500 mt-4 italic">
                        Warning: This analysis will be brutal. Do not take it personally.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto pb-10">
            <div className="flex justify-center mb-6">
                <span className="text-xs font-mono text-red-400 bg-red-500/10 px-3 py-1 rounded-full border border-red-500/20 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">warning</span>
                    Silicon Valley Stress Test Complete
                </span>
            </div>

            <div className="grid grid-cols-1 gap-6">

                {/* VC Score */}
                <Card className="bg-surface-dark border-border-dark text-white shadow-xl">
                    <CardContent className="p-8 flex flex-col items-center justify-center text-center">
                        <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Funding Probability</h4>
                        <div className={`text-6xl font-black font-mono ${vcAnalysis?.vc_score >= 70 ? 'text-green-500' : vcAnalysis?.vc_score >= 40 ? 'text-amber-500' : 'text-red-500'}`}>
                            {vcAnalysis?.vc_score || 0}<span className="text-3xl text-slate-500">%</span>
                        </div>
                    </CardContent>
                </Card>

                {/* The Bear Case (Ruthless) */}
                <Card className="bg-surface-dark border-red-500/30 text-white shadow-xl shadow-red-500/5 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
                    <CardHeader>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="size-8 rounded bg-red-500/20 flex items-center justify-center text-red-500">
                                <span className="material-symbols-outlined text-[20px]">thumb_down</span>
                            </div>
                            <CardTitle className="text-xl text-red-400">The Bear Case</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-slate-300 leading-relaxed font-medium">
                            {vcAnalysis?.the_bear_case || "No bear case provided."}
                        </p>
                    </CardContent>
                </Card>

                {/* The Bull Case */}
                <Card className="bg-surface-dark border-green-500/30 text-white shadow-xl shadow-green-500/5 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-green-500"></div>
                    <CardHeader>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="size-8 rounded bg-green-500/20 flex items-center justify-center text-green-500">
                                <span className="material-symbols-outlined text-[20px]">trending_up</span>
                            </div>
                            <CardTitle className="text-xl text-green-400">The Bull Case</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-slate-300 leading-relaxed font-medium">
                            {vcAnalysis?.the_bull_case || "No bull case provided."}
                        </p>
                    </CardContent>
                </Card>

                {/* Critical Questions */}
                <Card className="bg-surface-dark border-orange-500/30 text-white shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-orange-500"></div>
                    <CardHeader>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="size-8 rounded bg-orange-500/20 flex items-center justify-center text-orange-500">
                                <span className="material-symbols-outlined text-[20px]">help_center</span>
                            </div>
                            <CardTitle className="text-xl text-orange-400">Critical Board Questions</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-4">
                            {(vcAnalysis?.critical_questions || []).map((q, idx) => (
                                <li key={idx} className="flex gap-3 bg-background-dark/50 p-4 rounded-lg border border-border-dark">
                                    <span className="text-orange-500 font-bold font-mono shrink-0 mt-0.5">Q{idx + 1}.</span>
                                    <span className="text-slate-300 text-sm font-medium leading-relaxed">{q}</span>
                                </li>
                            ))}
                            {(!vcAnalysis?.critical_questions || vcAnalysis.critical_questions.length === 0) && (
                                <li className="text-slate-500 text-sm italic">No critical questions generated.</li>
                            )}
                        </ul>
                    </CardContent>
                </Card>

            </div>

            {/* Regeneration Button */}
            <div className="flex flex-col items-center justify-center pt-8 border-t border-border-dark mt-12 gap-4">
                {onRunVCPivot && (
                    isWorkspaceBusy ? (
                        <button
                            onClick={onStop}
                            className="px-8 py-4 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-lg shadow-red-500/20 transition-all active:scale-[0.98] flex items-center gap-3 w-full max-w-sm justify-center"
                        >
                            <span className="material-symbols-outlined animate-spin text-[20px]">sync</span>
                            Stop Pivot
                        </button>
                    ) : (
                        <button
                            onClick={onRunVCPivot}
                            className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-[0.98] flex items-center gap-3 w-full max-w-sm justify-center"
                        >
                            <span className="material-symbols-outlined text-[20px]">lightbulb</span>
                            Pivot Idea to Address VC Feedback
                        </button>
                    )
                )}

                {isWorkspaceBusy ? (
                    <button
                        onClick={onStop}
                        className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-lg shadow-red-500/20 transition-all active:scale-[0.98] flex items-center gap-2 mt-2"
                    >
                        <span className="material-symbols-outlined animate-spin text-[18px]">sync</span>
                        Stop Execution
                    </button>
                ) : (
                    <button
                        onClick={onRunVC}
                        className="px-6 py-3 bg-surface-dark border border-red-500/30 hover:bg-red-500/10 text-red-400 font-bold rounded-xl transition-all active:scale-[0.98] flex items-center gap-2 mt-2"
                    >
                        <span className="material-symbols-outlined text-[18px]">gavel</span>
                        Run VC Roast Again
                    </button>
                )}
                <p className="text-xs text-slate-500 text-center max-w-sm">
                    Click to run the VC Simulator again and generate a fresh brutal analysis.
                </p>
            </div>
        </div>
    );
}
