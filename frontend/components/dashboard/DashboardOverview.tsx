"use client";

import React from "react";
import {
    Activity,
    Target,
    BarChart3,
    Users,
    ShieldCheck,
    Zap,
    ArrowRight,
    TrendingUp,
    Globe,
    Lock,
    Unlock
} from "lucide-react";

interface DashboardOverviewProps {
    workspace: any;
    onLockIdea?: () => void;
}

export default function DashboardOverview({ workspace, onLockIdea }: DashboardOverviewProps) {
    // Data extraction with requested defaults for "Critical Asset Foresight"
    const projectName = workspace?.name || "Critical Asset Foresight";
    const valueProp = workspace?.raw_idea || "Predictive maintenance for critical rotating machinery";

    // Market Research Data
    const marketResearch = workspace?.market_research || {};
    const icp = marketResearch?.icp?.summary || "Maintenance managers in F&B, Chemical, and Pharma";
    const marketSize = marketResearch?.market_opportunity?.market_size || "$15B global predictive maintenance market";
    const competitors = marketResearch?.competitive_landscape?.competitors || ["SAP", "IBM Maximo", "Fiix"];

    // Status Logic
    const currentPhase = workspace?.current_phase || "Phase 1: Market Research";
    const isIdeaLocked = workspace?.is_idea_locked;
    const vcSimulatorStatus = workspace?.vc_analysis ? "completed" : "pending";
    const marketResearchStatus = workspace?.market_research?.icp ? "completed" : "pending";
    
    // Progress Estimation
    let progress = 10;
    if (marketResearchStatus === "completed") progress = 25;
    if (workspace?.vc_analysis) progress = 50;
    if (workspace?.product_architecture) progress = 75;
    if (workspace?.builder_data?.status === "success") progress = 100;

    return (
        <div className="flex-1 p-8 bg-[#0d0d0d] overflow-y-auto custom-scrollbar animate-in fade-in duration-700">
            <div className="max-w-6xl mx-auto space-y-8">

                {/* Executive Header */}
                <div className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-2xl p-8 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Activity className="size-32" />
                    </div>

                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 relative z-10">
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 mb-1">
                                <span className="px-2 py-0.5 rounded bg-primary/20 text-primary text-[10px] font-bold uppercase tracking-widest border border-primary/30">
                                    Project Asset
                                </span>
                                <span className="text-slate-500 text-[10px] font-bold uppercase tracking-widest shrink-0">
                                    {workspace?.id?.slice(0, 8) || "SANDBOX"}
                                </span>
                            </div>
                            <h1 className="text-white text-4xl font-black tracking-tight leading-tight">
                                {projectName}
                            </h1>
                            <p className="text-slate-400 text-lg max-w-2xl font-medium leading-relaxed italic">
                                "{valueProp}"
                            </p>
                        </div>

                        {vcSimulatorStatus === "completed" && !isIdeaLocked && (
                            <button
                                onClick={onLockIdea}
                                className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-[#0a0a0a] font-black rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.3)] transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2 group animate-bounce"
                            >
                                <Lock className="size-5 group-hover:rotate-12 transition-transform" />
                                LOCK IDEA
                            </button>
                        )}

                        {isIdeaLocked && (
                            <div className="flex items-center gap-3 px-4 py-2 bg-amber-500/10 border border-amber-500/30 rounded-xl">
                                <ShieldCheck className="size-5 text-amber-500" />
                                <div className="flex flex-col">
                                    <span className="text-amber-500 text-[10px] font-black uppercase tracking-widest">Version Control</span>
                                    <span className="text-white text-xs font-bold">Concept Immutable</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Market Intelligence Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    {/* Target ICP */}
                    <div className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl p-6 hover:border-primary/40 transition-all group">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2.5 bg-primary/10 rounded-lg text-primary group-hover:bg-primary/20 transition-colors">
                                <Target className="size-5" />
                            </div>
                            <h3 className="text-slate-200 font-bold tracking-tight">Target ICP</h3>
                        </div>
                        <div className="space-y-4">
                            <p className="text-slate-400 text-sm leading-relaxed font-medium">
                                {icp}
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {["F&B", "Chemical", "Pharma"].map((tag) => (
                                    <span key={tag} className="px-2 py-1 rounded-md bg-[#161616] text-slate-500 text-[10px] font-bold border border-[#222]">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Market Opportunity */}
                    <div className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl p-6 hover:border-accent-cyan/40 transition-all group">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2.5 bg-accent-cyan/10 rounded-lg text-accent-cyan group-hover:bg-accent-cyan/20 transition-colors">
                                <BarChart3 className="size-5" />
                            </div>
                            <h3 className="text-slate-200 font-bold tracking-tight">Market Opportunity</h3>
                        </div>
                        <div className="space-y-4">
                            <p className="text-white text-xl font-black">{marketSize}</p>
                            <div className="flex items-center gap-2 text-green-500 text-[11px] font-bold">
                                <TrendingUp className="size-3" />
                                <span>High CAGR Forecasted</span>
                            </div>
                            <div className="pt-2">
                                <p className="text-slate-500 text-xs font-medium">TAM: Sector specialized across industrial sectors.</p>
                            </div>
                        </div>
                    </div>

                    {/* Competitive Landscape */}
                    <div className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl p-6 hover:border-accent-purple/40 transition-all group">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2.5 bg-accent-purple/10 rounded-lg text-accent-purple group-hover:bg-accent-purple/20 transition-colors">
                                <ShieldCheck className="size-5" />
                            </div>
                            <h3 className="text-slate-200 font-bold tracking-tight">Competitive Stack</h3>
                        </div>
                        <div className="space-y-3">
                            {Array.isArray(competitors) ? (
                                competitors.map((comp) => (
                                    <div key={comp} className="flex items-center justify-between p-2.5 bg-[#161616] rounded-lg border border-[#222] group/item">
                                        <span className="text-slate-300 text-xs font-bold">{comp}</span>
                                        <ArrowRight className="size-3 text-slate-600 group-hover/item:text-primary transition-colors" />
                                    </div>
                                ))
                            ) : (
                                <p className="text-slate-400 text-sm">{competitors}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Phase Tracker (Roadmap) */}
                <div className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-xl p-8">
                    <div className="flex items-center gap-3 mb-8">
                        <Globe className="size-5 text-primary" />
                        <h3 className="text-white font-bold text-lg">Venture Development Roadmap</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-8 gap-4 relative">
                        {[
                            { id: 1, name: "Market Research", status: marketResearchStatus },
                            { id: 2, name: "VCO", status: workspace?.market_research?.strategic_differentiators ? "completed" : "pending" },
                            { id: 3, name: "CFO", status: workspace?.financial_model ? "completed" : "pending" },
                            { id: 4, name: "VC Simulator", status: vcSimulatorStatus },
                            { id: 5, name: "Architect", status: (vcSimulatorStatus === "completed" && isIdeaLocked) ? "completed" : (vcSimulatorStatus === "completed" ? "active" : "pending") },
                            { id: 6, name: "UI/UX", status: workspace?.ui_ux_design ? "completed" : "pending" },
                            { id: 7, name: "Builder", status: workspace?.builder_data ? "completed" : "pending" }
                        ].map((phase, idx) => {
                            const isCompleted = phase.status === "completed";
                            const isActive = phase.status === "active";

                            return (
                                <div key={phase.id} className="relative z-10 space-y-4">
                                    <div className="flex items-center gap-4 md:flex-col md:items-center md:gap-4 text-center">
                                        <div className={`size-10 rounded-full border-2 flex items-center justify-center transition-all duration-500 ${isCompleted
                                                ? "bg-primary border-primary text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]"
                                                : isActive
                                                    ? "bg-[#0a0a0a] border-primary text-primary animate-pulse shadow-[0_0_10px_rgba(168,85,247,0.2)]"
                                                    : "bg-[#0a0a0a] border-[#1e1e1e] text-slate-700 hover:border-slate-500 transition-colors"
                                            }`}>
                                            {isCompleted ? <ShieldCheck className="size-4" /> : <span className="text-xs font-bold">{phase.id}</span>}
                                        </div>
                                        <div className="space-y-1">
                                            <p className={`text-[10px] font-black uppercase tracking-widest ${isActive || isCompleted ? "text-white" : "text-slate-600"}`}>
                                                {phase.name}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

            </div>
        </div>
    );
}
