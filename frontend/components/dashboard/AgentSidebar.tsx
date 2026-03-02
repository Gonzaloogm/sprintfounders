"use client";

// Export so we can share this type / list if necessary
export interface Agent {
    name: string;
    icon: string;
    status: "active" | "thinking" | "idle" | "typing" | "offline";
    iconColor: string;
    hoverBorderColor: string;
}

const initialAgents: Agent[] = [
    {
        name: "CEO Agent",
        icon: "psychology",
        status: "active",
        iconColor: "text-accent-purple",
        hoverBorderColor: "group-hover:border-purple-500/30",
    },
    {
        name: "CTO Agent",
        icon: "terminal",
        status: "thinking",
        iconColor: "text-slate-300",
        hoverBorderColor: "group-hover:border-blue-500/30",
    },
    {
        name: "CMO Agent",
        icon: "campaign",
        status: "idle",
        iconColor: "text-slate-300",
        hoverBorderColor: "group-hover:border-pink-500/30",
    },
    {
        name: "Product Agent",
        icon: "lightbulb",
        status: "typing",
        iconColor: "text-slate-300",
        hoverBorderColor: "group-hover:border-amber-500/30",
    },
    {
        name: "Legal Agent",
        icon: "gavel",
        status: "offline",
        iconColor: "text-slate-300",
        hoverBorderColor: "",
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

export default function AgentSidebar() {
    const [agents] = useState<Agent[]>(initialAgents);
    const [activeAgentName, setActiveAgentName] = useState<string>("CEO Agent");

    return (
        <aside className="w-72 bg-surface-dark border-r border-border-dark flex flex-col shrink-0">
            {/* Header */}
            <div className="p-5 border-b border-border-dark">
                <h1 className="text-white text-base font-semibold leading-normal flex items-center gap-2">
                    <span className="material-symbols-outlined text-accent-purple">
                        diversity_3
                    </span>
                    Agent Team
                </h1>
                <div className="flex items-center gap-2 mt-2">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                    </span>
                    <p className="text-slate-400 text-xs font-medium">
                        System Online • 5 Active
                    </p>
                </div>
            </div>

            {/* Agent List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
                {agents.map((agent) => {
                    const isActive = agent.name === activeAgentName;
                    const isOffline = agent.status === "offline";

                    return (
                        <div
                            key={agent.name}
                            onClick={() => {
                                if (!isOffline) setActiveAgentName(agent.name);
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
                                className={`${isActive ? "relative z-10" : ""} p-2 rounded-lg bg-surface-dark border border-border-dark ${isActive
                                    ? agent.iconColor
                                    : `text-slate-400 group-hover:text-${agent.name.split(" ")[0].toLowerCase() === "cto" ? "blue" : agent.name.split(" ")[0].toLowerCase() === "cmo" ? "pink" : "amber"}-400 ${agent.hoverBorderColor}`
                                    } transition-colors`}
                            >
                                <span className={`material-symbols-outlined text-[24px] ${isActive && agent.status === 'active' ? 'drop-shadow-[0_0_8px_rgba(139,92,246,0.6)]' : ''}`}>
                                    {agent.icon}
                                </span>
                            </div>
                            <div className={`flex flex-col ${isActive ? "relative z-10" : ""}`}>
                                <p
                                    className={`${isActive ? "text-white" : "text-slate-300"} text-sm ${isActive ? "font-bold" : "font-medium"} transition-colors`}
                                >
                                    {agent.name}
                                </p>
                                <StatusIndicator status={agent.status} />
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Token Usage Stats */}
            <div className="p-4 border-t border-border-dark bg-background-dark/50">
                <div className="flex justify-between items-center mb-2">
                    <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">
                        Token Usage
                    </span>
                    <span className="text-xs text-white">84%</span>
                </div>
                <div className="w-full bg-surface-dark rounded-full h-1.5 overflow-hidden">
                    <div
                        className="bg-gradient-to-r from-primary to-accent-cyan h-1.5 rounded-full"
                        style={{ width: "84%" }}
                    />
                </div>
                <div className="flex justify-between items-center mt-3 text-xs text-slate-500">
                    <span>Est. Cost: $4.20/hr</span>
                    <span className="text-green-400">Optimization On</span>
                </div>
            </div>
        </aside>
    );
}
