"use client";

// Export so we can share this type / list if necessary
export interface Agent {
    name: string;
    role: string;
    icon: string;
    status: "active" | "thinking" | "idle" | "typing" | "offline";
    iconColor: string;
    hoverBorderColor: string;
}

const initialAgents: Agent[] = [
    {
        name: "Market Researcher",
        role: "Market Analyst",
        icon: "troubleshoot",
        status: "active",
        iconColor: "text-white bg-purple-600 border-purple-500",
        hoverBorderColor: "group-hover:border-purple-500/50 group-hover:bg-purple-600/20",
    },
    {
        name: "Product Architect Agent",
        role: "Strategic CTO",
        icon: "architecture",
        status: "thinking",
        iconColor: "text-white bg-blue-600 border-blue-500",
        hoverBorderColor: "group-hover:border-blue-500/50 group-hover:bg-blue-600/20",
    },
    {
        name: "Virtual CFO",
        role: "SaaS CFO",
        icon: "query_stats",
        status: "idle",
        iconColor: "text-white bg-green-600 border-green-500",
        hoverBorderColor: "group-hover:border-green-500/50 group-hover:bg-green-600/20",
    },
    {
        name: "VC Simulator",
        role: "Devil's Advocate",
        icon: "gavel",
        status: "idle",
        iconColor: "text-white bg-red-600 border-red-500",
        hoverBorderColor: "group-hover:border-red-500/50 group-hover:bg-red-600/20",
    },
    {
        name: "MVP Builder Agent",
        role: "Full-Stack Engineer",
        icon: "terminal",
        status: "idle",
        iconColor: "text-white bg-amber-600 border-amber-500",
        hoverBorderColor: "group-hover:border-amber-500/50 group-hover:bg-amber-600/20",
    },
    {
        name: "UI/UX Master",
        role: "Silicon Valley Designer",
        icon: "palette",
        status: "idle",
        iconColor: "text-white bg-indigo-600 border-indigo-500",
        hoverBorderColor: "group-hover:border-indigo-500/50 group-hover:bg-indigo-600/20",
    },
    {
        name: "Launch Strategist Agent",
        role: "CMO / Growth",
        icon: "campaign",
        status: "idle",
        iconColor: "text-white bg-pink-600 border-pink-500",
        hoverBorderColor: "group-hover:border-pink-500/50 group-hover:bg-pink-600/20",
    },
];

function StatusIndicator({ status }: { status: Agent["status"] }) {
    switch (status) {
        case "active":
            return (
                <p className="text-accent-cyan text-xs font-medium flex items-center gap-1">
                    <span className="material-symbols-outlined text-[12px]">bolt</span>{" "}
                    Active
                </p>
            );
        case "thinking":
            return (
                <p className="text-slate-500 text-xs font-medium flex items-center gap-1">
                    <span className="material-symbols-outlined text-[12px] animate-pulse">
                        more_horiz
                    </span>{" "}
                    Thinking...
                </p>
            );
        case "typing":
            return (
                <p className="text-green-500 text-xs font-medium flex items-center gap-1">
                    <span className="material-symbols-outlined text-[12px]">edit</span>{" "}
                    Typing
                </p>
            );
        case "offline":
            return <p className="text-slate-600 text-xs font-medium">Offline</p>;
        default:
            return <p className="text-slate-500 text-xs font-medium">Idle</p>;
    }
}

import { useState } from "react";
import { PanelLeftClose } from "lucide-react";

interface AgentSidebarProps {
    isResearching: boolean;
    isArchitecting: boolean;
    isUIUXing?: boolean;
    isCFOing?: boolean;
    isVCing?: boolean;
    isBuilding?: boolean;
    activeAgentName: string;
    onChangeAgentName: (name: string) => void;
    onClose?: () => void;
}

export default function AgentSidebar({ isResearching, isArchitecting, isUIUXing, isCFOing, isVCing, activeAgentName, onChangeAgentName, onClose }: AgentSidebarProps) {
    const [agents] = useState<Agent[]>(initialAgents);

    return (
        <aside className="w-72 bg-surface-dark border-r border-border-dark flex flex-col shrink-0">
            {/* Header */}
            <div className="p-5 border-b border-border-dark">
                <div className="flex items-center justify-between">
                    <h1 className="text-white text-base font-semibold leading-normal flex items-center gap-2">
                        <span className="material-symbols-outlined text-accent-purple">
                            diversity_3
                        </span>
                        Agent Team
                    </h1>
                    {onClose && (
                        <button
                            onClick={onClose}
                            className="p-1.5 text-slate-400 hover:text-white hover:bg-background-dark rounded-md transition-colors"
                            title="Collapse Panel"
                        >
                            <PanelLeftClose className="size-4" />
                        </button>
                    )}
                </div>
                <div className="flex items-center gap-2 mt-2">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                    </span>
                    <p className="text-slate-400 text-xs font-medium">
                        System Online • All Modules Active
                    </p>
                </div>
            </div>

            {/* Agent List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
                {agents.map((agent) => {
                    const isActive = agent.name === activeAgentName;
                    const isOffline = agent.status === "offline";

                    let displayStatus = agent.status;
                    if (agent.name === "Market Researcher") {
                        displayStatus = isResearching ? "thinking" : isActive ? "active" : "idle";
                    } else if (agent.name === "Product Architect Agent") {
                        displayStatus = isArchitecting ? "thinking" : isActive ? "active" : "idle";
                    } else if (agent.name === "UI/UX Master") {
                        displayStatus = isUIUXing ? "thinking" : isActive ? "active" : "idle";
                    } else if (agent.name === "Virtual CFO") {
                        displayStatus = isCFOing ? "thinking" : isActive ? "active" : "idle";
                    } else if (agent.name === "VC Simulator") {
                        displayStatus = isVCing ? "thinking" : isActive ? "active" : "idle";
                    } else {
                        displayStatus = "idle";
                    }

                    return (
                        <div
                            key={agent.name}
                            onClick={() => {
                                if (!isOffline) onChangeAgentName(agent.name);
                            }}
                            className={`group flex items-center gap-3 px-3 py-3 rounded-xl transition-all cursor-pointer relative overflow-hidden ${isActive
                                ? "bg-background-dark border border-primary/50 shadow-[0_0_15px_rgba(19,91,236,0.1)]"
                                : isOffline
                                    ? "hover:bg-background-dark/30 border border-transparent hover:border-border-dark opacity-40 cursor-not-allowed"
                                    : "hover:bg-background-dark border border-transparent hover:border-border-dark"
                                }`}
                        >
                            {isActive && (
                                <div className="absolute inset-0 bg-primary/5 group-hover:bg-primary/10 transition-colors" />
                            )}
                            <div
                                className={`${isActive ? "relative z-10" : ""} p-2 rounded-lg border ${isActive
                                    ? agent.iconColor
                                    : `bg-surface-dark border-border-dark text-slate-400 group-hover:text-white ${agent.hoverBorderColor}`
                                    } transition-all duration-300`}
                            >
                                <span className={`material-symbols-outlined text-[24px] ${isActive && displayStatus === 'active' ? 'drop-shadow-[0_0_8px_rgba(255,255,255,0.6)]' : ''}`}>
                                    {agent.icon}
                                </span>
                            </div>
                            <div className={`flex flex-col ${isActive ? "relative z-10" : ""}`}>
                                <p
                                    className={`${isActive ? "text-white" : "text-slate-200"} text-sm ${isActive ? "font-bold" : "font-medium"} transition-colors`}
                                >
                                    {agent.name}
                                </p>
                                <p className={`text-[11px] mb-0.5 ${isActive ? "text-primary-foreground/80" : "text-slate-500"}`}>
                                    {agent.role}
                                </p>
                                <StatusIndicator status={displayStatus} />
                            </div>
                        </div>
                    );
                })}

            </div>

        </aside>
    );
}
