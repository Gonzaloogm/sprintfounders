"use client";

import { useState } from "react";
import { PanelRightClose } from "lucide-react";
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

interface DeliverablesSidebarProps {
    activeAgentName?: string;
    productArchitecture?: any;
    marketResearch?: any;
    builderData?: {
        generated_code?: string;
        execution_logs?: string;
        status?: string;
    };
    onClose?: () => void;
}

export default function DeliverablesSidebar({
    activeAgentName,
    productArchitecture,
    marketResearch,
    builderData,
    onClose
}: DeliverablesSidebarProps = {}) {
    // ... existing states ...
    const [activeTab, setActiveTab] = useState<"terminal" | "preview" | "code">("terminal");

    return (
        <aside className="w-80 bg-surface-dark border-l border-border-dark flex flex-col shrink-0">
            {/* Header */}
            <div className="p-5 border-b border-border-dark flex justify-between items-center">
                <h2 className="text-white text-xs font-bold uppercase tracking-widest text-slate-400">
                    E2B Cloud Terminal
                </h2>
                <div className="flex gap-2">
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
                        <div className="px-4 py-2 bg-background-dark/50 border-b border-white/5 flex justify-between items-center">
                            <span className="text-[10px] font-mono text-slate-500">main.py</span>
                            <button
                                onClick={() => navigator.clipboard.writeText(builderData?.generated_code || "")}
                                className="text-slate-500 hover:text-white transition-colors"
                            >
                                <span className="material-symbols-outlined text-[14px]">content_copy</span>
                            </button>
                        </div>
                        <div className="flex-1 p-4 overflow-y-auto custom-scrollbar font-mono text-[11px]">
                            {builderData?.generated_code ? (
                                <pre className="text-blue-300">
                                    <code>{builderData.generated_code}</code>
                                </pre>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-slate-600 opacity-50">
                                    <span className="material-symbols-outlined text-[32px]">code_off</span>
                                    <p className="text-[10px] mt-2">No code generated yet</p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 bg-background-dark border border-dashed border-border-dark rounded-xl flex flex-col items-center justify-center p-6 text-center">
                        <span className="material-symbols-outlined text-slate-600 text-[32px] mb-2 font-light">visibility_off</span>
                        <p className="text-slate-500 text-xs font-medium">Preview Inactive</p>
                        <p className="text-slate-600 text-[10px] mt-1 max-w-[150px]">Deploy an app via the terminal to see a live preview here.</p>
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
