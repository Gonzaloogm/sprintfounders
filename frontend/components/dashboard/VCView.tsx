import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ExpandableText } from "@/components/ui/ExpandableText";
import { AlertTriangle, ShieldCheck, Lock, Unlock, Gavel, RefreshCw, Lightbulb, X } from "lucide-react";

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
    marketResearch?: any;
    isIdeaLocked?: boolean;
    onRunVC: () => void;
    onRunVCPivot?: () => void;
    onStop: () => void;
    onLockIdea: () => void;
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
    onLockIdea
}: VCViewProps) {
    const [showModal, setShowModal] = useState(false);
    const hasMarketResearch = !!(marketResearch?.icp || (marketResearch && Object.keys(marketResearch).length > 0));
    const progress = hasMarketResearch ? 100 : 0;

    if (!hasMarketResearch) {
        return (
            <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <Card className="bg-surface-dark border-border-dark text-white shadow-xl overflow-hidden relative group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <CardHeader className="pb-4">
                        <div className="flex items-center gap-3">
                            <div className={`size-10 rounded-xl ${progress === 100 ? 'bg-red-500/20 text-red-500' : 'bg-slate-800 text-slate-500'} flex items-center justify-center`}>
                                <Lock className="size-5" />
                            </div>
                            <div>
                                <CardTitle className="text-xl">Market Research Required</CardTitle>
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
                            The VC Simulator needs initial market sizing and competitive analysis to function. Please complete the Market Research phase first.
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
                                    <div className={`size-5 rounded-full flex items-center justify-center ${hasMarketResearch ? 'bg-green-500/20 text-green-500' : 'bg-slate-800 text-slate-600'}`}>
                                        <span className="material-symbols-outlined text-[14px]">{hasMarketResearch ? 'check' : 'circle'}</span>
                                    </div>
                                    <span className={`text-sm ${hasMarketResearch ? 'text-slate-200' : 'text-slate-500'}`}>Step 1: Market Research Data</span>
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
        <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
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
                        <ExpandableText text={vcAnalysis?.the_bear_case || "No bear case provided."} clamp={4} className="font-medium" />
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
                        <ExpandableText text={vcAnalysis?.the_bull_case || "No bull case provided."} clamp={4} className="font-medium" />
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

            {/* Regeneration & Lock Idea Section */}
            <div className="flex flex-col items-center justify-center pt-8 border-t border-border-dark mt-12 gap-6 relative">
                
                {/* Lock Idea Implementation */}
                {isIdeaLocked ? (
                    <div className="w-full max-w-sm px-8 py-4 bg-primary/10 border border-primary/30 text-primary font-bold rounded-xl flex items-center gap-3 justify-center shadow-lg shadow-primary/5">
                        <ShieldCheck className="size-5" />
                        IDEA LOCKED - VERSION CONTROL ACTIVE
                    </div>
                ) : (
                    <button
                        onClick={() => {
                            const marketSizeText = marketResearch?.market_size_estimation?.full_details || marketResearch?.market_size_estimation || "";
                            // Parse market size - looking for numbers and M/B/T
                            const marketSizeMatches = marketSizeText.match(/\$?(\d+(?:\.\d+)?)\s*(?:Million|M|Billon|B|billion|Trillion|T)/i);
                            const marketSizeNum = marketSizeMatches ? parseFloat(marketSizeMatches[1]) : 0;
                            const unit = marketSizeMatches?.[0]?.toLowerCase() || "";
                            
                            let finalMarketSizeMillions = 0;
                            if (unit.includes("t")) finalMarketSizeMillions = marketSizeNum * 1000000;
                            else if (unit.includes("b")) finalMarketSizeMillions = marketSizeNum * 1000;
                            else finalMarketSizeMillions = marketSizeNum;
                            
                            const scoreViable = (vcAnalysis?.vc_score || 0) >= 70;
                            const marketViable = finalMarketSizeMillions >= 100; // At least $100M
                            
                            if (!scoreViable || !marketViable) {
                                setShowModal(true);
                            } else {
                                onLockIdea();
                            }
                        }}
                        className="px-8 py-4 bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold rounded-xl shadow-lg transition-all active:scale-[0.98] flex items-center gap-3 w-full max-w-sm justify-center group"
                    >
                        <Lock className="size-5" />
                        LOCK IDEA & PROCEED TO ARCHITECTURE
                    </button>
                )}

                {/* Feasibility Warning Modal */}
                {showModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                        <div className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="size-12 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
                                        <AlertTriangle className="size-6" />
                                    </div>
                                    <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-white transition-colors">
                                        <X className="size-5" />
                                    </button>
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">Strategic Warning</h3>
                                <p className="text-slate-400 text-sm leading-relaxed mb-6">
                                    Current market validation ({"<"}$100M) or VC sentiment ({"<"}70%) is below optimal thresholds. Proceeding will freeze these specs for Architecture. Continue anyway?
                                </p>
                                <div className="flex gap-3">
                                    <button 
                                        onClick={() => setShowModal(false)}
                                        className="flex-1 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold rounded-xl transition-colors"
                                    >
                                        Back to Refine
                                    </button>
                                    <button 
                                        onClick={() => {
                                            setShowModal(false);
                                            onLockIdea();
                                        }}
                                        className="flex-1 px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white text-sm font-bold rounded-xl transition-colors"
                                    >
                                        Continue Anyway
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <div className="flex gap-4 w-full max-w-sm">
                    {onRunVCPivot && (
                        isWorkspaceBusy ? (
                            <button
                                onClick={onStop}
                                className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-lg shadow-red-500/20 transition-all active:scale-[0.98] flex items-center gap-2 justify-center"
                            >
                                <RefreshCw className="size-4 animate-spin" />
                                Stop Pivot
                            </button>
                        ) : (
                            <button
                                onClick={onRunVCPivot}
                                className="flex-1 px-4 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/10 transition-all active:scale-[0.98] flex items-center gap-2 justify-center"
                            >
                                <Lightbulb className="size-4" />
                                Pivot Idea
                            </button>
                        )
                    )}

                    {isWorkspaceBusy ? (
                        <button
                            onClick={onStop}
                            className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-lg shadow-red-500/20 transition-all active:scale-[0.98] flex items-center gap-2 justify-center"
                        >
                            <RefreshCw className="size-4 animate-spin" />
                            Stop
                        </button>
                    ) : (
                        <button
                            onClick={onRunVC}
                            className="flex-1 px-4 py-3 bg-surface-dark border border-red-500/30 hover:bg-red-500/10 text-red-400 font-bold rounded-xl transition-all active:scale-[0.98] flex items-center gap-2 justify-center"
                        >
                            <Gavel className="size-4" />
                            Roast Again
                        </button>
                    )}
                </div>

                <p className="text-xs text-slate-500 text-center max-w-sm">
                    {isIdeaLocked 
                        ? "Idea is locked. Specifications are now frozen for Architecture and Development layers."
                        : "Locking the idea will freeze specifications and unlock Architect, UI/UX, and Builder phases."
                    }
                </p>
            </div>
        </div>
    );
}
