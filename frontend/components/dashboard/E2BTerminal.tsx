"use client";

import { useState, useEffect } from "react";
import { PanelRightClose, Check, Copy, Maximize2, Minimize2, Download, MonitorPlay, PowerOff } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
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
        <div className="w-full bg-surface-dark h-1.5 rounded-full overflow-hidden mb-2">
            <div
                className={`${colorClass} h-full rounded-full`}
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
    activeTab?: "terminal" | "preview" | "code";
    setActiveTab?: (tab: "terminal" | "preview" | "code") => void;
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
    const [isExpanded, setIsExpanded] = useState(false);
    const [localActiveTab, setLocalActiveTab] = useState<"terminal" | "preview" | "code">("terminal");
    const [isPreviewActive, setIsPreviewActive] = useState(false);

    // Use prop if available, otherwise use local state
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

    const activeCode = (activeFile && builderData?.files?.[activeFile]) || builderData?.generated_code || "";

    const handleCopy = () => {
        if (activeCode) {
            navigator.clipboard.writeText(activeCode);
            setCopied(true);
        }
    };

    const handleDownloadCode = () => {
        if (activeCode && activeFile) {
            const blob = new Blob([activeCode], { type: "text/plain" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = activeFile;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
    };

    return (
        <aside className={`${isExpanded ? "w-[800px]" : "w-80"} bg-surface-dark border-l border-border-dark flex flex-col shrink-0 transition-all duration-300 ease-in-out`}>
            {/* Header */}
            <div className="p-5 border-b border-border-dark flex justify-between items-center">
                <h2 className="text-white text-xs font-bold uppercase tracking-widest text-slate-400">
                    E2B Cloud Terminal
                </h2>
                <div className="flex gap-2">
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-background-dark rounded-md transition-colors"
                        title={isExpanded ? "Minimize Panel" : "Maximize Panel"}
                    >
                        {isExpanded ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
                    </button>
                    {onClose && (
                        <button
                            onClick={onClose}
                            className="p-1.5 text-slate-400 hover:text-white hover:bg-background-dark rounded-md transition-colors"
                            title="Collapse Panel"
                        >
                            <PanelRightClose className="size-4" />
                        </button>
                    )}
                </div>
            </div>

            {/* Console Tabs */}
            <div className="flex px-4 border-b border-border-dark bg-background-dark/20">
                <button
                    onClick={() => setActiveTab("terminal")}
                    className={`px-3 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors border-b-2 ${activeTab === "terminal" ? "text-primary border-primary" : "text-slate-500 border-transparent hover:text-slate-300"}`}
                >
                    Terminal
                </button>
                <button
                    onClick={() => setActiveTab("code")}
                    className={`px-3 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors border-b-2 ${activeTab === "code" ? "text-primary border-primary" : "text-slate-500 border-transparent hover:text-slate-300"}`}
                >
                    Code
                </button>
                <button
                    onClick={() => setActiveTab("preview")}
                    className={`px-3 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors border-b-2 ${activeTab === "preview" ? "text-primary border-primary" : "text-slate-500 border-transparent hover:text-slate-300"}`}
                >
                    Live Preview
                </button>
            </div>

            {/* Terminal Content */}
            <div className="flex-1 overflow-hidden flex flex-col p-4">
                {activeTab === "terminal" ? (
                    <div className="flex-1 bg-black rounded-xl p-4 font-mono text-[11px] border border-white/5 shadow-2xl overflow-y-auto custom-scrollbar">
                        <div className="flex items-center gap-2 mb-3">
                            <div className="size-2 rounded-full bg-red-500/50"></div>
                            <div className="size-2 rounded-full bg-amber-500/50"></div>
                            <div className="size-2 rounded-full bg-green-500/50"></div>
                        </div>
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
                                    <p className="text-slate-400">Ready for E2B Sandbox Execution...</p>
                                    <p className="text-slate-500 mt-4 leading-relaxed italic">
                                        &gt; System standing by... Awaiting MVP Builder execution.
                                        <span className="inline-block w-2 h-4 bg-green-500/50 ml-1 animate-pulse align-middle"></span>
                                    </p>
                                </>
                            )}
                        </div>
                    </div>
                ) : activeTab === "code" ? (
                    <div className="flex-1 bg-[#0d1117] rounded-xl border border-white/5 shadow-2xl overflow-hidden flex flex-col">
                        {/* File Tabs Row */}
                        {builderData?.files && Object.keys(builderData.files).length > 0 && (
                            <div className="flex bg-[#010409] border-b border-white/5 overflow-x-auto custom-scrollbar no-scrollbar">
                                {Object.keys(builderData.files).map((file) => (
                                    <button
                                        key={file}
                                        onClick={() => setActiveFile(file)}
                                        className={`px-4 py-2 text-[10px] font-mono border-r border-white/5 transition-all flex items-center gap-2 shrink-0 ${activeFile === file ? "bg-[#0d1117] text-primary" : "text-slate-500 hover:bg-white/5 group"}`}
                                    >
                                        <span className={`size-1.5 rounded-full ${file.endsWith('.py') ? 'bg-blue-400' : 'bg-amber-400'}`}></span>
                                        {file}
                                        {activeFile === file && <div className="absolute top-0 left-0 w-full h-[1px] bg-primary" />}
                                    </button>
                                ))}
                            </div>
                        )}
                        {activeFile ? (
                            <div className="px-4 py-2 bg-background-dark/50 border-b border-white/5 flex justify-between items-center shrink-0 min-h-[40px]">
                                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">{activeFile}</span>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={handleCopy}
                                        className={`flex items-center gap-1.5 px-2 py-1 rounded-md transition-all ${copied ? "text-green-400 bg-green-400/10" : "text-slate-500 hover:text-white hover:bg-white/5"}`}
                                        title="Copy Code"
                                    >
                                        {copied ? (
                                            <>
                                                <Check className="size-3" />
                                                <span className="text-[10px] font-bold">Copied!</span>
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="size-3" />
                                                <span className="text-[10px] font-bold uppercase tracking-wider">Copy</span>
                                            </>
                                        )}
                                    </button>
                                    <button
                                        onClick={handleDownloadCode}
                                        className="flex items-center gap-1.5 px-2 py-1 rounded-md text-slate-500 hover:text-white hover:bg-white/5 transition-all"
                                        title={`Download ${activeFile}`}
                                    >
                                        <Download className="size-3" />
                                        <span className="text-[10px] font-bold uppercase tracking-wider">Download</span>
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="px-4 py-2 bg-background-dark/50 border-b border-white/5 flex items-center shrink-0 min-h-[40px]">
                                <span className="text-[10px] font-mono text-slate-600 uppercase tracking-widest italic">Awaiting workspace files...</span>
                            </div>
                        )}
                        <div className="flex-1 overflow-y-auto custom-scrollbar bg-[#1e1e1e]">
                            {activeCode ? (
                                <SyntaxHighlighter
                                    language={activeFile?.endsWith('.json') ? 'json' : activeFile?.endsWith('.css') ? 'css' : 'python'}
                                    style={vscDarkPlus}
                                    customStyle={{
                                        margin: 0,
                                        padding: '1.5rem',
                                        fontSize: '11px',
                                        backgroundColor: 'transparent',
                                        lineHeight: '1.6',
                                    }}
                                    wrapLines={true}
                                    codeTagProps={{
                                        style: {
                                            fontFamily: 'var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
                                        }
                                    }}
                                >
                                    {activeCode}
                                </SyntaxHighlighter>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-slate-600 opacity-50 p-6">
                                    <span className="material-symbols-outlined text-[32px]">code_off</span>
                                    <p className="text-[11px] mt-2 font-mono uppercase tracking-widest">No code generated yet</p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 bg-background-dark border border-border-dark rounded-xl overflow-hidden flex flex-col relative">
                        {!builderData?.live_url ? (
                            // No URL yet — original "deploy first" placeholder
                            <div className="flex-1 border border-dashed border-border-dark rounded-xl flex flex-col items-center justify-center p-6 text-center">
                                <MonitorPlay className="size-8 text-slate-600 mb-3" />
                                <p className="text-slate-500 text-xs font-medium">Preview Inactive</p>
                                <p className="text-slate-600 text-[10px] mt-1 max-w-[150px]">Deploy an app via the terminal to see a live preview here.</p>
                            </div>
                        ) : !isPreviewActive ? (
                            // URL exists but preview is paused — dormant state
                            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-4">
                                <div className="size-16 rounded-2xl bg-surface-dark border border-border-dark flex items-center justify-center">
                                    <MonitorPlay className="size-7 text-slate-500" />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-slate-300 text-sm font-bold">Preview Paused to Save Resources</p>
                                    <p className="text-slate-500 text-[11px] max-w-[180px] leading-relaxed">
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
            <div className="p-3 bg-background-dark/50 border-t border-border-dark flex items-center justify-between text-[10px] font-mono">
                <div className="flex items-center gap-2 text-slate-500 uppercase">
                    <span className={`size-1.5 rounded-full animate-pulse ${builderData?.status === "success" ? "bg-green-500" : builderData?.status === "failed" ? "bg-red-500" : "bg-amber-500"}`}></span>
                    <span>{builderData?.status ? `SANDBOX_${builderData.status.toUpperCase()}` : "E2B_SANDBOX_IDLE"}</span>
                </div>
                <div className="text-slate-600">
                    v0.1.0-alpha
                </div>
            </div>
        </aside>
    );
}
