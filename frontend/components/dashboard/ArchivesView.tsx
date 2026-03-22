"use client";

import React from "react";
import { Archive, Terminal, Activity, History, Sparkles, User, BarChart3, Layers, Landmark, Gavel } from "lucide-react";
import { cn } from "@/lib/utils";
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
    const [selectedIdx, setSelectedIdx] = React.useState<number>(0);

    const displayHistory = [...(ideaHistory || [])].reverse();
    const currentEntry = displayHistory[selectedIdx];

    const getSafeString = (val: any) => {
        if (val === null || val === undefined) return "";
        if (typeof val === 'object') return val.summary || val.improved_idea || val.content || JSON.stringify(val);
        return val;
    };

    return (
        <div className="flex-1 flex overflow-hidden bg-[#030303] animate-in fade-in duration-500 relative">
            {/* Sidebar: Version List */}
            <div className="w-[320px] border-r border-white/5 flex flex-col bg-[#050505] shrink-0">
                <div className="p-6 border-b border-white/5">
                    <h2 className="text-white text-xs font-black tracking-[0.2em] uppercase font-data mb-4 flex items-center gap-2">
                        <History className="size-3.5 text-primary-brand" />
                        Version Control
                    </h2>
                    <div className="flex p-1 bg-white/[0.02] border border-white/5 rounded-lg">
                        <button 
                            onClick={() => setActiveTab('versions')}
                            className={cn(
                                "flex-1 py-1.5 rounded-md text-[9px] font-black uppercase tracking-widest transition-all",
                                activeTab === 'versions' ? "bg-white/5 text-white shadow-lg" : "text-white/30 hover:text-white/50"
                            )}
                        >Versions</button>
                        <button 
                            onClick={() => setActiveTab('pulse')}
                            className={cn(
                                "flex-1 py-1.5 rounded-md text-[9px] font-black uppercase tracking-widest transition-all",
                                activeTab === 'pulse' ? "bg-white/5 text-white shadow-lg" : "text-white/30 hover:text-white/50"
                            )}
                        >Pulse</button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {activeTab === 'versions' ? (
                        <div className="divide-y divide-white/5">
                            {(!ideaHistory || ideaHistory.length === 0) ? (
                                <div className="p-8 text-center opacity-20 py-20">
                                    <Archive className="size-8 mx-auto mb-4" />
                                    <p className="text-[10px] uppercase font-black tracking-widest leading-relaxed">No iterations recorded<br/>for this sprint yet.</p>
                                </div>
                            ) : (
                                displayHistory.map((entry, idx) => {
                                    const date = new Date(entry.timestamp as string);
                                    const isActive = selectedIdx === idx;
                                    return (
                                        <button
                                            key={idx}
                                            onClick={() => setSelectedIdx(idx)}
                                            className={cn(
                                                "w-full p-4 text-left transition-all hover:bg-white/[0.02] group",
                                                isActive && "bg-primary-brand/5 border-l-2 border-primary-brand"
                                            )}
                                        >
                                            <div className="flex items-center justify-between mb-2">
                                                <span className={cn(
                                                    "text-[10px] font-black uppercase tracking-widest",
                                                    isActive ? "text-primary-brand" : "text-white/40"
                                                )}>
                                                    v{(ideaHistory.length - idx).toString().padStart(2, '0')}
                                                </span>
                                                <span className="text-[8px] font-bold text-white/20 uppercase">
                                                    {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                            <p className={cn(
                                                "text-[11px] line-clamp-2 leading-relaxed font-medium",
                                                isActive ? "text-white" : "text-white/60"
                                            )}>
                                                {getSafeString(entry.raw_idea || entry.idea)}
                                            </p>
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    ) : (
                        <div className="p-4 space-y-4">
                            {/* Pulse content preview or full list */}
                            <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em] text-center py-8">Activity Pulse Stream Active</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-10 bg-[#030303] relative">
                {activeTab === 'versions' && currentEntry ? (
                    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Entry Header */}
                        <div className="flex items-center justify-between border-b border-white/5 pb-8">
                            <div>
                                <h1 className="text-white text-3xl font-black tracking-tight uppercase font-display flex items-center gap-4">
                                    Iteration {(ideaHistory.length - selectedIdx).toString().padStart(2, '0')}
                                    {(currentEntry.author as string)?.includes('AI') && (
                                        <span className="text-[10px] font-black px-3 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-full tracking-widest">AI GENERATED</span>
                                    )}
                                </h1>
                                <p className="text-[10px] text-white/40 font-bold uppercase tracking-[0.3em] mt-2 font-data">
                                    Snapshot Recorded: {new Date(currentEntry.timestamp as string).toLocaleString()}
                                </p>
                            </div>
                            {selectedIdx !== 0 && (
                                <button
                                    onClick={() => onRestoreVersion(currentEntry)}
                                    className="px-8 py-3 bg-white/5 border border-white/10 hover:bg-primary-brand hover:border-primary-brand text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-2xl transition-all active:scale-95"
                                >Rollback Workspace</button>
                            )}
                        </div>

                        {/* Idea Card */}
                        <div className="bg-white/[0.02] border border-white/5 p-8 rounded-2xl shadow-2xl">
                            <h3 className="text-[10px] font-black text-primary-brand uppercase tracking-[0.3em] mb-4">Strategic Thesis</h3>
                            <p className="text-white text-lg font-medium leading-relaxed italic border-l-2 border-white/10 pl-6">
                                "{getSafeString(currentEntry.raw_idea || currentEntry.idea)}"
                            </p>
                        </div>

                        {/* Analysis Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {currentEntry.market_research && (
                                <div className="p-6 bg-white/[0.01] border border-white/5 rounded-2xl hover:border-sky-500/20 transition-all">
                                    <div className="flex items-center justify-between mb-6">
                                        <div className="flex items-center gap-2">
                                            <BarChart3 className="size-4 text-sky-400" />
                                            <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Market Viability</span>
                                        </div>
                                        <span className="text-xs font-black text-sky-400">{currentEntry.market_research.viability_score}%</span>
                                    </div>
                                    <p className="text-white/60 text-xs leading-relaxed line-clamp-3">{getSafeString(currentEntry.market_research.icp)}</p>
                                </div>
                            )}

                            {currentEntry.vc_analysis && (
                                <div className="p-6 bg-white/[0.01] border border-white/5 rounded-2xl hover:border-rose-500/20 transition-all">
                                    <div className="flex items-center justify-between mb-6">
                                        <div className="flex items-center gap-2">
                                            <Gavel className="size-4 text-rose-400" />
                                            <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">VC Assessment</span>
                                        </div>
                                        <span className="text-xs font-black text-rose-400">{currentEntry.vc_analysis.vc_score}%</span>
                                    </div>
                                    <p className="text-white/60 text-xs leading-relaxed italic line-clamp-3">"{getSafeString(currentEntry.vc_analysis.the_bear_case)}"</p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : activeTab === 'pulse' ? (
                     <div className="max-w-3xl mx-auto py-10 space-y-8 animate-in fade-in duration-500">
                        {activityLog && activityLog.length > 0 ? (
                            [...activityLog].reverse().map((log, idx) => (
                                <div key={idx} className="flex gap-6 group">
                                    <div className="flex flex-col items-center">
                                        <div className="size-2 rounded-full bg-emerald-500/40 border border-emerald-500/60 group-hover:bg-emerald-500 transition-all" />
                                        <div className="w-px h-full bg-white/5 my-2" />
                                    </div>
                                    <div className="flex-1 pb-10">
                                        <div className="flex items-center justify-between mb-4">
                                            <h4 className="text-white text-[11px] font-black uppercase tracking-widest">{log.action || 'System Event'}</h4>
                                            <span className="text-[9px] text-white/20 font-bold">{new Date(log.timestamp).toLocaleTimeString()}</span>
                                        </div>
                                        <div className="p-6 bg-white/[0.02] border border-white/5 rounded-xl text-white/60 text-xs leading-relaxed">
                                            {log.details || JSON.stringify(log)}
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="py-20 text-center opacity-20">
                                <Activity className="size-12 mx-auto mb-4" />
                                <p className="text-xs font-black uppercase tracking-[0.4em]">No recent activity pulses</p>
                            </div>
                        )}
                     </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-20">
                        <History className="size-20 mb-8" />
                        <h2 className="text-2xl font-black uppercase tracking-[0.4em]">Select an Iteration</h2>
                        <p className="text-xs font-bold uppercase tracking-widest mt-2">Historical Records Online</p>
                    </div>
                )}
            </div>
        </div>
    );
};
