"use client";

import { useState } from "react";
import { PanelRightClose } from "lucide-react";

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
    onClose?: () => void;
}

export default function DeliverablesSidebar({ activeAgentName, productArchitecture, onClose }: DeliverablesSidebarProps = {}) {
    const [workstreams] = useState<Workstream[]>(initialWorkstreams);
    const [assets] = useState<GeneratedAsset[]>(initialAssets);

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
                    <button className="text-slate-400 hover:text-white">
                        <span className="material-symbols-outlined text-[20px]">
                            more_vert
                        </span>
                    </button>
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
                            {productArchitecture.roadmap[0]?.key_tasks?.map((task: string, idx: number) => (
                                <div key={idx} className="flex items-start gap-3 bg-background-dark p-3 rounded-lg border border-border-dark group hover:border-primary/30 transition-all">
                                    <div className="mt-0.5 size-4 rounded border border-slate-600 flex items-center justify-center shrink-0 group-hover:border-primary transition-colors">
                                        <div className="size-2 rounded-sm bg-transparent group-hover:bg-primary/50 transition-colors" />
                                    </div>
                                    <span className="text-sm text-slate-300 leading-tight">{task}</span>
                                </div>
                            ))}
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
        </aside>
    );
}
