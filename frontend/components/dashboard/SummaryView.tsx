"use client";

import React from "react";
import { 
    Activity, 
    Target, 
    TrendingUp, 
    Layers, 
    Rocket, 
    ChevronRight, 
    Sparkles,
    CheckCircle2,
    Clock,
    LayoutDashboard
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SummaryViewProps {
    workspace: any;
    onContinueSprint: (agentName: string) => void;
}

export default function SummaryView({ workspace, onContinueSprint }: SummaryViewProps) {
    const research = workspace?.market_research || {};
    const cfo = workspace?.financial_model || {};
    const vc = workspace?.vc_analysis || {};
    const arch = workspace?.product_architecture || {};
    
    const currentPhase = workspace?.current_phase || "Initializing";
    const phaseProgress = workspace?.is_idea_locked ? 100 : (research.icp ? 30 : 10);

    const vs = research.viability_scoring;
    let vScore = null;
    let vLevel = null;
    if (vs) {
        vScore = (vs.pain_score || 0) + (vs.saturation_score || 0) + (vs.technical_score || 0) + (vs.monetization_score || 0);
        vLevel = vScore >= 80 ? "High" : vScore >= 60 ? "Moderate" : "Low";
    }

    const miniCards = [
        {
            title: "Market Viability",
            value: vScore !== null ? `${vScore}%` : "---",
            subtitle: vLevel || "Pending Research",
            icon: Target,
            color: "text-blue-500",
            bg: "bg-blue-500/10"
        },
        {
            title: "Revenue Projection",
            value: cfo.revenue_target || "---",
            subtitle: "Year 1 Target",
            icon: TrendingUp,
            color: "text-emerald-500",
            bg: "bg-emerald-500/10"
        },
        {
            title: "Tech Stack",
            value: arch.primary_stack || "---",
            subtitle: "Neural Blueprint",
            icon: Layers,
            color: "text-indigo-500",
            bg: "bg-indigo-500/10"
        }
    ];

    return (
        <div className="flex-1 overflow-y-auto custom-scrollbar p-8 bg-transparent animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <div className="max-w-6xl mx-auto space-y-8">
                
                {/* ─── SPRINT STATUS HEADER ─── */}
                <div className="relative group p-1">
                    <div className="relative bg-zinc-950 border border-zinc-800 rounded-3xl p-10 flex flex-col md:flex-row items-center justify-between gap-8 overflow-hidden">
                        <div className="absolute top-0 right-0 p-8 opacity-[0.02] -rotate-12">
                            <LayoutDashboard className="size-64" />
                        </div>

                        <div className="flex-1 space-y-4 relative z-10">
                            <div className="flex items-center gap-3">
                                <div className="px-3 py-1 bg-primary-brand/10 border border-primary-brand/20 rounded-full flex items-center gap-2">
                                    <Activity className="size-3 text-primary-brand" />
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary-brand">Live Operational Link</span>
                                </div>
                                <div className="h-4 w-px bg-white/10" />
                                <span className="text-white/40 text-[10px] font-bold uppercase tracking-widest font-data">v.{workspace?.id?.slice(0, 8)}</span>
                            </div>
                            
                            <h1 className="text-white text-5xl font-black tracking-tighter uppercase leading-none italic">
                                {workspace?.name || "Initializing..."}
                            </h1>
                            <p className="text-slate-400 text-lg font-medium leading-relaxed max-w-2xl border-l-2 border-white/10 pl-6 py-1">
                                {workspace?.raw_idea || "Analyzing startup concept parameters..."}
                            </p>
                        </div>

                        <div className="w-full md:w-80 flex flex-col gap-4 relative z-10">
                            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-white/40 text-[9px] font-black uppercase tracking-widest leading-none">Current Milestone</span>
                                    {workspace?.is_idea_locked ? (
                                        <CheckCircle2 className="size-4 text-emerald-500" />
                                    ) : (
                                        <Clock className="size-4 text-primary-brand animate-spin-slow" />
                                    )}
                                </div>
                                <h4 className="text-xl font-black text-white uppercase tracking-tight mb-4">{currentPhase}</h4>
                                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-primary-brand transition-all duration-1000 ease-out" 
                                        style={{ width: `${phaseProgress}%` }} 
                                    />
                                </div>
                            </div>

                            <button
                                onClick={() => onContinueSprint(currentPhase)}
                                className="w-full h-14 bg-white/5 border border-white/10 text-white/80 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] flex items-center justify-center gap-3 hover:bg-white/10 hover:text-white hover:scale-[1.02] transition-all active:scale-95 group/btn"
                            >
                                Continue Sprint
                                <ChevronRight className="size-4 group-hover/btn:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* ─── DATA MINI-CARDS ─── */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {miniCards.map((card, i) => (
                        <div key={i} className="obsidian-card p-8 hover:border-white/10 transition-all group/card relative overflow-hidden inner-glow">
                            <div className={cn("absolute -top-12 -right-12 size-32 blur-[60px] opacity-10 group-hover:opacity-20 transition-all", card.bg)} />
                            
                            <div className="flex items-center gap-3 mb-6 relative z-10">
                                <div className={cn("p-2.5 rounded-xl border transition-all duration-500 group-hover/card:scale-110", card.bg, card.color.replace('text-', 'border-').replace('500', '500/20'))}>
                                    <card.icon className={cn("size-5", card.color)} />
                                </div>
                                <h3 className="text-white/60 font-black text-[10px] uppercase tracking-[0.2em]">{card.title}</h3>
                            </div>

                            <div className="relative z-10">
                                <p className="text-3xl font-black text-white tracking-tighter mb-1 uppercase italic">{card.value}</p>
                                <p className="text-white/30 text-[9px] font-bold uppercase tracking-widest">{card.subtitle}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ─── QUICK ACTIONS ─── */}
                <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 border-dashed">
                    <div className="flex items-center gap-4">
                        <div className="size-10 rounded-full bg-primary-brand/5 border border-primary-brand/10 flex items-center justify-center text-primary-brand">
                            <Sparkles className="size-5" />
                        </div>
                        <div>
                            <h4 className="text-white text-[11px] font-black uppercase tracking-widest">Master Recalculation Available</h4>
                            <p className="text-white/30 text-[9px] font-medium uppercase tracking-widest mt-1">Audit all data points with current strategic adjustments</p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        <button className="px-6 py-2 rounded-lg border border-white/10 text-white/40 text-[9px] font-black uppercase tracking-widest hover:bg-white/5 hover:text-white transition-all">
                            Audit Settings
                        </button>
                        <button className="px-8 py-3 rounded-xl bg-primary-brand/10 border border-primary-brand/30 text-primary-brand text-[10px] font-black uppercase tracking-[0.2em] hover:bg-primary-brand hover:text-white transition-all shadow-xl active:scale-95">
                            Recalculate Projections
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
}
