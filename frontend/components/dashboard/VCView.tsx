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
                <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl overflow-hidden relative group border-rose-500/[0.05]">
                    <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-rose-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <CardHeader className="pb-6">
                        <div className="flex items-center gap-4">
                            <div className={cn(
                                "size-10 rounded-xl flex items-center justify-center transition-all duration-500 border",
                                progress === 100 ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]' : 'bg-white/[0.02] text-white/20 border-white/5'
                            )}>
                                <Lock className="size-5" />
                            </div>
                            <div>
                                <CardTitle className="text-xl font-display uppercase tracking-tight">Market Research Required</CardTitle>
                                <p className="text-[10px] text-white/20 font-data font-black uppercase tracking-[0.2em] mt-1">Simulation Locked • Data Incomplete</p>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="py-16 flex flex-col items-center">
                        <div className="size-16 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-center text-white/20 mb-8 shadow-2xl group-hover:border-rose-500/20 transition-all">
                            <span className="material-symbols-outlined text-[32px] group-hover:scale-110 transition-transform">monitoring</span>
                        </div>
                        <h4 className="text-lg font-display font-black text-white mb-3 uppercase tracking-tight">Investment Prerequisites</h4>
                        <p className="text-[11px] text-white/40 max-w-sm mx-auto mb-12 text-center uppercase tracking-widest font-data leading-relaxed">
                            The VC Simulator needs initial market sizing and competitive analysis to function. Please complete the Market Research phase first.
                        </p>

                        <div className="w-full max-w-sm space-y-8">
                            {/* Progress bar */}
                            <div className="space-y-3">
                                <div className="flex justify-between items-end mb-1 px-1">
                                    <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.3em] font-data">Readiness Score</span>
                                    <span className="text-xs font-data font-black text-rose-500 tracking-tighter">{progress}%</span>
                                </div>
                                <div className="w-full h-1 my-1.5 bg-white/[0.03] rounded-full overflow-hidden border border-white/5 shadow-inner">
                                    <div
                                        className="h-full bg-rose-500 transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(244,63,94,0.5)]"
                                        style={{ width: `${progress}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* Checklist */}
                            <div className="bg-white/[0.01] p-5 rounded-2xl border border-white/5">
                                <div className="flex items-center gap-4">
                                    <div className={cn(
                                        "size-5 rounded-full flex items-center justify-center border transition-all",
                                        hasMarketResearch ? 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30' : 'bg-white/[0.02] text-white/10 border-white/5'
                                    )}>
                                        <span className="material-symbols-outlined text-[14px]">{hasMarketResearch ? 'check' : 'circle'}</span>
                                    </div>
                                    <span className={cn(
                                        "text-[10px] uppercase font-data font-black tracking-widest",
                                        hasMarketResearch ? 'text-white/80' : 'text-white/20'
                                    )}>Market Research Protocol</span>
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
                    <div className="size-16 rounded-2xl bg-white/[0.02] border border-rose-500/30 backdrop-blur-md flex items-center justify-center mb-6 shadow-2xl shadow-rose-500/10 group hover:border-rose-500/60 transition-all duration-500">
                        <span className="material-symbols-outlined text-[32px] text-rose-500 animate-pulse group-hover:scale-110 transition-all">local_fire_department</span>
                    </div>
                    <h3 className="text-white text-xl font-display uppercase tracking-tight mb-3">Awaiting the VC Roast</h3>
                    <p className="text-white/40 text-[11px] max-w-sm text-center mb-10 uppercase tracking-widest font-data leading-relaxed">
                        The Devil's Advocate VC is ready to ruthlessly tear down your startup idea and find fatal flaws in the market and financials.
                    </p>
                    {isWorkspaceBusy ? (
                        <button
                            onClick={onStop}
                            className="h-12 px-8 bg-white/5 border border-rose-500/30 text-rose-500 font-extrabold rounded-xl hover:bg-rose-500 hover:text-white transition-all active:scale-[0.98] flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] font-data group"
                        >
                            <span className="material-symbols-outlined animate-spin text-[18px]">sync</span>
                            Halt Execution
                        </button>
                    ) : (
                        <button
                            onClick={onRunVC}
                            className="h-14 px-10 bg-rose-600/10 border border-rose-600 hover:bg-rose-600 text-rose-600 hover:text-white font-black rounded-xl shadow-xl hover:shadow-rose-600/30 transition-all active:scale-[0.98] flex items-center gap-4 group relative overflow-hidden text-[10px] uppercase tracking-[0.2em] font-data"
                        >
                            <span className="material-symbols-outlined text-xl transition-transform group-hover:rotate-12">gavel</span>
                            Run VC Roast
                        </button>
                    )}
                    <p className="text-[9px] text-white/20 mt-8 font-data uppercase tracking-[0.2em] max-w-xs leading-loose">
                        Warning: This analysis will be brutal. Emotional resilience Recommended.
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

            {/* Strategic Pivot Confirmation Modal — Only in DOM pre-lock */}
            {!isIdeaLocked && showPivotModal && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 text-center">
                    <div 
                        className="absolute inset-0 bg-black/80 backdrop-blur-xl animate-in fade-in duration-500"
                        onClick={() => setShowPivotModal(false)}
                    />
                    <div className="bg-[#030303] border border-amber-500/20 rounded-3xl shadow-[0_0_50px_rgba(168,85,247,0.1)] max-w-md w-full relative z-10 animate-in zoom-in-95 duration-300 p-1">
                        <div className="bg-gradient-to-b from-amber-500/[0.05] to-transparent rounded-[22px] p-10">
                            <div className="flex justify-center mb-8">
                                <div className="size-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shadow-[0_0_25px_rgba(245,158,11,0.2)]">
                                    <RefreshCw className="size-8 animate-spin-slow" />
                                </div>
                            </div>
                            <h3 className="text-2xl font-display font-black text-white mb-2 uppercase tracking-tight">Strategic Pivot</h3>
                            <p className="text-[10px] text-amber-500 font-data font-black uppercase tracking-[0.3em] mb-8">Security Override: State Reset</p>
                            
                            <p className="text-white/40 text-xs leading-relaxed mb-12 font-sans px-4 uppercase tracking-widest leading-loose">
                                This protocol will <span className="text-white font-bold">reset the thesis lock</span>. Previous phases will be re-opened for modification while preserving audit integrity.
                            </p>
                            
                            <div className="flex flex-col gap-3">
                                <button 
                                    onClick={() => {
                                        setShowPivotModal(false);
                                        onStrategicPivot?.();
                                    }}
                                    className="w-full h-14 bg-amber-600 hover:bg-amber-500 border border-amber-400/50 text-white text-[10px] font-black rounded-xl transition-all shadow-[0_0_20px_rgba(217,119,6,0.3)] active:scale-[0.98] uppercase tracking-[0.2em] font-data"
                                >
                                    Confirm Reset
                                </button>
                                <button 
                                    onClick={() => setShowPivotModal(false)}
                                    className="w-full h-12 bg-white/5 border border-white/10 hover:bg-white/10 text-white text-[10px] font-black rounded-xl transition-all uppercase tracking-[0.2em] font-data"
                                >
                                    Cancel Protocol
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex justify-center mb-8">
                {isIdeaLocked ? (
                    <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-6 py-2.5 rounded-full border border-emerald-500/20 flex items-center gap-3 uppercase tracking-[0.2em] font-data">
                        <CheckCircle className="size-4" />
                        Investment Thesis Validated • Idea Locked
                    </span>
                ) : hasProceeded ? (
                    <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-6 py-2.5 rounded-full border border-emerald-500/20 flex items-center gap-3 uppercase tracking-[0.2em] font-data">
                        <CheckCircle className="size-4" />
                        Roast Verified • Version Control Active
                    </span>
                ) : (
                    <span className="text-[10px] font-black text-white/40 bg-white/5 px-6 py-2.5 rounded-full border border-white/10 flex items-center gap-3 uppercase tracking-[0.2em] font-data">
                        <CheckCircle className="size-4 text-rose-500" />
                        Silicon Valley Stress Test Complete
                    </span>
                )}
            </div>

            <div className="grid grid-cols-1 gap-6">

                {/* VC Score */}
                <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl bg-white/[0.01] hover:border-emerald-500/20 transition-all duration-700">
                    <CardContent className="p-10 flex flex-col items-center justify-center text-center">
                        <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] font-data mb-4">Funding Probability</h4>
                        <div className={cn(
                            "text-7xl font-black font-display tracking-tighter transition-all duration-700",
                            vcAnalysis?.vc_score >= 70 ? 'text-emerald-500 drop-shadow-[0_0_20px_rgba(16,185,129,0.3)]' : vcAnalysis?.vc_score >= 40 ? 'text-amber-500 drop-shadow-[0_0_20px_rgba(245,158,11,0.3)]' : 'text-rose-500 drop-shadow-[0_0_20px_rgba(244,63,94,0.3)]'
                        )}>
                            {vcAnalysis?.vc_score || 0}<span className="text-3xl text-white/20 ml-1">%</span>
                        </div>
                    </CardContent>
                </Card>

                {/* The Bear Case (Ruthless) */}
                <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl border-rose-500/10 hover:border-rose-500/30 transition-all duration-500 group relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 blur-[80px] -mr-16 -mt-16 group-hover:bg-rose-500/10 transition-all" />
                    <CardHeader>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="size-8 rounded bg-rose-500/10 flex items-center justify-center text-rose-500 border border-rose-500/20">
                                <span className="material-symbols-outlined text-[20px]">thumb_down</span>
                            </div>
                            <CardTitle className="text-lg font-display uppercase tracking-tight text-rose-400">The Bear Case</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-6">
                            <p className="text-sm text-white/60 leading-relaxed font-sans italic border-l border-rose-500/30 pl-4 py-1 line-clamp-3">
                                {vcAnalysis?.the_bear_case || "No bear case provided."}
                            </p>
                            <button 
                                onClick={() => setAnalysisModal({
                                    isOpen: true,
                                    title: "The Bear Case (Ruthless Roast)",
                                    content: vcAnalysis?.the_bear_case || "",
                                    icon: <Gavel className="size-5" />
                                })}
                                className="text-[10px] font-black text-rose-400 hover:text-rose-300 flex items-center gap-2 transition-colors uppercase tracking-[0.2em] font-data"
                            >
                                Read Full Roast
                                <ChevronRight className="size-3" />
                            </button>
                        </div>
                    </CardContent>
                </Card>

                {/* The Bull Case */}
                <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl border-emerald-500/10 hover:border-emerald-500/30 transition-all duration-500 group relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-[80px] -mr-16 -mt-16 group-hover:bg-emerald-500/10 transition-all" />
                    <CardHeader>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="size-8 rounded bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20">
                                <span className="material-symbols-outlined text-[20px]">trending_up</span>
                            </div>
                            <CardTitle className="text-lg font-display uppercase tracking-tight text-emerald-400">The Bull Case</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-6">
                            <p className="text-sm text-white/60 leading-relaxed font-sans border-l border-emerald-500/30 pl-4 py-1 line-clamp-3">
                                {vcAnalysis?.the_bull_case || "No bull case provided."}
                            </p>
                            <button 
                                onClick={() => setAnalysisModal({
                                    isOpen: true,
                                    title: "The Bull Case (Investment Thesis)",
                                    content: vcAnalysis?.the_bull_case || "",
                                    icon: <TrendingUp className="size-5" />
                                })}
                                className="text-[10px] font-black text-emerald-400 hover:text-emerald-300 flex items-center gap-2 transition-colors uppercase tracking-[0.2em] font-data"
                            >
                                Read Full Thesis
                                <ChevronRight className="size-3" />
                            </button>
                        </div>
                    </CardContent>
                </Card>
                {/* Exit Strategy */}
                {vcAnalysis?.exit_strategy_scenarios && (
                    <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl border-purple-500/10 hover:border-purple-500/30 transition-all duration-500 group relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 blur-[80px] -mr-16 -mt-16 group-hover:bg-purple-500/10 transition-all" />
                        <CardHeader>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="size-8 rounded bg-purple-500/10 flex items-center justify-center text-purple-500 border border-purple-500/20">
                                    <span className="material-symbols-outlined text-[20px]">door_open</span>
                                </div>
                                <CardTitle className="text-lg font-display uppercase tracking-tight text-purple-400">Exit Strategy</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <p className="text-sm text-white/50 leading-relaxed font-sans border-l border-purple-500/30 pl-4 py-1 line-clamp-3">
                                    {vcAnalysis?.exit_strategy_scenarios}
                                </p>
                                <button 
                                    onClick={() => setAnalysisModal({
                                        isOpen: true,
                                        title: "Exit Strategy Scenarios",
                                        content: vcAnalysis?.exit_strategy_scenarios || "",
                                        icon: <span className="material-symbols-outlined shrink-0 text-xl">door_open</span>
                                    })}
                                    className="text-[10px] font-black text-purple-400 hover:text-purple-300 flex items-center gap-2 transition-colors uppercase tracking-[0.2em] font-data"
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
                    <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl border-cyan-500/10 hover:border-cyan-500/30 transition-all duration-500 group relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 blur-[80px] -mr-16 -mt-16 group-hover:bg-cyan-500/10 transition-all" />
                        <CardHeader>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="size-8 rounded bg-cyan-500/10 flex items-center justify-center text-cyan-500 border border-cyan-500/20">
                                    <span className="material-symbols-outlined text-[20px]">handshake</span>
                                </div>
                                <CardTitle className="text-lg font-display uppercase tracking-tight text-cyan-400">Syndication Potential</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <p className="text-sm text-white/50 leading-relaxed font-sans border-l border-cyan-500/30 pl-4 py-1 line-clamp-3">
                                    {vcAnalysis?.syndication_potential}
                                </p>
                                <button 
                                    onClick={() => setAnalysisModal({
                                        isOpen: true,
                                        title: "Syndication Potential",
                                        content: vcAnalysis?.syndication_potential || "",
                                        icon: <span className="material-symbols-outlined shrink-0 text-xl">handshake</span>
                                    })}
                                    className="text-[10px] font-black text-cyan-400 hover:text-cyan-300 flex items-center gap-2 transition-colors uppercase tracking-[0.2em] font-data"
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
                    <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl border-pink-500/10 hover:border-pink-500/30 transition-all duration-500 group relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-pink-500/5 blur-[80px] -mr-16 -mt-16 group-hover:bg-pink-500/10 transition-all" />
                        <CardHeader>
                            <div className="flex items-center gap-3 mb-2">
                                <div className="size-8 rounded bg-pink-500/10 flex items-center justify-center text-pink-500 border border-pink-500/20">
                                    <span className="material-symbols-outlined text-[20px]">policy</span>
                                </div>
                                <CardTitle className="text-lg font-display uppercase tracking-tight text-pink-400">Due Diligence Risks</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <p className="text-sm text-white/50 leading-relaxed font-sans border-l border-pink-500/30 pl-4 py-1 line-clamp-3">
                                    {vcAnalysis?.due_diligence_risks}
                                </p>
                                <button 
                                    onClick={() => setAnalysisModal({
                                        isOpen: true,
                                        title: "Due Diligence Risks",
                                        content: vcAnalysis?.due_diligence_risks || "",
                                        icon: <span className="material-symbols-outlined shrink-0 text-xl">policy</span>
                                    })}
                                    className="text-[10px] font-black text-pink-400 hover:text-pink-300 flex items-center gap-2 transition-colors uppercase tracking-[0.2em] font-data"
                                >
                                    Read Audit Report
                                    <ChevronRight className="size-3" />
                                </button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Critical Questions */}
                <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl border-orange-500/10 hover:border-orange-500/30 transition-all duration-500 group relative overflow-hidden">
                    <CardHeader>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="size-8 rounded bg-orange-500/10 flex items-center justify-center text-orange-500 border border-orange-500/20">
                                <span className="material-symbols-outlined text-[20px]">help_center</span>
                            </div>
                            <CardTitle className="text-lg font-display uppercase tracking-tight text-orange-400">Board Checklist</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-4">
                            {(vcAnalysis?.critical_questions?.length > 0 ? vcAnalysis.critical_questions : ["Defensible product moat?", "Unit economic scalability?", "Market timing factor?"]).map((q, idx) => (
                                <li key={idx} className="flex gap-4 bg-white/[0.01] hover:bg-white/[0.03] p-5 rounded-2xl border border-white/5 transition-all group/item">
                                    <span className="text-orange-500 font-black font-data shrink-0 mt-0.5 text-xs">Q{(idx + 1).toString().padStart(2, '0')}</span>
                                    <span className="text-white/60 text-xs font-sans leading-relaxed group-hover/item:text-white/90 transition-colors uppercase tracking-widest">{q}</span>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>

            </div>

            {/* Regeneration & Lock Idea Section */}
            <div className="flex flex-col items-center justify-center pt-12 border-t border-white/5 mt-16 gap-10 relative">
                
                {/* 3-State Rendering: Locked → Proceeded → Default */}
                {isIdeaLocked ? (
                    /* STATE 1: Idea is locked — show pill + permanent badge. No action buttons. */
                    <div className="w-full max-w-lg mx-auto space-y-6">
                        <div className="flex justify-center">
                            <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-6 py-2.5 rounded-full border border-emerald-500/20 flex items-center gap-3 uppercase tracking-[0.2em] font-data">
                                <CheckCircle className="size-4" />
                                Investment Thesis Validated • Idea Locked
                            </span>
                        </div>
                        <div className="w-full h-14 flex items-center gap-4 px-8 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 font-black rounded-2xl justify-center shadow-[0_0_30px_rgba(16,185,129,0.1)] text-[10px] uppercase tracking-[0.3em] font-data">
                            <ShieldCheck className="size-6" />
                            PROTOCOL ACTIVE • VERSION CONTROL ENGAGED
                        </div>
                    </div>
                ) : hasProceeded ? (
                    /* STATE 2: Proceeded but not fully synced yet — show pill, no buttons */
                    <div className="w-full max-w-lg mx-auto">
                        <div className="flex justify-center">
                            <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-6 py-2.5 rounded-full border border-emerald-500/20 flex items-center gap-3 uppercase tracking-[0.2em] font-data">
                                <CheckCircle className="size-4" />
                                Roast Verified • Proceeded to Architecture
                            </span>
                        </div>
                    </div>
                ) : (
                    /* STATE 3: Default — show action buttons */
                    <>
                        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-xl items-center justify-center p-1 bg-white/[0.01] rounded-3xl border border-white/5 shadow-2xl backdrop-blur-xl">
                            <button
                                onClick={handleLockAttempt}
                                disabled={(vcAnalysis?.vc_score || 0) < 40}
                                className={cn(
                                    "flex-1 h-14 w-full px-8 font-black rounded-2xl transition-all flex items-center gap-4 justify-center text-[10px] uppercase font-data tracking-[0.2em]",
                                    (vcAnalysis?.vc_score || 0) < 40 
                                        ? "bg-white/5 text-white/20 cursor-not-allowed border border-white/5" 
                                        : "bg-rose-600 hover:bg-rose-500 text-white shadow-[0_0_25px_rgba(225,29,72,0.3)] hover:shadow-[0_0_35px_rgba(225,29,72,0.4)] active:scale-[0.98]"
                                )}
                                title={(vcAnalysis?.vc_score || 0) < 40 ? "Roast score too low. Strategic Pivot required." : ""}
                            >
                                <Lock className="size-5" />
                                Lock & Proceed
                            </button>
                            <button
                                onClick={() => setShowPivotModal(true)}
                                className="flex-1 h-14 w-full px-8 bg-white/5 hover:bg-white/10 text-white font-black rounded-2xl border border-white/10 transition-all active:scale-[0.98] flex items-center gap-4 justify-center text-[10px] uppercase font-data tracking-[0.2em] group"
                            >
                                <RefreshCw className="size-5 transition-transform group-hover:rotate-180 duration-700 text-amber-500" />
                                Strategic Pivot
                            </button>
                        </div>
                        <button
                            onClick={() => onRunVC()}
                            className="text-[9px] text-white/20 hover:text-white/40 transition-colors flex items-center gap-2 font-data uppercase tracking-[0.2em] group"
                        >
                            <RefreshCw className="size-3 group-hover:rotate-180 transition-transform duration-700" />
                            Regenerate Analysis Only
                        </button>
                    </>
                )}

                {/* VC Feasibility Warning Modal — Only in DOM pre-lock */}
                {!isIdeaLocked && showWarningModal && (
                    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
                        <div 
                            className="absolute inset-0 bg-black/80 backdrop-blur-xl animate-in fade-in duration-500"
                            onClick={() => setShowWarningModal(false)}
                        />
                        <div className="bg-[#030303] border border-white/5 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,1)] max-w-md w-full relative z-10 animate-in zoom-in-95 duration-300 p-1 text-center">
                            <div className="bg-gradient-to-b from-white/[0.05] to-transparent rounded-[22px] p-10">
                                <div className="flex justify-between items-start mb-10">
                                    <div className="size-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.1)]">
                                        <AlertTriangle className="size-7" />
                                    </div>
                                    <button onClick={() => setShowWarningModal(false)} className="text-white/20 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-full">
                                        <X className="size-5" />
                                    </button>
                                </div>
                                <h3 className="text-2xl font-display font-black text-white mb-3 uppercase tracking-tight">Institutional Risk</h3>
                                <p className="text-white/40 text-[11px] leading-relaxed mb-12 font-sans uppercase tracking-[0.15em] leading-loose px-4">
                                    Warning: Critical investment flaws or extreme risk detected. A <span className="text-rose-500 font-bold">Strategic Pivot</span> is recommended before final protocol lock.
                                </p>
                                <div className="flex flex-col gap-3">
                                    <button 
                                        onClick={() => {
                                            setShowWarningModal(false);
                                            setShowPivotModal(true);
                                        }}
                                        className="w-full h-12 bg-white/5 border border-white/10 hover:bg-white/10 text-white text-[10px] font-black rounded-xl transition-all uppercase tracking-[0.2em] font-data"
                                    >
                                        Initiate Pivot
                                    </button>
                                    <button 
                                        onClick={() => {
                                            setShowWarningModal(false);
                                            console.log("[VC ROAST] Risk accepted. Locking & Proceeding.");
                                            onLockIdea();
                                        }}
                                        className="w-full h-14 bg-rose-600 hover:bg-rose-500 border border-rose-400/50 text-white text-[10px] font-black rounded-xl transition-all shadow-[0_0_20px_rgba(225,29,72,0.2)] active:scale-[0.98] uppercase tracking-[0.2em] font-data"
                                    >
                                        Override & Proceed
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
