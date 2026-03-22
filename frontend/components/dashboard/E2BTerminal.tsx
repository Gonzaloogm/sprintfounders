"use client";

import { useState, useEffect } from "react";
import { PanelRightClose, Check, Copy, Maximize2, Minimize2, Download, MonitorPlay, PowerOff, Layout, Terminal } from "lucide-react";
import { formatDataForClipboard } from "@/lib/formatDataForClipboard";

interface Workstream {
    name: string;
    icon: string;
    iconColor: string;
    status: string;
    statusColor: string;
    progress: number;
    detail: React.ReactNode;
}

const initialWorkstreams: Workstream[] = [];

interface GeneratedAsset {
    name: string;
    size: string;
    time: string;
    icon: string;
    iconBg: string;
    iconColor: string;
}

const initialAssets: GeneratedAsset[] = [];

interface MilestoneDay {
    label: string;
    day: number;
    isActive: boolean;
    isPast: boolean;
}

const days: MilestoneDay[] = [
    { label: "MON", day: 12, isActive: false, isPast: true },
    { label: "TUE", day: 13, isActive: true, isPast: false },
    { label: "WED", day: 14, isActive: false, isPast: false },
    { label: "THU", day: 15, isActive: false, isPast: false },
];

function ProgressBar({
    progress,
    colorClass,
}: {
    progress: number;
    colorClass: string;
}) {
    return (
        <div className="w-full bg-black/40 h-1.5 rounded-full overflow-hidden mb-2 border border-white/5 inner-glow">
            <div
                className={`${colorClass} h-full rounded-full transition-all duration-1000 ease-out`}
                style={{ width: `${progress}%` }}
            />
        </div>
    );
}

interface E2BTerminalProps {
    activeAgentName?: string;
    productArchitecture?: any;
    marketResearch?: any;
    builderData?: {
        generated_code?: string;
        files?: Record<string, string>;
        execution_logs?: string;
        live_url?: string;
        status?: string;
    };
    activeTab?: "terminal" | "preview";
    setActiveTab?: (tab: "terminal" | "preview") => void;
    onClose?: () => void;
}

export default function E2BTerminal({
    activeAgentName,
    productArchitecture,
    marketResearch,
    builderData,
    onClose,
    activeTab: propActiveTab,
    setActiveTab: propSetActiveTab
}: E2BTerminalProps = {}) {
    const [isPreviewActive, setIsPreviewActive] = useState(false);
    const [viewMode, setViewMode] = useState<"split" | "tabbed">("split");

    // Use prop if available, otherwise use local state
    const [localActiveTab, setLocalActiveTab] = useState<"terminal" | "preview">("terminal");
    const activeTab = propActiveTab || localActiveTab;
    const setActiveTab = propSetActiveTab || setLocalActiveTab;

    const [activeFile, setActiveFile] = useState<string | null>(null);

    useEffect(() => {
        if (builderData?.files) {
            const files = Object.keys(builderData.files);
            if (files.length > 0 && (!activeFile || !files.includes(activeFile))) {
                setActiveFile(files[0]);
            }
        }
    }, [builderData?.files, activeFile]);

    // Reset preview to dormant whenever a new live_url appears (new build)
    useEffect(() => {
        setIsPreviewActive(false);
    }, [builderData?.live_url]);

    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (copied) {
            const timer = setTimeout(() => setCopied(false), 2000);
            return () => clearTimeout(timer);
        }
    }, [copied]);

    const handleCopy = (text: string) => {
        if (text) {
            navigator.clipboard.writeText(text);
            setCopied(true);
        }
    };

    return (
        <div className="w-full h-full bg-[#0a0a0c]/80 flex flex-col min-h-0 backdrop-blur-xl inner-glow border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
            {/* Header */}
            <div className="p-4 border-b border-white/5 flex justify-between items-center bg-white/5">
                <div className="flex items-center gap-3">
                    <div className="size-6 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                        <Terminal className="size-3.5" />
                    </div>
                    <h2 className="text-white text-[10px] font-black uppercase tracking-[0.2em]">
                        E2B Cloud Terminal
                    </h2>
                </div>
                <div className="flex gap-2 text-slate-500 text-[10px] font-mono tracking-widest uppercase opacity-50">
                    Live Session Active • Sync: 100%
                </div>
            </div>

            {/* Console Tabs & Mode Toggle */}
            <div className="flex justify-between items-center px-4 border-b border-white/5 bg-black/40 backdrop-blur-md">
                <div className="flex">
                    <button
                        onClick={() => setActiveTab("terminal")}
                        className={`px-4 py-3 text-[10px] font-black uppercase tracking-[0.2em] transition-all border-b-2 relative ${activeTab === "terminal" ? "text-primary-brand border-primary-brand" : "text-slate-500 border-transparent hover:text-slate-300"}`}
                    >
                        Terminal
                        {activeTab === "terminal" && <div className="absolute inset-0 bg-primary-brand/5 blur-sm -z-10" />}
                    </button>
                    <button
                        onClick={() => setActiveTab("preview")}
                        className={`px-4 py-3 text-[10px] font-black uppercase tracking-[0.2em] transition-all border-b-2 relative ${activeTab === "preview" ? "text-primary-brand border-primary-brand" : "text-slate-500 border-transparent hover:text-slate-300"}`}
                    >
                        Live Preview
                        {activeTab === "preview" && <div className="absolute inset-0 bg-primary-brand/5 blur-sm -z-10" />}
                    </button>
                </div>
                <button 
                    onClick={() => setViewMode(viewMode === "split" ? "tabbed" : "split")}
                    className={`p-1.5 rounded-lg border transition-all flex items-center gap-2 text-[8px] font-bold uppercase tracking-widest ${viewMode === "split" ? "bg-primary-brand/20 border-primary-brand/30 text-primary-brand" : "text-slate-500 border-white/5 hover:border-white/10"}`}
                >
                    <Layout className="size-3" />
                    {viewMode === "split" ? "Split View" : "Tabs"}
                </button>
            </div>

            {/* Split or Tabbed Content */}
            <div className={`flex-1 overflow-hidden flex ${viewMode === "split" ? "flex-row" : "flex-col"} p-4 animate-in fade-in duration-500 min-h-0 bg-[#030303]/40`}>
                {/* Terminal Section */}
                {(viewMode === "split" || activeTab === "terminal") && (
                    <div className="flex-1 min-h-0 bg-black/60 rounded-xl p-4 font-mono text-[11px] border border-white/10 shadow-2xl overflow-hidden flex flex-col group relative">
                        <div className="absolute top-2 right-2 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                                onClick={() => handleCopy(builderData?.execution_logs || "")}
                                className="p-1.5 hover:bg-white/5 rounded text-slate-500 hover:text-white"
                                title="Copy Logs"
                            >
                                <Copy className="size-3" />
                            </button>
                        </div>
                        <div className="flex items-center gap-2 mb-3 shrink-0">
                            <div className="size-2 rounded-full bg-red-500/50"></div>
                            <div className="size-2 rounded-full bg-amber-500/50"></div>
                            <div className="size-2 rounded-full bg-green-500/50"></div>
                            <span className="text-[8px] text-slate-600 font-black uppercase tracking-[0.2em] ml-2">Sandbox Console</span>
                        </div>
                        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
                            <div className="space-y-2">
                                {builderData?.execution_logs ? (
                                    <pre className="text-slate-300 whitespace-pre-wrap leading-relaxed">
                                        {builderData.execution_logs}
                                    </pre>
                                ) : (
                                    <>
                                        <p className="text-green-500 flex gap-2">
                                            <span className="opacity-50">sh-3.2$</span>
                                            <span>system --status</span>
                                        </p>
                                        <p className="text-slate-400 font-mono">Ready for E2B Sandbox Execution...</p>
                                        <p className="text-slate-500 mt-4 leading-relaxed italic font-mono">
                                            &gt; System standing by... Awaiting MVP Builder execution.
                                            <span className="inline-block w-2 h-4 bg-green-500/50 ml-1 animate-pulse align-middle"></span>
                                        </p>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Preview Section */}
                {(viewMode === "split" || activeTab === "preview") && (
                    <div className="flex-1 bg-black/60 border border-white/10 rounded-xl overflow-hidden flex flex-col relative inner-glow shadow-2xl ml-4">
                        {!builderData?.live_url ? (
                            // No URL yet — original "deploy first" placeholder
                            <div className="flex-1 border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center p-6 text-center m-4 bg-[#16161a]/40 inner-glow">
                                <MonitorPlay className="size-8 text-slate-700 mb-4" />
                                <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Preview Inactive</p>
                                <p className="text-slate-600 text-[10px] mt-2 max-w-[180px] leading-relaxed">Deploy an app via the terminal to see a live preview here.</p>
                            </div>
                        ) : !isPreviewActive ? (
                            // URL exists but preview is paused — dormant state
                            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-6">
                                <div className="size-16 rounded-2xl bg-[#16161a]/60 border border-white/5 flex items-center justify-center inner-glow shadow-2xl backdrop-blur-md">
                                    <MonitorPlay className="size-7 text-slate-600" />
                                </div>
                                <div className="space-y-2">
                                    <p className="text-white text-xs font-black uppercase tracking-widest">Preview Paused</p>
                                    <p className="text-slate-500 text-[10px] max-w-[200px] leading-relaxed uppercase tracking-tight">
                                        The sandbox iframe only loads when you activate it.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setIsPreviewActive(true)}
                                    className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-white text-xs font-bold rounded-lg transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
                                >
                                    <MonitorPlay className="size-3.5" />
                                    Power On Live Preview
                                </button>
                            </div>
                        ) : (
                            // Active — render iframe with floating stop button
                            <>
                                <div className="absolute top-2 right-2 z-10">
                                    <button
                                        onClick={() => setIsPreviewActive(false)}
                                        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-background-dark/80 backdrop-blur-sm border border-white/10 hover:border-red-500/40 text-slate-400 hover:text-red-400 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all shadow-xl"
                                        title="Stop Preview"
                                    >
                                        <PowerOff className="size-3" />
                                        Stop Preview
                                    </button>
                                </div>
                                <iframe
                                    src={builderData.live_url}
                                    className="w-full h-full border-0 bg-white"
                                    title="MVP Live Preview"
                                    sandbox="allow-scripts allow-forms allow-same-origin"
                                />
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Footer Status */}
            <div className="p-4 bg-black/60 backdrop-blur-md border-t border-white/5 flex items-center justify-between text-[9px] font-mono inner-glow">
                <div className="flex items-center gap-2 text-slate-600 font-black uppercase tracking-widest">
                    <span className={`size-1.5 rounded-full animate-pulse-slow ${builderData?.status === "success" ? "bg-green-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : builderData?.status === "failed" ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" : "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]"}`}></span>
                    <span>{builderData?.status ? `SANDBOX_${builderData.status.toUpperCase()}` : "E2B_SANDBOX_IDLE"}</span>
                </div>
                <div className="text-slate-700 font-black tracking-widest">
                    V0.1.0-PRO-WSPACE
                </div>
            </div>
        </div>
    );
}
