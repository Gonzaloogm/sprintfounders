import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ExpandableText } from "@/components/ui/ExpandableText";
import { AlertTriangle, ShieldCheck, Lock, Unlock, Gavel, RefreshCw, Lightbulb, X, TrendingUp, ChevronRight, Info, CheckCircle, Activity, Check, Circle, Flame, RotateCw, ThumbsDown, DoorOpen, Handshake, ShieldAlert, HelpCircle } from "lucide-react";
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

const defaultVCAnalysis: VCAnalysis = {
    vc_score: 0,
    the_bull_case: "Awaiting venture analysis. Run the VC Roast to evaluate market fit and investment potential.",
    the_bear_case: "Analysis pending execution.",
    critical_questions: ["Run the agent to generate due diligence questions."],
    syndication_potential: "Locked until simulation complete."
};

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
    const data = vcAnalysis || defaultVCAnalysis;
    const isDataMissing = !vcAnalysis;

    return (
        <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-16 font-sans">
            <SmartAnalysisModal 
                isOpen={analysisModal.isOpen}
                onClose={() => setAnalysisModal(prev => ({ ...prev, isOpen: false }))}
                title={analysisModal.title}
                content={analysisModal.content}
                icon={analysisModal.icon}
                technicalData={data}
                showActions={false}
                primaryActionLabel="CLOSE"
            />

            {!hasMarketResearch ? (
                <div className="flex flex-col items-center justify-center p-8 bg-rose-500/5 border border-rose-500/10 rounded-2xl animate-in fade-in duration-500 mb-6 font-sans">
                    <div className="size-12 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-4">
                        <ShieldAlert className="size-6 text-rose-500" />
                    </div>
                    <h3 className="text-white text-sm font-bold uppercase tracking-widest mb-2 font-display">Protocol Blocked</h3>
                    <p className="text-white/40 text-[10px] uppercase tracking-tighter mb-6 text-center max-w-md">The VC Simulator requires a completed Market Research protocol before evaluation can begin.</p>
                </div>
            ) : isDataMissing && (
                <div className="flex flex-col items-center justify-center p-8 bg-rose-500/5 border border-rose-500/10 rounded-2xl animate-in fade-in duration-500 mb-6 font-sans">
                    <div className="size-12 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-4">
                        <Flame className="size-6 text-rose-500" />
                    </div>
                    <h3 className="text-white text-sm font-bold uppercase tracking-widest mb-2 font-display">VC Analysis Pending</h3>
                    <p className="text-white/40 text-[10px] uppercase tracking-tighter mb-6">Execute the VC Roast to evaluate market fit and investment potential.</p>
                    {isVCing || isWorkspaceBusy ? (
                        <button
                            onClick={onStop}
                            className="h-10 px-6 bg-red-600/10 border border-red-500/30 text-red-500 font-bold rounded-lg transition-all flex items-center gap-2 text-[10px] uppercase tracking-widest group"
                        >
                            <RotateCw className="size-3 animate-spin" />
                            Halt Generation
                        </button>
                    ) : (
                        <button
                            onClick={onRunVC}
                            className="h-10 px-6 bg-rose-500 text-white font-bold rounded-lg shadow-lg shadow-rose-500/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 text-[10px] uppercase tracking-widest group"
                        >
                            <Gavel className="size-3.5" />
                            Run VC Roast
                        </button>
                    )}
                </div>
            )}

            <div className="flex justify-center mb-6">
                <span className={cn(
                    "text-[10px] font-black px-5 py-2 rounded-full border uppercase tracking-[0.2em] font-data flex items-center gap-2.5",
                    isDataMissing ? "text-amber-400 bg-amber-500/10 border-amber-500/20" : "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                )}>
                    {isDataMissing ? (
                        <>
                            <Activity className="size-3.5" />
                            Simulating Market Resistance
                        </>
                    ) : (
                        <>
                            <CheckCircle className="size-3.5" />
                            Investment Thesis Validated • Idea Locked
                        </>
                    )}
                </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 w-full auto-rows-min">
                {/* Score Card */}
                <Card className="md:col-span-4 bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-3xl shadow-2xl group hover:border-rose-500/30 transition-all duration-500 overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                        <TrendingUp className="size-24" />
                    </div>
                    <CardHeader className="text-center pb-2">
                        <CardTitle className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] font-data">VC Conviction Score</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center justify-center py-6">
                        <div className="relative size-40 flex items-center justify-center">
                            <svg className="size-full -rotate-90 transform">
                                <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/[0.03]" />
                                <circle
                                    cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="8" fill="transparent"
                                    strokeDasharray={440}
                                    strokeDashoffset={440 - (440 * data.vc_score) / 100}
                                    className={cn(
                                        "transition-all duration-1000 ease-out",
                                        data.vc_score >= 80 ? "text-emerald-500" : data.vc_score >= 50 ? "text-amber-500" : "text-rose-500"
                                    )}
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-6xl font-black text-white font-display tracking-tighter">{data.vc_score}</span>
                                <span className={cn(
                                    "text-[9px] font-bold uppercase tracking-widest",
                                    data.vc_score >= 80 ? "text-emerald-400" : data.vc_score >= 50 ? "text-amber-400" : "text-rose-400"
                                )}>
                                    {data.vc_score >= 80 ? "Fundable" : data.vc_score >= 50 ? "Marginal" : "High Risk"}
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Bull & Bear Case */}
                <div className="md:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-3xl shadow-2xl group hover:border-emerald-500/30 transition-all duration-500">
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <TrendingUp className="size-4 text-emerald-500" />
                                <CardTitle className="text-[10px] font-black text-emerald-500 uppercase tracking-widest font-data">The Bull Case</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-xs text-white/70 leading-relaxed italic font-sans italic">"{data.the_bull_case}"</p>
                        </CardContent>
                    </Card>

                    <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-3xl shadow-2xl group hover:border-rose-500/30 transition-all duration-500">
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <ThumbsDown className="size-4 text-rose-500" />
                                <CardTitle className="text-[10px] font-black text-rose-500 uppercase tracking-widest font-data">The Bear Case</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-xs text-white/70 leading-relaxed italic font-sans italic">"{data.the_bear_case}"</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Due Diligence Questions */}
                <Card className="md:col-span-12 bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-3xl shadow-2xl group hover:border-blue-500/30 transition-all duration-500">
                    <CardHeader className="border-b border-white/5 pb-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <HelpCircle className="size-4 text-blue-400" />
                                <CardTitle className="text-[10px] font-black text-blue-400 uppercase tracking-widest font-data">Critical Due Diligence Questions</CardTitle>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {data.critical_questions.map((q, i) => (
                                <div key={i} className="flex gap-4 p-4 rounded-xl bg-white/[0.01] border border-white/5 hover:bg-white/[0.03] transition-all group/q">
                                    <span className="text-blue-500 font-black font-data text-xs mt-0.5">{i + 1}.</span>
                                    <p className="text-[11px] text-white/60 group-hover/q:text-white/90 transition-colors font-sans leading-relaxed">{q}</p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Strategy Details */}
                <div className="md:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="bg-[#030303]/40 border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-all group font-sans">
                        <h4 className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                            <DoorOpen className="size-3 text-emerald-500" />
                            Exit Strategy
                        </h4>
                        <p className="text-[11px] text-white/50 leading-relaxed">{data.exit_strategy_scenarios || "Simulation pending."}</p>
                    </Card>
                    <Card className="bg-[#030303]/40 border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-all group font-sans">
                        <h4 className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                            <Handshake className="size-3 text-blue-500" />
                            Syndication Potential
                        </h4>
                        <p className="text-[11px] text-white/50 leading-relaxed">{data.syndication_potential || "Simulation pending."}</p>
                    </Card>
                    <Card className="bg-[#030303]/40 border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-all group font-sans">
                        <h4 className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                            <ShieldAlert className="size-3 text-rose-500" />
                            Diligence Risks
                        </h4>
                        <p className="text-[11px] text-white/50 leading-relaxed">{data.due_diligence_risks || "Simulation pending."}</p>
                    </Card>
                </div>
            </div>

            {/* Action Center */}
            <div className="flex flex-col items-center justify-center pt-12 border-t border-white/5 mt-8 gap-8 font-sans">
                {isIdeaLocked ? (
                    <div className="w-full max-w-lg mx-auto space-y-6 text-center">
                        <span className="inline-flex text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-6 py-2.5 rounded-full border border-emerald-500/20 items-center gap-3 uppercase tracking-[0.2em] font-data">
                            <CheckCircle className="size-4" />
                            Venture Thesis Locked
                        </span>
                    </div>
                ) : hasProceeded && !isDataMissing ? (
                    <button onClick={onRunVC} className="text-[10px] text-white/20 hover:text-white/60 transition-all flex items-center gap-2 group uppercase tracking-[0.2em] font-data">
                        <RefreshCw className="size-3 group-hover:rotate-180 transition-transform duration-700" />
                        Re-Roast Analysis
                    </button>
                ) : !isDataMissing ? (
                    <div className="flex flex-col items-center gap-6 w-full max-w-lg">
                        <button
                            onClick={onLockIdea}
                            className="w-full h-14 bg-emerald-600 hover:bg-emerald-500 text-white font-black rounded-xl shadow-xl transition-all flex items-center justify-center gap-3 text-[11px] uppercase tracking-[0.2em] font-data border border-emerald-400/30"
                        >
                            <Lock className="size-5" />
                            Lock Idea & Proceed
                        </button>
                        <button
                            onClick={() => setShowPivotModal(true)}
                            className="w-full h-12 bg-white/5 border border-white/10 hover:bg-rose-500/20 text-white text-[10px] font-black rounded-xl transition-all uppercase tracking-[0.2em] font-data"
                        >
                            Initiate Strategic Pivot
                        </button>
                    </div>
                ) : null}
            </div>

            {showPivotModal && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 font-sans">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-xl" onClick={() => setShowPivotModal(false)} />
                    <div className="bg-[#030303] border border-rose-500/20 rounded-3xl p-8 max-w-md w-full relative z-10 text-center">
                        <RefreshCw className="size-8 animate-spin-slow text-rose-500 mb-6 mx-auto" />
                        <h3 className="text-xl font-display font-black text-white mb-2 uppercase tracking-tight">Strategic Pivot</h3>
                        <p className="text-white/50 text-xs leading-relaxed mb-6 font-sans">Resetting state will unlock previous protocols.</p>
                        <div className="flex gap-4">
                            <button onClick={() => setShowPivotModal(false)} className="flex-1 h-12 bg-white/5 border border-white/10 text-white text-[10px] font-black rounded-xl uppercase tracking-widest">Abort</button>
                            <button onClick={() => { setShowPivotModal(false); onStrategicPivot?.(); }} className="flex-1 h-12 bg-rose-600 text-white text-[10px] font-black rounded-xl uppercase tracking-widest">Confirm Pivot</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
