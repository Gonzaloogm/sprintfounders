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
    onClose?: () => void;
}

export default function DeliverablesSidebar({ activeAgentName, productArchitecture, marketResearch, onClose }: DeliverablesSidebarProps = {}) {
    const [workstreams] = useState<Workstream[]>(initialWorkstreams);
    const [assets] = useState<GeneratedAsset[]>(initialAssets);
    const [completedTasks, setCompletedTasks] = useState<string[]>([]);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [showCopiedToast, setShowCopiedToast] = useState(false);

    const toggleTask = (taskName: string) => {
        setCompletedTasks(prev =>
            prev.includes(taskName)
                ? prev.filter(t => t !== taskName)
                : [...prev, taskName]
        );
    };

    const handleCopy = () => {
        let formattedText = "";

        if (activeAgentName === "Product Architect Agent" && productArchitecture) {
            formattedText = formatDataForClipboard("architect", productArchitecture);
        } else if (marketResearch) {
            formattedText = formatDataForClipboard("market", marketResearch);
        }

        if (formattedText) {
            navigator.clipboard.writeText(formattedText)
                .then(() => {
                    setShowCopiedToast(true);
                    setTimeout(() => setShowCopiedToast(false), 2000);
                })
                .catch(err => console.error("Failed to copy:", err));
        }
        setIsMenuOpen(false);
    };

    const handleClear = () => {
        setCompletedTasks([]);
        setIsMenuOpen(false);
    };

    return (
        <aside className="w-80 bg-surface-dark border-l border-border-dark flex flex-col shrink-0">
            {/* Header */}
            <div className="p-5 border-b border-border-dark flex justify-between items-center">
                <h2 className="text-white text-sm font-bold uppercase tracking-wider">
                    Deliverables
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
                    <div className="relative">
                        <button
                            className="text-slate-400 hover:text-white"
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                        >
                            <span className="material-symbols-outlined text-[20px]">
                                more_vert
                            </span>
                        </button>

                        {isMenuOpen && (
                            <>
                                <div
                                    className="fixed inset-0 z-40"
                                    onClick={() => setIsMenuOpen(false)}
                                />
                                <div className="absolute right-0 mt-2 w-48 bg-surface-dark border border-border-dark rounded-md shadow-lg z-50 py-1">
                                    <button
                                        className="w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-colors flex items-center gap-2"
                                        onClick={handleCopy}
                                    >
                                        <span className="material-symbols-outlined text-[16px]">content_copy</span>
                                        Copy as Text
                                    </button>
                                    <button
                                        className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors flex items-center gap-2"
                                        onClick={handleClear}
                                    >
                                        <span className="material-symbols-outlined text-[16px]">clear_all</span>
                                        Clear Panel
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
                {/* Current Sprint Focus */}
                <div className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-400 font-medium">
                            Initial Phase
                        </span>
                        <span className="text-white font-bold">
                            {activeAgentName === "Product Architect Agent" ? "Technical Architecture" : "Market Research"}
                        </span>
                    </div>
                </div>

                {/* Active Workstreams */}
                <div className="space-y-4">
                    <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-3">
                        Active Workstreams
                    </h3>

                    {activeAgentName === "Product Architect Agent" && productArchitecture?.roadmap ? (
                        <div className="space-y-3">
                            {productArchitecture.roadmap[0]?.key_tasks?.map((task: string, idx: number) => {
                                const isCompleted = completedTasks.includes(task);
                                return (
                                    <div
                                        key={idx}
                                        onClick={() => toggleTask(task)}
                                        className="flex items-start gap-3 bg-background-dark p-3 rounded-lg border border-border-dark group hover:border-primary/30 transition-all cursor-pointer"
                                    >
                                        <div className={`mt-0.5 size-4 rounded border flex items-center justify-center shrink-0 transition-colors ${isCompleted ? 'bg-primary border-primary' : 'border-slate-600 group-hover:border-primary'}`}>
                                            {isCompleted && (
                                                <span className="material-symbols-outlined text-[12px] text-white font-bold leading-none">check</span>
                                            )}
                                        </div>
                                        <span className={`text-sm leading-tight transition-colors ${isCompleted ? 'text-slate-500 line-through' : 'text-slate-300 group-hover:text-slate-200'}`}>
                                            {task}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    ) : activeAgentName === "Product Architect Agent" ? (
                        <div className="flex flex-col items-center justify-center p-6 border border-dashed border-border-dark rounded-xl bg-background-dark/30">
                            <span className="material-symbols-outlined text-slate-500 mb-2">pending_actions</span>
                            <p className="text-slate-400 text-xs text-center">Awaiting technical scoping...</p>
                        </div>
                    ) : workstreams.length > 0 ? (
                        workstreams.map((ws) => {
                            const barColor =
                                ws.progress === 100
                                    ? "bg-green-500"
                                    : ws.status === "Review"
                                        ? "bg-amber-500"
                                        : "bg-blue-500";

                            return (
                                <div
                                    key={ws.name}
                                    className="bg-background-dark rounded-lg p-3 border border-border-dark group hover:border-primary/30 transition-all cursor-pointer"
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <div className="flex items-center gap-2">
                                            <span
                                                className={`material-symbols-outlined ${ws.iconColor} text-[18px]`}
                                            >
                                                {ws.icon}
                                            </span>
                                            <span className="text-slate-200 text-sm font-medium">
                                                {ws.name}
                                            </span>
                                        </div>
                                        <span
                                            className={`text-xs ${ws.statusColor} px-1.5 py-0.5 rounded`}
                                        >
                                            {ws.status}
                                        </span>
                                    </div>
                                    <ProgressBar progress={ws.progress} colorClass={barColor} />
                                    {ws.detail}
                                </div>
                            );
                        })
                    ) : (
                        <div className="flex flex-col items-center justify-center p-6 border border-dashed border-border-dark rounded-xl bg-background-dark/30">
                            <span className="material-symbols-outlined text-slate-500 mb-2">account_tree</span>
                            <p className="text-slate-400 text-xs text-center">Workstreams will appear here as the AI assigns tasks.</p>
                        </div>
                    )}
                </div>

                {/* Generated Assets */}
                <div className="pt-2">
                    <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-3">
                        Generated Assets
                    </h3>
                    <div className="flex flex-col gap-2">
                        {assets.length > 0 ? (
                            assets.map((asset) => (
                                <div
                                    key={asset.name}
                                    className="flex items-center gap-3 p-2 hover:bg-white/5 rounded-lg cursor-pointer transition-colors"
                                >
                                    <div
                                        className={`size-8 rounded ${asset.iconBg} ${asset.iconColor} flex items-center justify-center shrink-0`}
                                    >
                                        <span className="material-symbols-outlined text-[18px]">
                                            {asset.icon}
                                        </span>
                                    </div>
                                    <div className="overflow-hidden">
                                        <p className="text-slate-200 text-xs font-medium truncate">
                                            {asset.name}
                                        </p>
                                        <p className="text-slate-500 text-[10px]">
                                            {asset.size} • {asset.time}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="py-4 text-center">
                                <p className="text-[10px] text-slate-500">No assets generated yet.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Footer or Empty space */}
            <div className="p-4 border-t border-border-dark bg-background-dark/30 hidden">
            </div>

            {/* Copied Toast Notification */}
            {showCopiedToast && (
                <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-4 duration-300">
                    <div className="flex items-center gap-2 bg-green-500/90 text-white px-4 py-2.5 rounded-lg shadow-lg shadow-green-500/20 text-sm font-medium">
                        <span className="material-symbols-outlined text-[18px]">check_circle</span>
                        Copied to clipboard!
                    </div>
                </div>
            )}
        </aside>
    );
}
