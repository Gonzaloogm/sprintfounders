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
                        <div className="relative border-l border-white/10 ml-6 pl-10 space-y-12 py-8">
                            {displayHistory.map((entry, reversedIdx) => {
                                const chronologicalNumber = ideaHistory.length - reversedIdx;
                                const isAI = (entry.author as string)?.includes('AI');
                                const date = new Date(entry.timestamp as string);
                                const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                                const formattedTime = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

                                const vcScore = (entry.vc_analysis as any)?.vc_score;
                                const ideaText = (entry.raw_idea || entry.idea) as string;
                                const marketData = entry.market_research as MarketResearchData | undefined;
                                const arch = entry.previous_architecture || entry.product_architecture || entry.architecture_data;
                                const design = entry.previous_ui_ux_design || entry.ui_ux_design;
                                const fm = entry.financial_model;
                                const vc = entry.vc_analysis;
                                const builderData = entry.previous_builder_data || entry.builder_data;

                                return (
                                    <div key={entry.timestamp as string} className="relative group/iteration">
                                        {/* Glowing Dot */}
                                        <div className="absolute -left-[45px] top-4 size-2.5 rounded-full bg-primary-brand shadow-[0_0_12px_rgba(99,102,241,0.5)] z-10 scale-100 group-hover/iteration:scale-125 transition-transform" />

                                        {/* Sub-line connector */}
                                        <div className="absolute -left-10 top-5 w-10 h-px bg-white/10 group-hover/iteration:bg-primary-brand/30 transition-colors" />

                                        <div className="flex flex-col space-y-4">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4">
                                                    <h3 className="text-white font-black text-xs uppercase tracking-widest group-hover/iteration:text-primary-brand transition-colors">
                                                        Iteration {chronologicalNumber}
                                                    </h3>
                                                    <div className="text-[10px] font-mono text-slate-500 uppercase tracking-tighter">
                                                        {formattedDate} • {formattedTime}
                                                    </div>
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
                                                </div>
                                                
                                                {reversedIdx !== 0 && (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            if (window.confirm("Warning: Restoring this version will overwrite your current workspace data. Local variations may be lost. Proceed?")) {
                                                                onRestoreVersion(entry);
                                                            }
                                                        }}
                                                        className="px-4 py-1.5 bg-primary-brand/10 border border-primary-brand/30 hover:bg-primary-brand text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-xl active:scale-95 inner-glow"
                                                    >
                                                        Restore
                                                    </button>
                                                )}
                                            </div>

                                            {/* Main Iteration Card */}
                                            <div className="glass-card border border-white/5 rounded-2xl p-6 shadow-2xl relative overflow-hidden group-hover/iteration:border-primary-brand/20 transition-all inner-glow">
                                                <div className="space-y-6">
                                                    {/* The Vision */}
                                                    <div className="bg-black/20 border border-white/5 rounded-xl p-4 relative overflow-hidden inner-glow">
                                                        <div className="absolute top-0 left-0 w-1 h-full bg-primary-brand/50" />
                                                        <h4 className="text-[9px] uppercase tracking-[0.3em] text-slate-500 font-black mb-3 flex items-center gap-2">
                                                            <span className="material-symbols-outlined text-[14px] text-primary-brand">lightbulb</span>
                                                            The Vision
                                                        </h4>
                                                        <p className="text-slate-200 text-sm leading-relaxed italic pl-4 border-l border-white/10">
                                                            "{ideaText}"
                                                        </p>
                                                    </div>

                                                    {/* Modular Sections (Grid) */}
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                        {marketData && (
                                                            <div className="bg-black/20 border border-white/5 p-4 rounded-xl inner-glow">
                                                                <div className="flex items-center justify-between mb-3">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="material-symbols-outlined text-sky-400 text-[16px]">analytics</span>
                                                                        <span className="text-[9px] font-black text-white uppercase tracking-widest">Market Analysis</span>
                                                                    </div>
                                                                    <span className="text-[9px] font-bold text-sky-400 bg-sky-400/10 px-1.5 py-0.5 rounded border border-sky-400/20">
                                                                        Score: {marketData.viability_score || 0}%
                                                                    </span>
                                                                </div>
                                                                <div className="text-[11px] text-slate-400 line-clamp-3">
                                                                    {typeof marketData.icp === 'object' ? (marketData.icp as any).summary || JSON.stringify(marketData.icp) : marketData.icp}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {arch?.roadmap?.length > 0 && (
                                                            <div className="bg-black/20 border border-white/5 p-4 rounded-xl inner-glow">
                                                                <div className="flex items-center gap-2 mb-3">
                                                                    <span className="material-symbols-outlined text-violet-400 text-[16px]">architecture</span>
                                                                    <span className="text-[9px] font-black text-white uppercase tracking-widest">Technical Blueprints</span>
                                                                </div>
                                                                <div className="flex flex-wrap gap-1.5">
                                                                    {arch.tech_stack?.slice(0, 3).map((tech: string, i: number) => (
                                                                        <span key={i} className="px-1.5 py-0.5 bg-violet-400/10 border border-violet-400/20 text-violet-300 rounded text-[8px] font-mono">
                                                                            {tech}
                                                                        </span>
                                                                    ))}
                                                                    {arch.tech_stack?.length > 3 && (
                                                                        <span className="text-[8px] text-slate-500 font-mono">+{arch.tech_stack.length - 3}</span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {fm && (
                                                            <div className="bg-black/20 border border-white/5 p-4 rounded-xl inner-glow">
                                                                <div className="flex items-center gap-2 mb-3">
                                                                    <span className="material-symbols-outlined text-emerald-400 text-[16px]">account_balance</span>
                                                                    <span className="text-[9px] font-black text-white uppercase tracking-widest">Budget & CFO</span>
                                                                </div>
                                                                <div className="text-[11px] font-mono text-emerald-400">
                                                                    Target MRR: ${fm.break_even_metrics?.target_mrr?.toLocaleString()}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {vc && (
                                                            <div className="bg-black/20 border border-white/5 p-4 rounded-xl inner-glow">
                                                                <div className="flex items-center justify-between mb-3">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="material-symbols-outlined text-red-500 text-[16px]">gavel</span>
                                                                        <span className="text-[9px] font-black text-white uppercase tracking-widest">VC Feedback</span>
                                                                    </div>
                                                                    <span className="text-[9px] font-bold text-red-400 bg-red-400/10 px-1.5 py-0.5 rounded border border-red-400/20">
                                                                        {vc.vc_score}% Fundable
                                                                    </span>
                                                                </div>
                                                                <div className="text-[11px] text-slate-400 line-clamp-1 italic">
                                                                    "{vc.the_bear_case?.slice(0, 40)}..."
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Expanded View Trigger (Optional: could link to full details or use a localized accordion if desired, but user asked for easy navigation) */}
                                                    <div className="pt-4 border-t border-white/5 flex justify-end">
                                                        <button 
                                                            disabled
                                                            className="text-[9px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-1 opacity-50 cursor-not-allowed"
                                                        >
                                                            Full Record Locked <span className="material-symbols-outlined text-[14px]">lock</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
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
                                                        {typeof log.action === 'object' ? JSON.stringify(log.action) : log.action}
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
                                                        {typeof log.details === 'object' ? JSON.stringify(log.details) : log.details}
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
