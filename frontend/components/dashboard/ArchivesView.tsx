"use client";

import React from "react";
import { Archive, Terminal, Activity, History } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

interface MarketResearchData {
    viability_score?: number;
    icp?: string;
    market_size_estimation?: string;
    competitors?: Array<{ name: string, weakness: string }>;
    strategic_differentiators?: string[];
    viability_notes?: string;
}

interface ArchivesViewProps {
    workspaceId: string;
    ideaHistory: Record<string, any>[];
    activityLog: Record<string, any>[];
    onRestoreVersion: (snapshot: Record<string, any>) => void;
}

export const ArchivesView = ({
    workspaceId,
    ideaHistory,
    activityLog,
    onRestoreVersion
}: ArchivesViewProps) => {
    const [activeTab, setActiveTab] = React.useState<'versions' | 'pulse'>('versions');

    const mdComponents: Record<string, React.ElementType> = {
        h1: ({ ...props }) => <h1 className="text-white font-bold text-xl mt-4 mb-2" {...props} />,
        // ... (rest of mdComponents if unchanged, but I'll keep them for consistency)
        h2: ({ ...props }) => <h2 className="text-gray-100 font-bold text-lg mt-4 mb-2 uppercase tracking-wide" {...props} />,
        h3: ({ ...props }) => <h3 className="text-gray-200 font-semibold text-base mt-3 mb-1" {...props} />,
        strong: ({ ...props }) => <strong className="text-white font-bold" {...props} />,
        p: ({ ...props }) => <p className="text-gray-300 leading-relaxed mb-4" {...props} />,
        li: ({ ...props }) => <li className="text-gray-300 ml-4 list-disc mb-1" {...props} />,
        ul: ({ ...props }) => <ul className="mb-3 space-y-1" {...props} />,
    };

    const displayHistory = [...ideaHistory].reverse();

    return (
        <div className="flex-1 overflow-y-auto bg-transparent p-8 animate-in fade-in duration-500 custom-scrollbar">
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header and Tab Switcher */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/5 pb-6">
                    <div className="flex items-center gap-3">
                        <div className="size-10 rounded-xl bg-[#16161a]/60 border border-white/5 flex items-center justify-center inner-glow shadow-xl backdrop-blur-md">
                            {activeTab === 'versions' ? (
                                <History className="size-5 text-slate-400" />
                            ) : (
                                <Activity className="size-5 text-emerald-500" />
                            )}
                        </div>
                        <div>
                            <h2 className="text-white text-xl font-black tracking-tight uppercase">
                                {activeTab === 'versions' ? 'Version Control' : 'Project Pulse'}
                            </h2>
                            <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] mt-1">
                                {activeTab === 'versions'
                                    ? 'Track the evolution of your startup idea and market analysis.'
                                    : 'Chronological activity log of all platform actions.'
                                }
                            </p>
                        </div>
                    </div>

                    {/* Modern Tab Bar */}
                    <div className="flex p-1 bg-black/40 border border-white/5 rounded-xl w-fit inner-glow backdrop-blur-md">
                        <button
                            onClick={() => setActiveTab('versions')}
                            className={`px-5 py-2 rounded-lg text-[10px] font-black transition-all flex items-center gap-2 uppercase tracking-widest ${activeTab === 'versions'
                                ? 'bg-primary-brand/20 text-white shadow-lg shadow-primary-brand/20 border border-primary-brand/30 inner-glow'
                                : 'text-slate-500 hover:text-slate-300'}`}
                        >
                            <History className="size-4" />
                            Versions
                        </button>
                        <button
                            onClick={() => setActiveTab('pulse')}
                            className={`px-5 py-2 rounded-lg text-[10px] font-black transition-all flex items-center gap-2 uppercase tracking-widest ${activeTab === 'pulse'
                                ? 'bg-emerald-500/20 text-emerald-400 shadow-lg shadow-emerald-500/10 border border-emerald-500/30 inner-glow'
                                : 'text-slate-500 hover:text-slate-300'}`}
                        >
                            <Activity className="size-4" />
                            Pulse
                        </button>
                    </div>
                </div>

                {activeTab === 'versions' ? (
                    <div className="space-y-6">
                        {ideaHistory.length === 0 ? (
                            <div className="py-20 flex flex-col items-center justify-center text-center opacity-50">
                                <Archive className="size-12 text-slate-500 mb-4" />
                                <p className="text-slate-400 font-medium font-mono text-sm uppercase tracking-widest">No versions found</p>
                            </div>
                        ) : (
                            <Accordion type="single" collapsible className="w-full space-y-6">
                                {displayHistory.map((entry, reversedIdx) => {
                                    const chronologicalNumber = ideaHistory.length - reversedIdx;
                                    const isAI = (entry.author as string)?.includes('AI');
                                    const date = new Date(entry.timestamp as string);
                                    const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                                    const formattedTime = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

                                    const vcScore = (entry.vc_analysis as any)?.vc_score;
                                    const mrScore = (entry.market_research as any)?.viability_score;

                                    const ideaText = (entry.raw_idea || entry.idea) as string;
                                    const marketData = entry.market_research as MarketResearchData | undefined;
                                    const arch = entry.previous_architecture || entry.product_architecture || entry.architecture_data;
                                    const design = entry.previous_ui_ux_design || entry.ui_ux_design;
                                    const fm = entry.financial_model;
                                    const vc = entry.vc_analysis;
                                    const builderData = entry.previous_builder_data || entry.builder_data;

                                    return (
                                        <AccordionItem
                                            value={entry.timestamp as string}
                                            key={entry.timestamp as string}
                                            className="glass-card border border-white/5 rounded-xl overflow-hidden shadow-2xl group transition-all duration-300 hover:border-white/10 inner-glow"
                                        >
                                            <div className="flex items-center w-full pr-4 group">
                                                <AccordionTrigger className="px-5 py-5 hover:no-underline hover:bg-white/[0.02] transition-colors flex-1">
                                                    <div className="flex items-center justify-between w-full pr-4">
                                                        <div className="flex items-center gap-4 flex-wrap">
                                                            <div className="text-left">
                                                                <h3 className="text-white font-bold text-base">Iteration {chronologicalNumber}</h3>
                                                                <div className="text-[10px] font-mono text-slate-500 mt-1 uppercase tracking-tighter">
                                                                    {formattedDate} • {formattedTime}
                                                                </div>
                                                            </div>

                                                            {/* Author Badge */}
                                                            {isAI ? (
                                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/40 bg-violet-500/15 text-violet-300 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest">
                                                                    <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                                                                    AI PIVOT
                                                                </span>
                                                            ) : (
                                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-600 bg-slate-800/80 text-slate-400 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest">
                                                                    <span className="material-symbols-outlined text-[14px]">person</span>
                                                                    {(entry.author as string)?.replace('📦 ', '') || 'MANUAL INPUT'}
                                                                </span>
                                                            )}

                                                            {/* Presence Badges */}
                                                            <div className="flex flex-wrap gap-1.5 items-center">
                                                                {marketData && (
                                                                    <span className="inline-flex items-center gap-1 text-[9px] bg-sky-500/10 border border-sky-500/20 text-sky-400 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wide">
                                                                        📊 Research: {marketData.viability_score || 0}/100
                                                                    </span>
                                                                )}
                                                                {arch && arch.roadmap && arch.roadmap.length > 0 && (
                                                                    <span className="inline-flex items-center gap-1 text-[9px] bg-violet-500/10 border border-violet-500/20 text-violet-300 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wide">
                                                                        📐 Architect
                                                                    </span>
                                                                )}
                                                                {design && design.theme_name && (
                                                                    <span className="inline-flex items-center gap-1 text-[9px] bg-pink-500/10 border border-pink-500/20 text-pink-300 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wide">
                                                                        🎨 UI/UX
                                                                    </span>
                                                                )}
                                                                {fm && (
                                                                    <span className="inline-flex items-center gap-1 text-[9px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wide">
                                                                        💰 CFO
                                                                    </span>
                                                                )}
                                                                {vc && (
                                                                    <span className="inline-flex items-center gap-1 text-[9px] bg-red-500/10 border border-red-500/20 text-red-300 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wide">
                                                                        ⚖️ VC: {vc.vc_score || 0}/100
                                                                    </span>
                                                                )}
                                                                {builderData && (
                                                                    <span className="inline-flex items-center gap-1 text-[9px] bg-amber-500/10 border border-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wide">
                                                                        💻 Builder
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-2">
                                                            {vcScore !== undefined && (
                                                                <div className={`px-2 py-0.5 rounded-md border text-[10px] font-black font-mono transition-opacity group-hover:opacity-100 ${vcScore > 75 ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                                                    vcScore >= 40 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                                                        'bg-red-500/10 text-red-400 border-red-500/20'
                                                                    }`}>
                                                                    VC: {vcScore}%
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </AccordionTrigger>

                                                {reversedIdx !== 0 && (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onRestoreVersion(entry);
                                                        }}
                                                        className="ml-4 z-10 px-4 py-2 bg-primary-brand/10 border border-primary-brand/30 hover:bg-primary-brand text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-xl active:scale-95 inner-glow"
                                                    >
                                                        Restore
                                                    </button>
                                                )}
                                            </div>

                                            <AccordionContent className="px-6 pb-6 border-t border-white/5 pt-6 bg-black/20">
                                                <div className="space-y-6">
                                                    {/* The Input Card */}
                                                    <div className="bg-[#16161a]/60 border border-white/5 rounded-2xl p-5 relative overflow-hidden group/idea inner-glow">
                                                        <div className="absolute top-0 left-0 w-1 h-full bg-primary-brand/50" />
                                                        <h4 className="text-[10px] uppercase tracking-[0.3em] text-slate-500 font-black mb-4 flex items-center gap-2">
                                                            <span className="material-symbols-outlined text-[16px] text-primary-brand">lightbulb</span>
                                                            The Vision
                                                        </h4>
                                                        <p className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap italic pl-4 border-l border-white/10">
                                                            "{ideaText}"
                                                        </p>
                                                    </div>

                                                    <Accordion type="multiple" className="space-y-4">
                                                        {/* MARKET RESEARCH */}
                                                        {marketData && Object.keys(marketData).length > 0 && (
                                                            <AccordionItem value="market" className="border border-white/5 rounded-xl overflow-hidden bg-surface-dark/20 backdrop-blur-sm">
                                                                <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-white/[0.02]">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="material-symbols-outlined text-sky-400 text-[18px]">analytics</span>
                                                                        <span className="text-xs font-bold text-white uppercase tracking-wider">Market Analysis</span>
                                                                    </div>
                                                                </AccordionTrigger>
                                                                <AccordionContent className="px-4 pb-4 pt-2 border-t border-white/5">
                                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                                                                        {marketData.icp && (
                                                                            <div className="bg-black/20 border border-white/5 p-3 rounded-xl">
                                                                                <div className="text-[9px] text-slate-500 font-black mb-1.5 uppercase tracking-widest">Target Persona</div>
                                                                                <div className="text-xs prose prose-invert prose-sm max-w-none">
                                                                                    <ReactMarkdown components={mdComponents}>{marketData.icp}</ReactMarkdown>
                                                                                </div>
                                                                            </div>
                                                                        )}
                                                                        {marketData.market_size_estimation && (
                                                                            <div className="bg-black/20 border border-white/5 p-3 rounded-xl">
                                                                                <div className="text-[9px] text-slate-500 font-black mb-1.5 uppercase tracking-widest">Market Scale / Rationale</div>
                                                                                <div className="text-xs prose prose-invert prose-sm max-w-none">
                                                                                    <ReactMarkdown components={mdComponents}>{marketData.market_size_estimation}</ReactMarkdown>
                                                                                </div>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </AccordionContent>
                                                            </AccordionItem>
                                                        )}

                                                        {/* PRODUCT ARCHITECTURE */}
                                                        {arch?.roadmap?.length > 0 && (
                                                            <AccordionItem value="architecture" className="border border-white/5 rounded-xl overflow-hidden bg-surface-dark/20 backdrop-blur-sm">
                                                                <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-white/[0.02]">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="material-symbols-outlined text-violet-400 text-[18px]">architecture</span>
                                                                        <span className="text-xs font-bold text-white uppercase tracking-wider">Technical Blueprints</span>
                                                                    </div>
                                                                </AccordionTrigger>
                                                                <AccordionContent className="px-4 pb-4 pt-2 border-t border-white/5">
                                                                    <div className="space-y-4 mt-2">
                                                                        {/* MVP Scope */}
                                                                        {arch.mvp_scope && (
                                                                            <div className="bg-black/20 border border-white/5 p-4 rounded-xl">
                                                                                <div className="text-[9px] text-violet-400 font-black mb-3 uppercase tracking-widest">MVP Definition & Scope</div>
                                                                                <p className="text-xs text-slate-300 leading-relaxed italic">
                                                                                    {arch.mvp_scope}
                                                                                </p>
                                                                            </div>
                                                                        )}

                                                                        {/* Tech Stack */}
                                                                        {arch.tech_stack && arch.tech_stack.length > 0 && (
                                                                            <div className="bg-black/20 border border-white/5 p-4 rounded-xl">
                                                                                <div className="text-[9px] text-violet-400 font-black mb-3 uppercase tracking-widest">Tech Stack Selection</div>
                                                                                <div className="flex flex-wrap gap-2">
                                                                                    {arch.tech_stack.map((tech: string, i: number) => (
                                                                                        <span key={i} className="px-2 py-0.5 bg-violet-500/10 border border-violet-500/20 text-violet-300 rounded text-[10px] font-mono">
                                                                                            {tech}
                                                                                        </span>
                                                                                    ))}
                                                                                </div>
                                                                            </div>
                                                                        )}

                                                                        {/* Roadmap */}
                                                                        {arch.roadmap?.length > 0 && (
                                                                            <div className="bg-black/20 border border-white/5 p-4 rounded-xl">
                                                                                <div className="text-[9px] text-violet-400 font-black mb-3 uppercase tracking-widest">Development Roadmap</div>
                                                                                <div className="space-y-3">
                                                                                    {arch.roadmap.map((phase: any, idx: number) => (
                                                                                        <div key={idx} className="relative pl-4 border-l border-violet-500/20 py-0.5">
                                                                                            <div className="absolute top-1/2 -left-1 size-2 rounded-full bg-violet-500" />
                                                                                            <div className="flex justify-between items-center pr-2">
                                                                                                <span className="text-xs font-bold text-slate-200">{phase.phase_name}</span>
                                                                                                <span className="text-[10px] font-mono text-violet-400 bg-violet-400/5 px-1.5 py-0.5 rounded">{phase.duration}</span>
                                                                                            </div>
                                                                                        </div>
                                                                                    ))}
                                                                                </div>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </AccordionContent>
                                                            </AccordionItem>
                                                        )}

                                                        {/* UI/UX DESIGN */}
                                                        {design?.theme_name && (
                                                            <AccordionItem value="uiux" className="border border-white/5 rounded-xl overflow-hidden bg-surface-dark/20 backdrop-blur-sm">
                                                                <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-white/[0.02]">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="material-symbols-outlined text-pink-400 text-[18px]">palette</span>
                                                                        <span className="text-xs font-bold text-white uppercase tracking-wider">Design System</span>
                                                                    </div>
                                                                </AccordionTrigger>
                                                                <AccordionContent className="px-4 pb-4 pt-2 border-t border-white/5">
                                                                    <div className="mt-2 space-y-4">
                                                                        <div className="bg-black/20 border border-white/5 p-4 rounded-xl">
                                                                            <div className="text-[9px] text-pink-400 font-black mb-3 uppercase tracking-widest text-center">Visual Identity & Theme</div>
                                                                            <div className="text-sm text-white font-black text-center mb-4">{design.theme_name || 'NEO DARK SYSTEM'}</div>
                                                                            <div className="flex justify-center flex-wrap gap-4">
                                                                                {design.color_palette && Object.entries(design.color_palette).map(([name, hex]: [string, any], idx: number) => (
                                                                                    <div key={idx} className="flex flex-col items-center gap-2 transform hover:scale-110 transition-transform">
                                                                                        <div
                                                                                            className="size-10 rounded-xl shadow-[0_0_20px_rgba(0,0,0,0.5)] border border-white/10 ring-2 ring-white/5"
                                                                                            style={{ backgroundColor: hex }}
                                                                                            title={`${name}: ${hex}`}
                                                                                        />
                                                                                        <span className="text-[8px] text-slate-500 font-mono font-bold uppercase tracking-tighter">{name}</span>
                                                                                    </div>
                                                                                ))}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </AccordionContent>
                                                            </AccordionItem>
                                                        )}

                                                        {/* MVP BUILDER PROGRESS */}
                                                        {builderData && (
                                                            <AccordionItem value="builder" className="border border-white/5 rounded-xl overflow-hidden bg-surface-dark/20 backdrop-blur-sm">
                                                                <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-white/[0.02]">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="material-symbols-outlined text-amber-400 text-[18px]">terminal</span>
                                                                        <span className="text-xs font-bold text-white uppercase tracking-wider">MVP Builder Output</span>
                                                                    </div>
                                                                </AccordionTrigger>
                                                                <AccordionContent className="px-4 pb-4 pt-2 border-t border-white/5">
                                                                    <div className="mt-2 space-y-4">
                                                                        <div className="bg-black/20 border border-white/5 p-4 rounded-xl">
                                                                            <div className="flex items-center justify-between mb-4">
                                                                                <div>
                                                                                    <div className="text-[9px] text-amber-400 font-black uppercase tracking-widest mb-1">Current Implementation</div>
                                                                                    <div className="text-xs text-white font-bold">{builderData.current_phase || 'Active Development'}</div>
                                                                                </div>
                                                                                {builderData.generated_code && (
                                                                                    <button
                                                                                        onClick={() => {
                                                                                            const blob = new Blob([builderData.generated_code || ""], { type: "text/plain" });
                                                                                            const url = URL.createObjectURL(blob);
                                                                                            const a = document.createElement("a");
                                                                                            a.href = url;
                                                                                            a.download = `iteration-${chronologicalNumber}-code.py`;
                                                                                            a.click();
                                                                                        }}
                                                                                        className="px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-300 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-amber-500/20 transition-all"
                                                                                    >
                                                                                        View Code
                                                                                    </button>
                                                                                )}
                                                                            </div>
                                                                            {builderData.last_output && (
                                                                                <div className="bg-black/40 rounded-lg p-3 border border-white/5">
                                                                                    <div className="text-[8px] text-slate-500 font-black uppercase tracking-widest mb-2">Last Execution Output</div>
                                                                                    <pre className="text-[10px] text-slate-400 font-mono overflow-x-auto whitespace-pre-wrap">
                                                                                        {builderData.last_output}
                                                                                    </pre>
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </AccordionContent>
                                                            </AccordionItem>
                                                        )}

                                                        {/* FINANCIAL & VC (Grouped) */}
                                                        {(fm || vc) && (
                                                            <AccordionItem value="viability" className="border border-white/5 rounded-xl overflow-hidden bg-surface-dark/20 backdrop-blur-sm">
                                                                <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-white/[0.02]">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="material-symbols-outlined text-emerald-400 text-[18px]">account_balance</span>
                                                                        <span className="text-xs font-bold text-white uppercase tracking-wider">Viability & Economics</span>
                                                                    </div>
                                                                </AccordionTrigger>
                                                                <AccordionContent className="px-4 pb-4 pt-2 border-t border-white/5">
                                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                                                                        {fm && (
                                                                            <div className="bg-black/20 border border-white/5 p-4 rounded-xl space-y-4">
                                                                                <div className="text-[9px] text-emerald-400 font-black uppercase tracking-widest">Financial Model</div>
                                                                                {fm.break_even_metrics && (
                                                                                    <div className="flex items-center justify-between p-2 bg-emerald-500/5 rounded-lg border border-emerald-500/10">
                                                                                        <span className="text-[10px] text-slate-400 font-bold uppercase">Target MRR</span>
                                                                                        <span className="text-sm font-mono font-black text-emerald-400">${fm.break_even_metrics.target_mrr?.toLocaleString()}</span>
                                                                                    </div>
                                                                                )}
                                                                                <div className="space-y-2">
                                                                                    {fm.pricing_tiers?.slice(0, 2).map((tier: any, idx: number) => (
                                                                                        <div key={idx} className="flex justify-between items-center text-[10px] text-slate-300 px-1">
                                                                                            <span>{tier.tier_name}</span>
                                                                                            <span className="font-mono text-emerald-500">${tier.monthly_price}/mo</span>
                                                                                        </div>
                                                                                    ))}
                                                                                </div>
                                                                            </div>
                                                                        )}
                                                                        {vc && (
                                                                            <div className="bg-black/20 border border-white/5 p-4 rounded-xl space-y-4">
                                                                                <div className="text-[9px] text-red-400 font-black uppercase tracking-widest">VC Feedback</div>
                                                                                <div className="p-3 bg-red-500/5 rounded-lg border border-red-500/10 italic text-[11px] text-slate-300 leading-relaxed">
                                                                                    "{vc.the_bear_case?.slice(0, 80)}..."
                                                                                </div>
                                                                                <div className="flex items-center gap-2">
                                                                                    <div className="text-[16px] font-black font-mono text-red-500">{vc.vc_score}%</div>
                                                                                    <div className="text-[8px] text-slate-500 uppercase leading-tight font-bold">Funding<br />Probability</div>
                                                                                </div>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </AccordionContent>
                                                            </AccordionItem>
                                                        )}
                                                    </Accordion>
                                                </div>
                                            </AccordionContent>
                                        </AccordionItem>
                                    );
                                })}
                            </Accordion>
                        )}
                    </div>
                ) : (
                    /* PROJECT PULSE TAB (Redesigned) */
                    <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="relative border-l border-white/10 ml-6 pl-10 space-y-12 py-8">
                            {activityLog && activityLog.length > 0 ? (
                                [...activityLog].reverse().map((log, idx) => {
                                    const date = new Date(log.timestamp);
                                    return (
                                        <div key={idx} className="relative group/pulse">
                                            {/* Glowing Dot */}
                                            <div className="absolute -left-[45px] top-4 size-2.5 rounded-full bg-emerald-500 shadow-[0_0_12px_var(--color-emerald-500)] z-10 scale-100 group-hover/pulse:scale-125 transition-transform" />

                                            {/* Sub-line connector */}
                                            <div className="absolute -left-10 top-5 w-10 h-px bg-white/10 group-hover/pulse:bg-emerald-500/30 transition-colors" />

                                            <div className="flex flex-col space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <h3 className="text-white font-black text-xs uppercase tracking-widest group-hover/pulse:text-emerald-400 transition-colors">
                                                        {log.action}
                                                    </h3>
                                                    <span className="text-[9px] font-mono font-black text-slate-500 bg-surface-dark px-2 py-0.5 rounded-md border border-white/5 shadow-inner uppercase">
                                                        {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                                    </span>
                                                </div>

                                                {/* Translucent Card */}
                                                <div className="bg-[#16161a]/60 backdrop-blur-xl border border-white/5 rounded-2xl p-5 shadow-2xl relative overflow-hidden group-hover/pulse:border-emerald-500/30 transition-all inner-glow">
                                                    <div className="absolute top-0 right-0 p-3 opacity-5">
                                                        <Terminal className="size-16" />
                                                    </div>
                                                    <p className="text-slate-300 text-sm leading-relaxed relative z-10 font-medium">
                                                        {log.details}
                                                    </p>
                                                    <div className="mt-4 flex items-center gap-2">
                                                        <div className="size-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                                        <span className="text-[9px] text-slate-500 font-black uppercase tracking-[0.2em]">Platform Integrity Verified</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="text-slate-500 font-mono text-xs uppercase tracking-[0.2em] italic py-20 text-center w-full">
                                    Awaiting platform activity...
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
