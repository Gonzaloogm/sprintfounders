import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AlertTriangle, ShieldCheck, Lock, Gavel, RefreshCw, Lightbulb, X, TrendingUp, ChevronRight, CheckCircle, Activity, Check, Circle, Flame, RotateCw, ThumbsDown, DoorOpen, Handshake, ShieldAlert, HelpCircle } from "lucide-react";
import SmartAnalysisModal from "@/components/ui/SmartAnalysisModal";
import { cn } from "@/lib/utils";
import EmptyAgentState from "./EmptyAgentState";
import ReactMarkdown from "react-markdown";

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
    marketResearch?: {
        icp?: any;
    };
    isIdeaLocked?: boolean;
    onRunVC: () => void;
    onRunVCPivot?: () => void;
    onStop: () => void;
    onLockIdea: () => void;
    onGlobalPivot?: () => void;
    hasProceeded?: boolean;
    onSelectAgent?: (name: string) => void;
}

const defaultVCAnalysis: VCAnalysis = {
    vc_score: 0,
    the_bull_case: "",
    the_bear_case: "",
    critical_questions: [],
    syndication_potential: ""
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
    onGlobalPivot,
    hasProceeded,
    onSelectAgent
}: VCViewProps) {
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

    if (isDataMissing) {
        return (
            <div className="w-full animate-in fade-in duration-700">
                <EmptyAgentState 
                    icon={Flame}
                    title="VC Simulator Ready"
                    description="Execute the VC Roast to evaluate market fit, investment potential, and identify critical due diligence risks."
                    actionLabel="Run VC Roast"
                    onAction={onRunVC}
                    isBusy={isVCing || isWorkspaceBusy}
                    busyLabel="Roasting Startup..."
                    colorClassName="text-rose-500"
                />
            </div>
        );
    }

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

            <div className="flex justify-center mb-6">
                <span className={cn(
                    "text-[10px] font-black px-5 py-2 rounded-full border uppercase tracking-[0.2em] font-data flex items-center gap-2.5",
                    isDataMissing ? "text-amber-400 bg-amber-500/10 border-amber-500/20" : 
                    isIdeaLocked ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" : "text-blue-400 bg-blue-500/10 border-blue-500/20"
                )}>
                    {isDataMissing ? (
                        <>
                            <Activity className="size-3.5" />
                            Venture Protocol in Motion
                        </>
                    ) : isIdeaLocked ? (
                        <>
                            <CheckCircle className="size-3.5" />
                            Investment Thesis Validated • Idea Locked
                        </>
                    ) : (
                        <>
                            <ShieldCheck className="size-3.5" />
                            Strategic Analysis Complete • Review Pending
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
                            <p className="text-xs text-white/70 leading-relaxed italic font-sans italic">&quot;{data.the_bull_case}&quot;</p>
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
                            <p className="text-xs text-white/70 leading-relaxed italic font-sans italic">&quot;{data.the_bear_case}&quot;</p>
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
                        <div className="text-[11px] text-white/50 leading-relaxed">
                            {typeof data.exit_strategy_scenarios === 'string' ? (
                                <ReactMarkdown>{data.exit_strategy_scenarios || "Simulation pending."}</ReactMarkdown>
                            ) : data.exit_strategy_scenarios ? (
                                <pre className="whitespace-pre-wrap">{JSON.stringify(data.exit_strategy_scenarios, null, 2)}</pre>
                            ) : "Simulation pending."}
                        </div>
                    </Card>
                    <Card className="bg-[#030303]/40 border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-all group font-sans">
                        <h4 className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                            <Handshake className="size-3 text-blue-500" />
                            Syndication Potential
                        </h4>
                        <div className="text-[11px] text-white/50 leading-relaxed">
                            {typeof data.syndication_potential === 'string' ? (
                                <ReactMarkdown>{data.syndication_potential || "Simulation pending."}</ReactMarkdown>
                            ) : data.syndication_potential ? (
                                <pre className="whitespace-pre-wrap">{JSON.stringify(data.syndication_potential, null, 2)}</pre>
                            ) : "Simulation pending."}
                        </div>
                    </Card>
                    <Card className="bg-[#030303]/40 border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-all group font-sans">
                        <h4 className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                            <ShieldAlert className="size-3 text-rose-500" />
                            Diligence Risks
                        </h4>
                        <div className="text-[11px] text-white/50 leading-relaxed">
                            {typeof data.due_diligence_risks === 'string' ? (
                                <ReactMarkdown>{data.due_diligence_risks || "Simulation pending."}</ReactMarkdown>
                            ) : data.due_diligence_risks ? (
                                <pre className="whitespace-pre-wrap">{JSON.stringify(data.due_diligence_risks, null, 2)}</pre>
                            ) : "Simulation pending."}
                        </div>
                    </Card>
                </div>
            </div>

            {/* Action Center - CLEANED UP (Redundant buttons removed) */}
            <div className="flex flex-col items-center justify-center pt-8 border-t border-white/5 mt-8 gap-8 font-sans">
                {isIdeaLocked && (
                    <div className="w-full max-w-lg mx-auto text-center">
                        <span className="inline-flex text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-6 py-2.5 rounded-full border border-emerald-500/20 items-center gap-3 uppercase tracking-[0.2em] font-data">
                            <CheckCircle className="size-4" />
                            Venture Thesis Locked
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}
