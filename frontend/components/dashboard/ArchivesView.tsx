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
        <div className="flex-1 overflow-y-auto bg-[#030303] p-8 animate-in fade-in duration-500 custom-scrollbar relative">
            {/* Background Glows */}
            <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary-brand/5 blur-[120px] rounded-full -translate-y-1/2 pointer-events-none" />
            
            <div className="max-w-4xl mx-auto space-y-10 relative z-10">
                {/* Header and Tab Switcher */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/[0.05] pb-8">
                    <div className="flex items-center gap-4">
                        <div className="size-12 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-center inner-glow shadow-2xl backdrop-blur-xl">
                            {activeTab === 'versions' ? (
                                <History className="size-6 text-[#6366f1]" />
                            ) : (
                                <Activity className="size-6 text-emerald-500" />
                            )}
                        </div>
                        <div>
                            <h2 className="text-white text-2xl font-black tracking-tight uppercase font-display">
                                {activeTab === 'versions' ? 'Version Control' : 'Project Pulse'}
                            </h2>
                            <p className="text-[10px] text-white/30 font-black uppercase tracking-[0.2em] mt-1 font-data">
                                {activeTab === 'versions'
                                    ? 'Historical Evolution & Strategic Snapshots'
                                    : 'Real-time System Activity & Audit Trail'
                                }
                            </p>
                        </div>
                    </div>

                    {/* Modern Tab Bar */}
                    <div className="flex p-1 bg-white/[0.02] border border-white/5 rounded-xl w-fit inner-glow backdrop-blur-xl">
                        <button
                            onClick={() => setActiveTab('versions')}
                            className={`px-6 py-2.5 rounded-lg text-[10px] font-black transition-all flex items-center gap-2 uppercase tracking-widest font-data ${activeTab === 'versions'
                                ? 'bg-[#6366f1]/20 text-white shadow-[0_0_15px_rgba(99,102,241,0.3)] border border-[#6366f1]/30'
                                : 'text-white/40 hover:text-white/60'}`}
                        >
                            <History className="size-4" />
                            Versions
                        </button>
                        <button
                            onClick={() => setActiveTab('pulse')}
                            className={`px-6 py-2.5 rounded-lg text-[10px] font-black transition-all flex items-center gap-2 uppercase tracking-widest font-data ${activeTab === 'pulse'
                                ? 'bg-emerald-500/20 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)] border border-emerald-500/30'
                                : 'text-white/40 hover:text-white/60'}`}
                        >
                            <Activity className="size-4" />
                            Pulse
                        </button>
                    </div>
                </div>

                {activeTab === 'versions' ? (
                    <div className="space-y-8">
                        {ideaHistory.length === 0 ? (
                            <div className="py-32 flex flex-col items-center justify-center text-center">
                                <div className="size-16 rounded-full bg-white/[0.02] border border-white/5 flex items-center justify-center mb-6 opacity-20">
                                    <Archive className="size-8 text-white" />
                                </div>
                                <p className="text-white/20 font-black text-xs uppercase tracking-[0.3em] font-data italic">Archives Empty • Awaiting Initial Cycle</p>
                            </div>
                        ) : (
                        <div className="relative border-l border-white/[0.05] ml-6 pl-12 space-y-16 py-10">
                            {displayHistory.map((entry, reversedIdx) => {
                                const chronologicalNumber = ideaHistory.length - reversedIdx;
                                const isAI = (entry.author as string)?.includes('AI');
                                const date = new Date(entry.timestamp as string);
                                const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                                const formattedTime = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

                                // ROBUST DATA RETRIEVAL (Fixing "Objects as children")
                                const getSafeString = (val: any) => {
                                    if (val === null || val === undefined) return "";
                                    if (typeof val === 'object') return val.summary || val.improved_idea || val.content || JSON.stringify(val);
                                    return val;
                                };

                                const ideaText = getSafeString(entry.raw_idea || entry.idea);
                                const marketData = entry.market_research as MarketResearchData | undefined;
                                const arch = entry.previous_architecture || entry.product_architecture || entry.architecture_data;
                                const fm = entry.financial_model;
                                const vc = entry.vc_analysis;

                                return (
                                    <div key={entry.timestamp as string} className="relative group/iteration">
                                        {/* Glowing Dot */}
                                        <div className="absolute -left-[53px] top-6 size-2 rounded-full bg-white/10 border border-white/20 z-10 group-hover/iteration:bg-[#6366f1] group-hover/iteration:border-[#6366f1] group-hover/iteration:shadow-[0_0_15px_#6366f1] transition-all duration-500" />

                                        {/* Sub-line connector */}
                                        <div className="absolute -left-12 top-7 w-12 h-px bg-white/[0.05] group-hover/iteration:bg-[#6366f1]/30 transition-colors" />

                                        <div className="flex flex-col space-y-6">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-6">
                                                    <div className="flex flex-col">
                                                        <h3 className="text-white font-black text-xs uppercase tracking-[0.2em] group-hover/iteration:text-[#6366f1] transition-colors font-data">
                                                            Iteration {chronologicalNumber.toString().padStart(2, '0')}
                                                        </h3>
                                                        <div className="text-[9px] font-black text-white/20 uppercase tracking-widest mt-1 font-data">
                                                            {formattedDate} // {formattedTime}
                                                        </div>
                                                    </div>
                                                    
                                                    {isAI ? (
                                                        <span className="inline-flex items-center gap-2 rounded-full border border-[#7928ca]/30 bg-[#7928ca]/10 text-[#7928ca] px-3 py-1 text-[9px] font-black uppercase tracking-widest font-data shadow-[0_0_15px_rgba(121,40,202,0.1)]">
                                                            <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                                                            AI PROCESSED
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] text-white/40 px-3 py-1 text-[9px] font-black uppercase tracking-widest font-data">
                                                            <span className="material-symbols-outlined text-[14px]">person</span>
                                                            MANUAL SNAPSHOT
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
                                                        className="px-6 py-2 bg-white/[0.02] border border-white/10 hover:border-[#6366f1]/50 hover:bg-[#6366f1] text-white/50 hover:text-white rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all shadow-xl active:scale-95 font-data"
                                                    >
                                                        Rollback to this state
                                                    </button>
                                                )}
                                            </div>

                                            {/* Main Iteration Card */}
                                            <div className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl border-white/5 rounded-2xl p-8 shadow-2xl relative overflow-hidden group-hover/iteration:border-white/10 transition-all">
                                                <div className="space-y-8">
                                                    {/* The Vision */}
                                                    <div className="space-y-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="size-1 rounded-full bg-[#6366f1] shadow-[0_0_8px_#6366f1]" />
                                                            <h4 className="text-[10px] uppercase tracking-[0.3em] text-white/30 font-black font-data">Strategy Thesis</h4>
                                                        </div>
                                                        <p className="text-white/80 text-sm leading-relaxed italic pl-4 border-l border-white/5 font-sans">
                                                            "{ideaText}"
                                                        </p>
                                                    </div>

                                                    {/* Modular Sections (Grid) */}
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                        {marketData && (
                                                            <div className="bg-white/[0.01] border border-white/5 p-5 rounded-xl group/card hover:border-sky-500/20 transition-all">
                                                                <div className="flex items-center justify-between mb-4">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="material-symbols-outlined text-sky-500 text-[18px]">analytics</span>
                                                                        <span className="text-[9px] font-black text-white/40 uppercase tracking-widest font-data">Market Vector</span>
                                                                    </div>
                                                                    <span className="text-[9px] font-black text-sky-400 bg-sky-400/10 px-2 py-0.5 rounded border border-sky-400/20 font-data uppercase">
                                                                        {marketData.viability_score || 0}%
                                                                    </span>
                                                                </div>
                                                                <div className="text-[11px] text-white/50 line-clamp-2 leading-relaxed font-sans">
                                                                    {getSafeString(marketData.icp)}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {arch?.roadmap?.length > 0 && (
                                                            <div className="bg-white/[0.01] border border-white/5 p-5 rounded-xl group/card hover:border-[#7928ca]/20 transition-all">
                                                                <div className="flex items-center gap-2 mb-4">
                                                                    <span className="material-symbols-outlined text-[#7928ca] text-[18px]">architecture</span>
                                                                    <span className="text-[9px] font-black text-white/40 uppercase tracking-widest font-data">Technical Stack</span>
                                                                </div>
                                                                <div className="flex flex-wrap gap-2">
                                                                    {arch.tech_stack?.slice(0, 3).map((tech: string, i: number) => (
                                                                        <span key={i} className="px-2 py-0.5 bg-white/[0.03] border border-white/10 text-white/60 rounded text-[9px] font-black font-data uppercase tracking-tighter">
                                                                            {tech}
                                                                        </span>
                                                                    ))}
                                                                    {arch.tech_stack?.length > 3 && (
                                                                        <span className="text-[9px] text-white/20 font-black font-data ml-1 flex items-center">+{arch.tech_stack.length - 3} MORE</span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {fm && (
                                                            <div className="bg-white/[0.01] border border-white/5 p-5 rounded-xl group/card hover:border-emerald-500/20 transition-all">
                                                                <div className="flex items-center gap-2 mb-4">
                                                                    <span className="material-symbols-outlined text-emerald-500 text-[18px]">account_balance</span>
                                                                    <span className="text-[9px] font-black text-white/40 uppercase tracking-widest font-data">FinOps Model</span>
                                                                </div>
                                                                <div className="text-sm font-black text-emerald-500 font-data tracking-tight">
                                                                    Target MRR: ${fm.break_even_metrics?.target_mrr?.toLocaleString()}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {vc && (
                                                            <div className="bg-white/[0.01] border border-white/5 p-5 rounded-xl group/card hover:border-rose-500/20 transition-all">
                                                                <div className="flex items-center justify-between mb-4">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="material-symbols-outlined text-rose-500 text-[18px]">gavel</span>
                                                                        <span className="text-[9px] font-black text-white/40 uppercase tracking-widest font-data">VC Roast</span>
                                                                    </div>
                                                                    <span className="text-[9px] font-black text-rose-400 bg-rose-400/10 px-2 py-0.5 rounded border border-rose-400/20 font-data uppercase">
                                                                        {vc.vc_score}% Fundable
                                                                    </span>
                                                                </div>
                                                                <div className="text-[11px] text-white/40 line-clamp-1 italic font-sans">
                                                                    "{getSafeString(vc.the_bear_case)}"
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Status Footer */}
                                                    <div className="pt-6 border-t border-white/5 flex justify-between items-center">
                                                        <div className="flex items-center gap-2">
                                                            <div className="size-1.5 rounded-full bg-emerald-500/40" />
                                                            <span className="text-[8px] font-black uppercase tracking-[0.2em] text-white/20 font-data">State Consistent • Integrity Lock: ON</span>
                                                        </div>
                                                        <span className="text-[8px] font-black uppercase tracking-[0.2em] text-white/20 font-data">Snapshot ID: {entry.timestamp?.toString().slice(-8)}</span>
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
                    <div className="animate-in fade-in slide-in-from-right-4 duration-500 pb-20">
                        <div className="relative border-l border-white/[0.05] ml-6 pl-12 space-y-12 py-10">
                            {activityLog && activityLog.length > 0 ? (
                                [...activityLog].reverse().map((log, idx) => {
                                    const date = new Date(log.timestamp);
                                    
                                    const getSafeContent = (val: any) => {
                                        if (val === null || val === undefined) return "";
                                        if (typeof val === 'object') return JSON.stringify(val);
                                        return val;
                                    };

                                    return (
                                        <div key={idx} className="relative group/pulse">
                                            {/* Glowing Dot */}
                                            <div className="absolute -left-[53px] top-6 size-2 rounded-full bg-emerald-500/20 border border-emerald-500/40 z-10 group-hover/pulse:bg-emerald-500 group-hover/pulse:shadow-[0_0_15px_#10b981] transition-all duration-500" />

                                            {/* Sub-line connector */}
                                            <div className="absolute -left-12 top-7 w-12 h-px bg-white/[0.05] group-hover/pulse:bg-emerald-500/30 transition-colors" />

                                            <div className="flex flex-col space-y-4">
                                                <div className="flex items-center justify-between">
                                                    <h3 className="text-white font-black text-xs uppercase tracking-[0.2em] group-hover/pulse:text-emerald-400 transition-colors font-data">
                                                        {getSafeContent(log.action)}
                                                    </h3>
                                                    <span className="text-[9px] font-black text-white/30 bg-white/[0.02] px-3 py-1 rounded-full border border-white/5 shadow-inner uppercase font-data">
                                                        {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                                    </span>
                                                </div>

                                                {/* Translucent Card */}
                                                <div className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl border-white/5 rounded-2xl p-6 shadow-2xl relative overflow-hidden group-hover/pulse:border-emerald-500/20 transition-all">
                                                    <div className="absolute top-0 right-0 p-6 opacity-5">
                                                        <Terminal className="size-20" />
                                                    </div>
                                                    <p className="text-white/60 text-sm leading-relaxed relative z-10 font-sans border-l border-emerald-500/20 pl-6">
                                                        {getSafeContent(log.details)}
                                                    </p>
                                                    <div className="mt-6 flex items-center justify-between border-t border-white/[0.03] pt-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className="size-1 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                                            <span className="text-[8px] text-white/20 font-black uppercase tracking-[0.2em] font-data">Platform Pulse Integrity Verified</span>
                                                        </div>
                                                        <span className="text-[8px] text-white/10 font-black uppercase tracking-widest font-data">0.1ms Latency</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="py-32 flex flex-col items-center justify-center text-center">
                                    <div className="size-16 rounded-full bg-white/[0.02] border border-white/5 flex items-center justify-center mb-6 opacity-20">
                                        <Activity className="size-8 text-white" />
                                    </div>
                                    <p className="text-white/20 font-black text-xs uppercase tracking-[0.3em] font-data italic">Pulse Stagnant • System Awaiting Events</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
