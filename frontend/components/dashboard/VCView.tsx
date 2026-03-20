import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ExpandableText } from "@/components/ui/ExpandableText";
import { AlertTriangle, ShieldCheck, Lock, Unlock, Gavel, RefreshCw, Lightbulb, X, TrendingUp, ChevronRight, Info, CheckCircle } from "lucide-react";
import SmartAnalysisModal from "@/components/ui/SmartAnalysisModal";
import { cn } from "@/lib/utils";

interface VCAnalysis {
    vc_score: number;
    the_bull_case: string;
    the_bear_case: string;
    critical_questions: string[];
    exit_strategy_scenarios?: string;
    syndication_potential?: string;
    due_diligence_risks?: string;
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
    onStrategicPivot?: () => void;
    hasProceeded?: boolean;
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
    onStrategicPivot,
    hasProceeded
}: VCViewProps) {
    const [showWarningModal, setShowWarningModal] = useState(false);
    const [showPivotModal, setShowPivotModal] = useState(false);
    const [analysisModal, setAnalysisModal] = useState<{ isOpen: boolean; title: string; content: string; icon: React.ReactNode }>({
        isOpen: false,
        title: "",
        content: "",
        icon: null
    });

    const hasMarketResearch = !!(marketResearch?.icp || (marketResearch && Object.keys(marketResearch).length > 0));
    const progress = hasMarketResearch ? 100 : 0;

    if (!hasMarketResearch) {
        return (
            <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <Card className="bg-surface-dark/40 border border-white/5 backdrop-blur-md text-white shadow-2xl overflow-hidden relative group">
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
                    <div className="size-16 rounded-2xl bg-surface-dark/40 border border-red-500/30 backdrop-blur-md flex items-center justify-center mb-4 shadow-2xl shadow-red-500/10">
                        <span className="material-symbols-outlined text-[32px] text-red-500 animate-pulse">local_fire_department</span>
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
                            className="px-8 py-4 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-xl shadow-lg shadow-red-500/20 transition-all active:scale-[0.98] flex items-center gap-3 group relative overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-white/10 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out z-0"></div>
                            <span className="material-symbols-outlined text-[20px] relative z-10">gavel</span>
                            <span className="relative z-10">Run VC Roast</span>
                        </button>
                    )}
                    <p className="text-xs text-slate-500 mt-4 italic">
                        Warning: This analysis will be brutal. Do not take it personally.
                    </p>
                </div>
            </div>
        );
    }

    const handleLockAttempt = () => {
        const marketSizeText = marketResearch?.market_size_estimation?.full_details || marketResearch?.market_size_estimation || "";
        // Parse market size - looking for numbers and M/B/T
        const marketSizeMatches = marketSizeText.match(/\$?(\d+(?:\.\d+)?)\s*(?:Million|M|Billon|B|billion|Trillion|T)/i);
        const scoreViable = (vcAnalysis?.vc_score || 0) >= 40; // Reduced threshold for roast
        const marketViable = (marketResearch?.viability_score || 0) >= 30;

        if (!scoreViable || !marketViable) {
            setShowWarningModal(true);
        } else {
            console.log("[VC ROAST] Idea validated. Locking & Proceeding to Architect.");
            onLockIdea();
        }
    };

    return (
        <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
            <SmartAnalysisModal 
                isOpen={analysisModal.isOpen}
                onClose={() => setAnalysisModal(prev => ({ ...prev, isOpen: false }))}
                title={analysisModal.title}
                content={analysisModal.content}
                icon={analysisModal.icon}
                technicalData={vcAnalysis}
                showActions={!isIdeaLocked}
                primaryActionLabel="LOCK & PROCEED"
                onLockIdea={handleLockAttempt}
                onStrategicPivot={() => {
                    setAnalysisModal(prev => ({ ...prev, isOpen: false }));
                    setShowPivotModal(true);
                }}
                isIdeaLocked={isIdeaLocked}
                isVC={true}
            />

            {/* Strategic Pivot Confirmation Modal */}
            {showPivotModal && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                    <div 
                        className="absolute inset-0 bg-black/60 backdrop-blur-md animate-in fade-in duration-300"
                        onClick={() => setShowPivotModal(false)}
                    />
                    <div className="bg-[#0a0a0a] border border-amber-500/30 rounded-2xl shadow-3xl max-w-md w-full relative z-10 animate-in zoom-in-95 duration-200 p-8">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="size-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                                <RefreshCw className="size-6" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white">Strategic Pivot</h3>
                                <p className="text-xs text-amber-500 font-mono uppercase tracking-widest">Warning: State Reset</p>
                            </div>
                        </div>
                        <p className="text-slate-300 text-sm leading-relaxed mb-8">
                            Are you sure you want to pivot? This will <span className="text-white font-bold">reset the core idea lock</span> and allow previous phases to be modified while keeping your research history.
                        </p>
                        <div className="flex gap-4">
                            <button 
                                onClick={() => setShowPivotModal(false)}
                                className="flex-1 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold rounded-xl transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={() => {
                                    setShowPivotModal(false);
                                    onStrategicPivot?.();
                                }}
                                className="flex-1 px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-amber-600/20 active:scale-[0.98]"
                            >
                                Confirm Pivot
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex justify-center mb-6">
                {isIdeaLocked ? (
                    <span className="text-xs font-mono text-green-400 bg-green-500/10 px-4 py-1.5 rounded-full border border-green-500/20 flex items-center gap-2">
                        <CheckCircle className="size-3.5" />
                        Investment Thesis Validated • Idea Locked
                    </span>
                ) : hasProceeded ? (
                    <span className="text-xs font-mono text-green-400 bg-green-500/10 px-4 py-1.5 rounded-full border border-green-500/20 flex items-center gap-2">
                        <CheckCircle className="size-3.5" />
                        VC Roast Validated • Idea Locked & Proceeded
                    </span>
                ) : (
                    <span className="text-xs font-mono text-green-400 bg-green-500/10 px-4 py-1.5 rounded-full border border-green-500/20 flex items-center gap-2">
                        <CheckCircle className="size-3.5" />
                        Silicon Valley Stress Test Complete
                    </span>
                )}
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
                        <div className="space-y-4">
                            <p className="text-sm text-slate-300 leading-relaxed font-medium italic line-clamp-3">
                                {vcAnalysis?.the_bear_case || "No bear case provided."}
                            </p>
                            <button 
                                onClick={() => setAnalysisModal({
                                    isOpen: true,
                                    title: "The Bear Case (Ruthless Roast)",
                                    content: vcAnalysis?.the_bear_case || "",
                                    icon: <Gavel className="size-5" />
                                })}
                                className="text-xs font-black text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors uppercase tracking-widest"
                            >
                                Read Full Roast
                                <ChevronRight className="size-3" />
                            </button>
                        </div>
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
                        <div className="space-y-4">
                            <p className="text-sm text-slate-300 leading-relaxed font-medium line-clamp-3">
                                {vcAnalysis?.the_bull_case || "No bull case provided."}
                            </p>
                            <button 
                                onClick={() => setAnalysisModal({
                                    isOpen: true,
                                    title: "The Bull Case (Investment Thesis)",
                                    content: vcAnalysis?.the_bull_case || "",
                                    icon: <TrendingUp className="size-5" />
                                })}
                                className="text-xs font-black text-green-400 hover:text-green-300 flex items-center gap-1 transition-colors uppercase tracking-widest"
                            >
                                Read Full Thesis
                                <ChevronRight className="size-3" />
                            </button>
                        </div>
                    </CardContent>
                </Card>

                {/* Exit Strategy */}
                {vcAnalysis?.exit_strategy_scenarios && (
                    <Card className="bg-surface-dark border-purple-500/30 text-white shadow-xl shadow-purple-500/5 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-purple-500"></div>
                        <CardHeader>
                            <div className="flex items-center gap-2 mb-2">
                                <div className="size-8 rounded bg-purple-500/20 flex items-center justify-center text-purple-500">
                                    <span className="material-symbols-outlined text-[20px]">door_open</span>
                                </div>
                                <CardTitle className="text-xl text-purple-400">Exit Strategy</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <p className="text-sm text-slate-300 leading-relaxed font-medium line-clamp-3">
                                    {vcAnalysis?.exit_strategy_scenarios}
                                </p>
                                <button 
                                    onClick={() => setAnalysisModal({
                                        isOpen: true,
                                        title: "Exit Strategy Scenarios",
                                        content: vcAnalysis?.exit_strategy_scenarios || "",
                                        icon: <span className="material-symbols-outlined shrink-0 text-xl">door_open</span>
                                    })}
                                    className="text-xs font-black text-purple-400 hover:text-purple-300 flex items-center gap-1 transition-colors uppercase tracking-widest"
                                >
                                    Read Exit Analysis
                                    <ChevronRight className="size-3" />
                                </button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Syndication Potential */}
                {vcAnalysis?.syndication_potential && (
                    <Card className="bg-surface-dark border-cyan-500/30 text-white shadow-xl shadow-cyan-500/5 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500"></div>
                        <CardHeader>
                            <div className="flex items-center gap-2 mb-2">
                                <div className="size-8 rounded bg-cyan-500/20 flex items-center justify-center text-cyan-500">
                                    <span className="material-symbols-outlined text-[20px]">handshake</span>
                                </div>
                                <CardTitle className="text-xl text-cyan-400">Syndication Potential</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <p className="text-sm text-slate-300 leading-relaxed font-medium line-clamp-3">
                                    {vcAnalysis?.syndication_potential}
                                </p>
                                <button 
                                    onClick={() => setAnalysisModal({
                                        isOpen: true,
                                        title: "Syndication Potential",
                                        content: vcAnalysis?.syndication_potential || "",
                                        icon: <span className="material-symbols-outlined shrink-0 text-xl">handshake</span>
                                    })}
                                    className="text-xs font-black text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors uppercase tracking-widest"
                                >
                                    Read Syndicate Info
                                    <ChevronRight className="size-3" />
                                </button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Due Diligence Risks */}
                {vcAnalysis?.due_diligence_risks && (
                    <Card className="bg-surface-dark border-pink-500/30 text-white shadow-xl shadow-pink-500/5 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-pink-500"></div>
                        <CardHeader>
                            <div className="flex items-center gap-2 mb-2">
                                <div className="size-8 rounded bg-pink-500/20 flex items-center justify-center text-pink-500">
                                    <span className="material-symbols-outlined text-[20px]">policy</span>
                                </div>
                                <CardTitle className="text-xl text-pink-400">Due Diligence Risks</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <p className="text-sm text-slate-300 leading-relaxed font-medium line-clamp-3">
                                    {vcAnalysis?.due_diligence_risks}
                                </p>
                                <button 
                                    onClick={() => setAnalysisModal({
                                        isOpen: true,
                                        title: "Due Diligence Risks",
                                        content: vcAnalysis?.due_diligence_risks || "",
                                        icon: <span className="material-symbols-outlined shrink-0 text-xl">policy</span>
                                    })}
                                    className="text-xs font-black text-pink-400 hover:text-pink-300 flex items-center gap-1 transition-colors uppercase tracking-widest"
                                >
                                    Read Audit Report
                                    <ChevronRight className="size-3" />
                                </button>
                            </div>
                        </CardContent>
                    </Card>
                )}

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
                            {(vcAnalysis?.critical_questions?.length > 0 ? vcAnalysis.critical_questions : ["What is the primary technical risk?", "How scalable is the current unit economics?", "What is the defensible moat?"]).map((q, idx) => (
                                <li key={idx} className="flex gap-3 bg-background-dark/50 p-4 rounded-lg border border-border-dark">
                                    <span className="text-orange-500 font-bold font-mono shrink-0 mt-0.5">Q{idx + 1}.</span>
                                    <span className="text-slate-300 text-sm font-medium leading-relaxed">{q}</span>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>

            </div>

            {/* Regeneration & Lock Idea Section */}
            <div className="flex flex-col items-center justify-center pt-8 border-t border-border-dark mt-12 gap-6 relative">
                
            {/* 3-State Rendering: Locked → Proceeded → Default */}
                {isIdeaLocked ? (
                    /* STATE 1: Idea is locked — show pill + permanent badge. No action buttons. */
                    <div className="w-full max-w-lg mx-auto space-y-4">
                        <div className="flex justify-center">
                            <span className="text-xs font-mono text-green-400 bg-green-500/10 px-4 py-1.5 rounded-full border border-green-500/20 flex items-center gap-2">
                                <CheckCircle className="size-3.5" />
                                Investment Thesis Validated • Idea Locked
                            </span>
                        </div>
                        <div className="w-full flex items-center gap-3 px-8 py-4 bg-green-500/10 border border-green-500/30 text-green-500 font-bold rounded-xl justify-center shadow-none">
                            <ShieldCheck className="size-5" />
                            IDEA LOCKED - VERSION CONTROL ACTIVE
                        </div>
                    </div>
                ) : hasProceeded ? (
                    /* STATE 2: Proceeded but not fully synced yet — show pill, no buttons */
                    <div className="w-full max-w-lg mx-auto">
                        <div className="flex justify-center">
                            <span className="text-xs font-mono text-green-400 bg-green-500/10 px-4 py-1.5 rounded-full border border-green-500/20 flex items-center gap-2">
                                <CheckCircle className="size-3.5" />
                                VC Roast Validated • Idea Locked & Proceeded
                            </span>
                        </div>
                    </div>
                ) : (
                    /* STATE 3: Default — show action buttons */
                    <>
                        <div className="flex flex-row gap-4 w-full max-w-lg items-center justify-center">
                            <button
                                onClick={handleLockAttempt}
                                disabled={(vcAnalysis?.vc_score || 0) < 40}
                                className={cn(
                                    "flex-1 w-full px-8 py-4 font-bold rounded-xl transition-all flex items-center gap-3 justify-center group border-none shadow-none",
                                    (vcAnalysis?.vc_score || 0) < 40 
                                        ? "bg-surface-dark/60 text-slate-600 cursor-not-allowed border border-white/5" 
                                        : "bg-primary-brand hover:bg-indigo-500 text-white font-extrabold shadow-lg shadow-primary-brand/30 active:scale-[0.98]"
                                )}
                                title={(vcAnalysis?.vc_score || 0) < 40 ? "Score too low. Please click Strategic Pivot." : ""}
                            >
                                <Lock className="size-5" />
                                LOCK & PROCEED
                            </button>
                            <button
                                onClick={() => setShowPivotModal(true)}
                                className="flex-1 w-full px-8 py-4 bg-amber-600/20 hover:bg-amber-600/40 text-amber-500 font-extrabold rounded-xl border border-amber-500/30 transition-all backdrop-blur-md active:scale-[0.98] flex items-center gap-2 justify-center group shadow-none"
                            >
                                <RefreshCw className="size-5 transition-transform group-hover:rotate-180 duration-500" />
                                STRATEGIC PIVOT
                            </button>
                        </div>
                        <button
                            onClick={() => onRunVC()}
                            className="text-xs text-slate-500 hover:text-slate-300 transition-colors flex items-center gap-1 group"
                        >
                            <RefreshCw className="size-3 group-hover:rotate-180 transition-transform duration-500" />
                            Regenerate analysis only
                        </button>
                    </>
                )}

                {/* Feasibility Warning Modal — Only in DOM pre-lock */}
                {!isIdeaLocked && showWarningModal && (
                    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
                        <div 
                            className="absolute inset-0 bg-black/60 backdrop-blur-md animate-in fade-in duration-300"
                            onClick={() => setShowWarningModal(false)}
                        />
                        <div className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-2xl shadow-2xl max-w-md w-full relative z-10 animate-in zoom-in-95 duration-200">
                            <div className="p-8">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="size-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                                        <AlertTriangle className="size-6" />
                                    </div>
                                    <button onClick={() => setShowWarningModal(false)} className="text-slate-500 hover:text-white transition-colors">
                                        <X className="size-5" />
                                    </button>
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">VC Analysis Warning</h3>
                                <p className="text-slate-300 text-sm leading-relaxed mb-8">
                                    Warning: Ruthless feedback or low VC score detected. Consider a Strategic Pivot to refine the idea before proceeding to the Product Architect.
                                </p>
                                <div className="flex gap-4">
                                    <button 
                                        onClick={() => {
                                            setShowWarningModal(false);
                                            setShowPivotModal(true);
                                        }}
                                        className="flex-1 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold rounded-xl transition-colors"
                                    >
                                        Pivot Now
                                    </button>
                                    <button 
                                        onClick={() => {
                                            setShowWarningModal(false);
                                            console.log("[VC ROAST] Risk accepted. Locking & Proceeding.");
                                            onLockIdea();
                                        }}
                                        className="flex-1 px-4 py-3 bg-amber-600 hover:bg-amber-700 border border-amber-500 hover:border-white/20 text-white text-sm font-semibold rounded-xl transition-all shadow-md active:scale-[0.98]"
                                    >
                                        I'll Take the Risk
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
