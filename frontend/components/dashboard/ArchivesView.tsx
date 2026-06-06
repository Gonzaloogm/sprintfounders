"use client";

import React from "react";
import { Archive, Terminal, Activity, History, Sparkles, User, BarChart3, Layers, Landmark, Gavel, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import ReactMarkdown from "react-markdown";

interface MarketResearchData {
    viability_scoring?: {
        pain_score?: number;
        saturation_score?: number;
        technical_score?: number;
        monetization_score?: number;
        viability_notes?: string;
    };
    icp?: string;
    market_size_estimation?: string;
    competitors?: Array<{ name: string, weakness: string }>;
    strategic_differentiators?: string[];
    viability_notes?: string;
}

export interface Snapshot {
    timestamp: string | number | Date;
    raw_idea?: string;
    idea?: string;
    author?: string;
    market_research?: {
        viability_scoring?: {
            pain_score?: number;
            saturation_score?: number;
            technical_score?: number;
            monetization_score?: number;
            viability_notes?: string;
        };
        icp?: string;
        market_size_estimation?: string;
        strategic_differentiators?: string[];
    };
    financial_model?: {
        revenue_projections?: {
            year_1_projection?: string | number;
        };
        monetization_strategy?: string;
        unit_economics?: {
            estimated_cac?: number;
            estimated_ltv?: number;
        };
    };
    vc_analysis?: {
        vc_score?: number;
        the_bear_case?: string;
    };
    type?: string;
    message?: string;
    [key: string]: any;
}

interface ArchivesViewProps {
    workspaceId: string;
    activityLog: Snapshot[];
    onRestoreVersion: (snapshot: Snapshot) => void;
    currentIdea?: string;
    isBusy?: boolean;
}

export const ArchivesView = ({
    workspaceId,
    activityLog,
    onRestoreVersion,
    currentIdea,
    isBusy = false
}: ArchivesViewProps) => {
    const [activeTab, setActiveTab] = React.useState<'versions' | 'pulse'>('versions');
    const [selectedIdx, setSelectedIdx] = React.useState<number>(0);
    const [ideaHistory, setIdeaHistory] = React.useState<Snapshot[]>([]);
    const [projectEvents, setProjectEvents] = React.useState<any[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);

    const fetchVersions = React.useCallback(async () => {
        setIsLoading(true);
        try {
            const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
            const res = await fetch(`${API_BASE}/api/v1/workspaces/${workspaceId}/versions`);
            if (res.ok) {
                const data = await res.json();
                setIdeaHistory(data || []);
            }
        } catch (error) {
            console.error("Error fetching versions:", error);
        } finally {
            setIsLoading(false);
        }
    }, [workspaceId]);

    const fetchEvents = React.useCallback(async () => {
        setIsLoading(true);
        try {
            const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
            const res = await fetch(`${API_BASE}/api/v1/workspaces/${workspaceId}/events`);
            if (res.ok) {
                const data = await res.json();
                setProjectEvents(data || []);
            }
        } catch (error) {
            console.error("Error fetching events:", error);
        } finally {
            setIsLoading(false);
        }
    }, [workspaceId]);

    const handleManualSave = async () => {
        setIsLoading(true);
        try {
            const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
            await fetch(`${API_BASE}/api/v1/workspaces/${workspaceId}/save-version`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
            });
            await fetchVersions();
        } catch (error) {
            console.error("Error saving version:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleRestoreVersion = async (snapshot: Snapshot) => {
        const confirmed = window.confirm(
            `Restore to ${snapshot.version_label || 'this version'}?\n\n` +
            `Your current state will be auto-saved before restoring.\n` +
            `The Builder output will need to be regenerated after restore.`
        );
        if (!confirmed) return;
        
        const snapshotToRestore = { ...snapshot };
        delete snapshotToRestore.builder_data;
        
        onRestoreVersion(snapshotToRestore);
    };

    React.useEffect(() => {
        if (activeTab === 'versions') fetchVersions();
        else fetchEvents();
    }, [fetchVersions, fetchEvents, activeTab]);

    const displayHistory = [...(ideaHistory || [])].reverse();
    const currentEntry = displayHistory[selectedIdx];

    const getSafeString = (val: any) => {
        if (val === null || val === undefined) return "";
        if (typeof val === 'object') return val.summary || val.improved_idea || val.content || JSON.stringify(val);
        return val;
    };

    return (
        <div className="flex-1 flex flex-row overflow-hidden min-h-0 bg-[#030303] animate-in fade-in duration-500 relative">
            {/* Sidebar: Version List */}
            <div className="w-[320px] border-r border-white/5 flex flex-col bg-[#050505] shrink-0">
                <div className="p-6 border-b border-white/5">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                            <h2 className="text-white text-xs font-black tracking-[0.2em] uppercase font-data flex items-center gap-2">
                                <History className="size-3.5 text-primary-brand" />
                                {activeTab === 'versions' ? 'Version Control' : 'Pulse Registry'}
                            </h2>
                            {activeTab === 'versions' && (
                                <button
                                    onClick={handleManualSave}
                                    disabled={isBusy || isLoading}
                                    className="flex items-center gap-2 px-3 py-1.5 text-[10px] 
                                               border border-white/10 text-white/60 hover:bg-white/5
                                               hover:text-white hover:border-white/20 
                                               rounded-lg transition-colors font-mono uppercase tracking-widest disabled:opacity-50"
                                >
                                    <Save className="size-3" />
                                    SAVE
                                </button>
                            )}
                        </div>
                        {isBusy && (
                            <div className="flex items-center gap-2">
                                <span className="text-[7px] text-primary-brand font-black uppercase tracking-[0.2em]">Processing</span>
                                <div className="size-1 bg-primary-brand rounded-full animate-bounce" />
                            </div>
                        )}
                    </div>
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

                <div className="flex-1 overflow-y-auto custom-scrollbar bg-grid-white/[0.02] min-h-0">
                    {activeTab === 'versions' ? (
                        <div className="divide-y divide-white/5">
                            {isLoading ? (
                                <div className="p-12 flex flex-col items-center justify-center gap-4 opacity-40">
                                    <Activity className="size-6 text-primary-brand animate-spin" />
                                    <span className="text-[10px] font-black uppercase tracking-[0.3em]">Querying Ledger...</span>
                                </div>
                            ) : ideaHistory.length === 0 ? (
                                <div className="p-12 text-center opacity-40 py-24 flex flex-col items-center gap-4">
                                    <div className="p-4 bg-white/[0.02] border border-white/10 rounded-2xl">
                                        <History className="size-8 mx-auto" />
                                    </div>
                                    <p className="text-[10px] uppercase font-black tracking-widest leading-relaxed">
                                        Initial Sprint Protocol Active<br />
                                        <span className="text-white/20 font-bold mt-2 inline-block">No iterations recorded yet.</span>
                                    </p>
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
                                                "w-full p-6 text-left transition-all hover:bg-white/[0.02] group relative border-b border-white/[0.02]",
                                                isActive ? "bg-primary-brand/[0.03]" : "bg-transparent"
                                            )}
                                        >
                                            {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary-brand" />}
                                            <div className="flex flex-col gap-1">
                                              <div className="flex items-center justify-between">
                                                <span className="text-white font-mono text-sm font-bold">
                                                  {entry.version_label || `v${(ideaHistory.length - idx).toString().padStart(2, '0')}.0`}
                                                </span>
                                                <span className="text-slate-500 text-[10px]">
                                                  {new Date(entry.timestamp as string).toLocaleDateString('en-US', {
                                                    month: 'short', day: 'numeric', year: 'numeric',
                                                    hour: '2-digit', minute: '2-digit'
                                                  })}
                                                </span>
                                              </div>
                                              
                                              <span className="text-slate-400 text-xs">
                                                Triggered by: {entry.triggered_by || entry.author || 'Manual save'}
                                              </span>
                                              
                                              {/* Phase badges */}
                                              <div className="flex flex-wrap gap-1 mt-1">
                                                {(entry.phases_completed || []).map((phase: string) => (
                                                  <span key={phase} 
                                                        className="text-[9px] px-2 py-0.5 rounded-full 
                                                                   bg-emerald-500/10 text-emerald-400 
                                                                   border border-emerald-500/20">
                                                    {phase}
                                                  </span>
                                                ))}
                                              </div>
                                              
                                              {/* Scores */}
                                              {(entry.viability_score || entry.vc_score) && (
                                                <div className="flex gap-3 mt-1">
                                                  {entry.viability_score && (
                                                    <span className="text-[10px] text-blue-400 font-bold">
                                                      Viability: {entry.viability_score}/100
                                                    </span>
                                                  )}
                                                  {entry.vc_score && (
                                                    <span className="text-[10px] text-purple-400 font-bold">
                                                      VC: {entry.vc_score}/100
                                                    </span>
                                                  )}
                                                </div>
                                              )}
                                              
                                              <p className={cn(
                                                "text-[11px] line-clamp-2 leading-relaxed font-medium uppercase tracking-tight mt-2",
                                                isActive ? "text-white" : "text-white/60"
                                              )}>
                                                {getSafeString(entry.raw_idea || entry.idea || entry.rationale)}
                                              </p>
                                            </div>
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    ) : (
                        <div className="divide-y divide-white/5">
                            {isLoading ? (
                                <div className="p-12 flex flex-col items-center justify-center gap-4 opacity-40">
                                    <Activity className="size-6 text-emerald-500 animate-spin" />
                                    <span className="text-[10px] font-black uppercase tracking-[0.3em]">Syncing Pulses...</span>
                                </div>
                            ) : projectEvents.length > 0 ? (
                                projectEvents.map((log, idx) => (
                                    <div key={idx} className="p-6 transition-all hover:bg-white/[0.01]">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <Activity className="size-3 text-emerald-500" />
                                                <span className="text-[9px] font-black text-white/40 uppercase tracking-widest">{log.type || 'System Event'}</span>
                                            </div>
                                            <span className="text-[8px] font-bold text-white/20 uppercase font-data">{new Date(log.created_at).toLocaleTimeString()}</span>
                                        </div>
                                        <p className="text-[10px] text-white/30 truncate leading-relaxed">{log.message || 'Operational record localized'}</p>
                                    </div>
                                ))
                            ) : (
                                <div className="py-24 text-center opacity-40 flex flex-col items-center gap-4">
                                    <div className="p-4 bg-white/[0.02] border border-white/10 rounded-2xl text-emerald-500/30">
                                        <Activity className="size-8 mx-auto" />
                                    </div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.3em]">No recent activity pulses</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Persistent Thesis Block */}
                <div className="p-6 border-t border-white/5 bg-[#030303]">
                    <h3 className="text-[9px] font-black text-primary-brand uppercase tracking-[0.3em] mb-3 flex items-center gap-2">
                        <Sparkles className="size-3" />
                        Current Thesis
                    </h3>
                    <p className="text-[10px] text-white/60 line-clamp-3 leading-relaxed uppercase tracking-tight font-medium">
                        {getSafeString(currentEntry?.raw_idea || currentEntry?.idea || currentIdea) || "No active thesis established."}
                    </p>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-12 bg-transparent relative inner-glow">
                {activeTab === 'versions' && currentEntry ? (
                    <div className="max-w-5xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {/* Entry Header */}
                        <div className="flex items-center justify-between border-b border-white/5 pb-10">
                            <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                    <h1 className="text-white text-5xl font-black tracking-tighter uppercase font-display italic">
                                        Iteration {(ideaHistory.length - selectedIdx).toString().padStart(2, '0')}
                                    </h1>
                                    {(currentEntry.author as string)?.includes('AI') && (
                                        <div className="px-3 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-full text-[9px] font-black tracking-[0.3em] uppercase">AI Sync</div>
                                    )}
                                </div>
                                <p className="text-[10px] text-white/40 font-bold uppercase tracking-[0.4em] font-data flex items-center gap-2">
                                    <Terminal className="size-3" />
                                    SNAPSHOT RECORDED: {new Date(currentEntry.timestamp as string).toLocaleString()}
                                </p>
                            </div>
                            {selectedIdx !== 0 && (
                                <button
                                    onClick={() => handleRestoreVersion(currentEntry)}
                                    className="px-8 py-4 bg-white/5 border border-white/10 text-white/80 hover:bg-white/10 hover:text-white text-[10px] font-black uppercase tracking-[0.3em] rounded-xl shadow-none transition-all active:scale-95 flex items-center gap-3"
                                >
                                    Rollback Protocol
                                </button>
                            )}
                        </div>

                        {/* Idea Card */}
                        <div className="obsidian-card p-10 relative overflow-hidden group inner-glow">
                            <div className="absolute top-0 left-0 w-1 h-full bg-primary-brand/30" />
                            <h3 className="text-[10px] font-black text-primary-brand uppercase tracking-[0.4em] mb-6 flex items-center gap-2">
                                <Sparkles className="size-3" />
                                Strategic Thesis
                            </h3>
                            <p className="text-white text-2xl font-black leading-tight uppercase italic tracking-tight">
                                &quot;{getSafeString(currentEntry.raw_idea || currentEntry.idea)}&quot;
                            </p>
                        </div>

                        {/* Analysis Grid: Three-Column Dashboard */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {/* Market Viability */}
                            <div className="obsidian-card p-8 hover:border-sky-500/30 transition-all inner-glow flex flex-col gap-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="size-8 rounded-lg bg-sky-500/10 flex items-center justify-center border border-sky-500/20">
                                            <BarChart3 className="size-4 text-sky-400" />
                                        </div>
                                        <span className="text-[10px] font-black text-white/40 uppercase tracking-widest font-data">Market Viability</span>
                                    </div>
                                    <span className="text-2xl font-black text-sky-400 font-data italic">
                                        {currentEntry.market_research?.viability_scoring ? 
                                            ((currentEntry.market_research.viability_scoring.pain_score || 0) + 
                                             (currentEntry.market_research.viability_scoring.saturation_score || 0) + 
                                             (currentEntry.market_research.viability_scoring.technical_score || 0) + 
                                             (currentEntry.market_research.viability_scoring.monetization_score || 0)) 
                                            : '0'}%
                                    </span>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-white/30 text-[9px] font-black uppercase tracking-widest">Target ICP</p>
                                    <p className="text-white/60 text-xs leading-relaxed uppercase tracking-tight line-clamp-2">{getSafeString(currentEntry.market_research?.icp) || "Pending Research..."}</p>
                                </div>
                            </div>

                            {/* Revenue Model */}
                            <div className="obsidian-card p-8 hover:border-emerald-500/30 transition-all inner-glow flex flex-col gap-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="size-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                            <Landmark className="size-4 text-emerald-400" />
                                        </div>
                                        <span className="text-[10px] font-black text-white/40 uppercase tracking-widest font-data">Revenue Model</span>
                                    </div>
                                    <span className="text-xl font-black text-emerald-400 font-data italic">
                                        {currentEntry.financial_model?.revenue_projections?.year_1_projection ? `$${currentEntry.financial_model.revenue_projections.year_1_projection}` : 'TBD'}
                                    </span>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-white/30 text-[9px] font-black uppercase tracking-widest">Monetization Strategy</p>
                                    <p className="text-white/60 text-xs leading-relaxed uppercase tracking-tight line-clamp-3">
                                        {getSafeString(currentEntry.financial_model?.monetization_strategy) || "Awaiting financial audit..."}
                                    </p>
                                </div>
                            </div>

                            {/* Tech Stack */}
                            <div className="obsidian-card p-8 hover:border-purple-500/30 transition-all inner-glow flex flex-col gap-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="size-8 rounded-lg bg-purple-500/10 flex items-center justify-center border border-purple-500/20">
                                            <Layers className="size-4 text-purple-400" />
                                        </div>
                                        <span className="text-[10px] font-black text-white/40 uppercase tracking-widest font-data">Tech Stack</span>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {currentEntry.product_architecture?.tech_stack?.slice(0, 8).map((tech: string, i: number) => (
                                        <span key={tech} className="px-2 py-1 bg-white/[0.03] border border-white/10 rounded text-[8px] text-white/60 font-black uppercase tracking-widest">
                                            {tech}
                                        </span>
                                    )) || (
                                            <p className="text-white/20 text-[9px] font-black uppercase tracking-[0.2em]">Architecture Pending</p>
                                        )}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : activeTab === 'pulse' ? (
                    <div className="max-w-4xl mx-auto py-12 space-y-10 animate-in fade-in duration-500">
                        {projectEvents.length > 0 ? (
                            projectEvents.map((log, idx) => (
                                <div key={idx} className="flex gap-10 group">
                                    <div className="flex flex-col items-center">
                                        <div className="size-2.5 rounded-full bg-emerald-500/40 border border-emerald-500/60 group-hover:bg-emerald-500 transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)]" />
                                        <div className="w-px h-full bg-gradient-to-b from-emerald-500/20 to-transparent my-4" />
                                    </div>
                                    <div className="flex-1 pb-12">
                                        <div className="flex items-center justify-between mb-6">
                                            <div className="flex items-center gap-4">
                                                <h4 className="text-white text-[14px] font-black uppercase tracking-[0.2em] italic">{log.type || 'System Event'}</h4>
                                                <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[8px] text-emerald-500 font-black uppercase tracking-widest">LIVE_PULSE</div>
                                            </div>
                                            <span className="text-[10px] text-white/20 font-bold font-data italic tracking-[0.2em]">{new Date(log.created_at).toLocaleString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                                        </div>
                                        <div className="obsidian-card p-8 text-white/60 text-[11px] leading-relaxed uppercase tracking-widest font-medium inner-glow border-emerald-500/10 hover:border-emerald-500/30 transition-all">
                                            {log.message || "SYSTEM_OPERATIONAL_RECORD: Captured successfully in secure project ledger."}
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="py-24 text-center opacity-40">
                                <Activity className="size-16 mx-auto mb-8 text-emerald-500/30" />
                                <h3 className="text-lg font-black uppercase tracking-[0.8em] text-white/20 mb-4">Pulse Inactive</h3>
                                <p className="text-[10px] font-black uppercase tracking-[0.4em] italic leading-relaxed"> No real-time neural activity captured in current session.</p>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center opacity-20">
                        <div className="size-32 bg-white/[0.02] border border-white/10 rounded-full flex items-center justify-center mb-10 inner-glow">
                            <History className="size-16" />
                        </div>
                        <h2 className="text-3xl font-black uppercase tracking-[1em] italic text-primary-brand pl-4">Selection Pending</h2>
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] mt-4 opacity-50">Sprint Iteration Ledger Synchronized</p>
                    </div>
                )}
            </div>
        </div>
    );
};
