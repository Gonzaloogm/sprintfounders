"use client";

import React from "react";
import {
    Activity,
    Target,
    BarChart3,
    ArrowRight,
    TrendingUp,
    Lock,
    ShieldCheck,
    BadgeCheck
} from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardOverviewProps {
    workspace: {
        id?: string;
        name?: string;
        raw_idea?: string;
        current_phase?: string;
        is_idea_locked?: boolean;
        market_research?: any;
        vc_analysis?: any;
        product_architecture?: any;
        financial_model?: any;
        ui_ux_design?: any;
        builder_data?: any;
    };
}

export default function DashboardOverview({ workspace }: DashboardOverviewProps) {
    // Data extraction with requested defaults for "Critical Asset Foresight"
    const projectName = workspace?.name || "Critical Asset Foresight";
    const valueProp = workspace?.raw_idea || "Predictive maintenance for critical rotating machinery";

    // Market Research Data
    const marketResearch = workspace?.market_research || {};
    const icp = marketResearch?.icp?.summary || "Maintenance managers in F&B, Chemical, and Pharma";
    const marketSize = marketResearch?.market_opportunity?.market_size || "$15B global predictive maintenance market";
    const competitors = marketResearch?.competitive_landscape?.competitors || ["SAP", "IBM Maximo", "Fiix"];

    // Status Logic
    const isIdeaLocked = workspace?.is_idea_locked;
    const vcSimulatorStatus = workspace?.vc_analysis ? "completed" : "pending";
    const marketResearchStatus = workspace?.market_research?.icp ? "completed" : "pending";
    
    if (workspace?.builder_data?.status === "success") {} 

    return (
        <div className="flex-1 p-8 bg-transparent overflow-y-auto custom-scrollbar animate-in fade-in duration-700">
            <div className="max-w-6xl mx-auto space-y-8">

                {/* Executive Header */}
                <div className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl p-10 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Activity className="size-48" />
                    </div>

                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 relative z-10">
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 mb-2">
                                <span className="px-3 py-1 rounded-md bg-primary-brand/10 text-primary-brand text-[10px] font-black uppercase tracking-[0.2em] border border-primary-brand/20">
                                    Strategic Asset
                                </span>
                                <div className="h-4 w-[1px] bg-white/10" />
                                <span className="text-slate-500 text-[10px] font-bold uppercase tracking-widest font-mono">
                                    v.{workspace?.id?.slice(0, 8) || "MASTER-1"}
                                </span>
                            </div>
                            <h1 className="text-white text-5xl font-black tracking-tight leading-none">
                                {projectName}
                            </h1>
                            <p className="text-slate-400 text-xl max-w-3xl font-medium leading-relaxed tracking-wide italic opacity-80">
                                {valueProp}
                            </p>
                        </div>

                        {vcSimulatorStatus === "completed" && !isIdeaLocked && (
                            <div className="flex items-center gap-4 px-6 py-3 bg-blue-600/5 border border-blue-500/10 rounded-xl shadow-sm backdrop-blur-md animate-in fade-in zoom-in-95 duration-500">
                                <div className="flex flex-col">
                                    <span className="text-blue-500/60 text-[10px] font-black uppercase tracking-[0.1em]">Current Status</span>
                                    <span className="text-white text-sm font-black tracking-tight flex items-center gap-2">
                                        <div className="size-1.5 rounded-full bg-blue-500 animate-pulse" />
                                        Strategic Validation
                                    </span>
                                </div>
                            </div>
                        )}

                        {isIdeaLocked && (
                            <div className="flex items-center gap-4 px-6 py-3 bg-blue-600/10 border border-blue-500/40 rounded-xl shadow-sm backdrop-blur-md animate-in fade-in zoom-in-95 duration-500">
                                <div className="size-10 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-sm">
                                    <ShieldCheck className="size-6" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-primary-brand text-[10px] font-black uppercase tracking-[0.1em]">Verified Concept</span>
                                    <span className="text-white text-sm font-black tracking-tight">IDEA LOCKED - VERSION CONTROL ACTIVE</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Strategic Intelligence Bento Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-[240px]">

                    {/* Target ICP (Bento Large) */}
                    <div className="md:col-span-12 lg:col-span-4 bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl p-8 flex flex-col justify-between hover:border-primary-brand/40 transition-all duration-500 group relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
                            <Target className="size-24" />
                        </div>
                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2.5 bg-primary/10 rounded-xl text-primary border border-primary/20">
                                    <Target className="size-5" />
                                </div>
                                <h3 className="text-white font-black tracking-tight text-lg uppercase">Target ICP</h3>
                            </div>
                            <p className="text-slate-400 text-sm leading-relaxed font-medium mb-6">
                                {icp}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2 relative z-10">
                            {["F&B", "Chemical", "Pharma"].map((tag) => (
                                <span key={tag} className="px-3 py-1 rounded-lg bg-black/20 text-slate-400 text-[10px] font-black tracking-wider border border-white/5 uppercase inner-glow backdrop-blur-sm">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Market Opportunity (Bento Wide) */}
                    <div className="md:col-span-12 lg:col-span-5 bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl p-8 flex flex-col justify-between hover:border-accent-cyan/40 transition-all duration-500 group relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
                            <BarChart3 className="size-24" />
                        </div>
                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2.5 bg-accent-cyan/10 rounded-xl text-accent-cyan border border-accent-cyan/20">
                                    <BarChart3 className="size-5" />
                                </div>
                                <h3 className="text-white font-black tracking-tight text-lg uppercase">Market Opportunity</h3>
                            </div>
                            <div className="space-y-2">
                                <p className="text-[#00f2ff] text-5xl font-black tracking-tighter drop-shadow-[0_0_15px_rgba(0,242,255,0.2)]">
                                    {marketSize.match(/\$?\d+(?:\.\d+)?\s*[MBT](?:illion|rillion)?/i)?.[0] || marketSize}
                                </p>
                                <p className="text-slate-500 text-xs font-bold leading-relaxed max-w-xs">
                                    {marketSize.replace(/\$?\d+(?:\.\d+)?\s*[MBT](?:illion|rillion)?/i, '').trim() || "Global addressable market for specialized industrial sectors."}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 relative z-10">
                            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-500 text-[10px] font-black uppercase tracking-wider">
                                <TrendingUp className="size-3" />
                                High CAGR
                            </div>
                            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-wider">
                                <Activity className="size-3" />
                                Expansion Ready
                            </div>
                        </div>
                    </div>

                    {/* Competitive Stack (Bento Small) */}
                    <div className="md:col-span-12 lg:col-span-3 bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl p-8 flex flex-col hover:border-accent-purple/40 transition-all duration-500 group relative overflow-hidden">
                        <div className="flex items-center gap-3 mb-6 relative z-10">
                            <div className="p-2.5 bg-accent-purple/10 rounded-xl text-accent-purple border border-accent-purple/20">
                                <ShieldCheck className="size-5" />
                            </div>
                            <h3 className="text-white font-black tracking-tight text-lg uppercase leading-none">Competitive<br/>Stack</h3>
                        </div>
                        <div className="space-y-2 relative z-10 overflow-y-auto custom-scrollbar pr-2 flex-1">
                            {Array.isArray(competitors) ? (
                                competitors.map((comp) => (
                                    <div key={comp} className="flex items-center justify-between p-3 bg-black/20 rounded-xl border border-white/5 hover:border-white/10 transition-all group/item cursor-default overflow-hidden inner-glow">
                                        <span className="text-slate-300 text-[11px] font-black uppercase tracking-tight truncate">{comp}</span>
                                        <ArrowRight className="size-4 text-slate-700 group-hover/item:text-primary-brand transition-colors shrink-0" />
                                    </div>
                                ))
                            ) : (
                                <p className="text-slate-500 text-xs font-medium leading-relaxed italic">{competitors}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Venture Development Roadmap (Executive Rail) */}
                <div className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl p-10 relative overflow-hidden">
                    <div className="flex items-center gap-3 mb-12 relative z-10">
                        <div className="size-2 bg-primary rounded-full animate-pulse" />
                        <h3 className="text-white font-black text-lg uppercase tracking-tight">Venture Development Roadmap</h3>
                    </div>

                    <div className="relative mt-8">
                        {/* The Track Line */}
                        <div className="absolute top-6 left-0 w-full h-[2px] bg-white/5 z-0" />
                        
                        <div className="grid grid-cols-6 gap-4 relative z-10">
                            {[
                                { id: 1, name: "Market Research", status: marketResearchStatus },
                                { id: 2, name: "CFO", status: workspace?.financial_model ? "completed" : (marketResearchStatus === "completed" ? "active" : "pending") },
                                { id: 3, name: "VC Simulator", status: workspace?.vc_analysis ? "completed" : (workspace?.financial_model ? "active" : "pending") },
                                { id: 4, name: "Architect", status: workspace?.product_architecture ? "completed" : (isIdeaLocked ? "active" : "pending") },
                                { id: 5, name: "UI/UX Master", status: workspace?.ui_ux_design ? "completed" : (workspace?.product_architecture ? "active" : "pending") },
                                { id: 6, name: "MVP Builder", status: workspace?.builder_data ? "completed" : (workspace?.ui_ux_design ? "active" : "pending") }
                            ].map((phase, idx, arr) => {
                                // Truth Check: A circle MUST ONLY show a checkmark if the status is explicitly 'completed'
                                const isCompleted = phase.status === "completed";
                                // The Architect phase (and beyond) should show as Active/Unlocked if isIdeaLocked is true, 
                                // but NOT completed until the data actually exists.
                                const isActive = phase.status === "active";
                                const isPending = phase.status === "pending";

                                // The blue progress line between circles should only reach up to the last phase that is actually completed.
                                // It should connect the CURRENT phase to the NEXT phase ONLY if the CURRENT phase is completed.
                                const isLineFilled = isCompleted;

                                return (
                                    <div key={phase.id} className="relative flex flex-col items-center group">
                                        {/* Filled Track Segment (Absolutely positioned relative to the marker) */}
                                        {idx < arr.length - 1 && (
                                            <div 
                                                className={cn(
                                                    "absolute top-6 left-1/2 w-full h-[2px] z-0 transition-all duration-1000",
                                                    isLineFilled ? "bg-primary-brand" : "bg-white/5"
                                                )}
                                            />
                                        )}

                                        {/* State-Driven Tooltip */}
                                        <div className="absolute -top-12 opacity-0 group-hover:opacity-100 transition-opacity bg-black/95 border border-white/10 text-white text-[10px] py-1 px-3 rounded shadow-2xl backdrop-blur-md whitespace-nowrap z-50 pointer-events-none">
                                            {isCompleted ? `${phase.name} is completed.` : isActive ? `${phase.name} is unlocked and ready.` : `${phase.name} is locked.`}
                                        </div>

                                        {/* Marker Circle */}
                                        <div className={cn(
                                            "size-12 rounded-full border-2 flex items-center justify-center transition-all duration-500 relative transform group-hover:scale-110 z-10",
                                            isCompleted
                                                ? "bg-primary-brand border-primary-brand text-white shadow-[0_0_20px_rgba(99,102,241,0.4)]"
                                                : isActive
                                                    ? "bg-primary-brand/10 border-primary-brand/40 text-primary-brand shadow-[0_0_20px_rgba(99,102,241,0.2)] backdrop-blur-md animate-pulse"
                                                    : "bg-black/40 border-white/5 text-slate-700 opacity-20"
                                        )}>
                                            {isCompleted ? (
                                                <BadgeCheck className="size-6" />
                                            ) : (
                                                <span className="text-xs font-black font-mono">{phase.id}</span>
                                            )}
                                            
                                            {isActive && (
                                                <div className="absolute inset-0 rounded-full border border-primary-brand animate-ping opacity-20" />
                                            )}
                                        </div>

                                        {/* Label */}
                                        <div className="mt-4 text-center">
                                            <p className={cn(
                                                "text-[9px] font-black uppercase tracking-[0.2em] transition-colors duration-300",
                                            isActive || isCompleted ? "text-white" : "text-slate-700"
                                            )}>
                                                {phase.name}
                                            </p>
                                            <p className={cn(
                                                "text-[7px] font-black uppercase tracking-widest mt-1",
                                                isCompleted ? "text-green-500" : isActive ? "text-primary-brand animate-pulse" : "text-slate-800"
                                            )}>
                                                {isCompleted ? "Done" : isActive ? "In Progress" : "Locked"}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
