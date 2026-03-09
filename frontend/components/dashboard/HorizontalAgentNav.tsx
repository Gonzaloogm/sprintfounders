"use client";

import { useState } from "react";
import {
    Search, Building2, Palette, TrendingUp, Gavel, Terminal, Megaphone
} from "lucide-react";

interface HorizontalAgentNavProps {
    isResearching?: boolean;
    isArchitecting?: boolean;
    isUIUXing?: boolean;
    isCFOing?: boolean;
    isVCing?: boolean;
    isBuilding?: boolean;
    activeAgentName: string;
    onChangeAgentName: (name: string) => void;
}

interface AgentStep {
    name: string;
    shortName: string;
    icon: React.ElementType;
    accentColor: string;
    glowColor: string;
}

const AGENTS: AgentStep[] = [
    { name: "Market Researcher", shortName: "Research", icon: Search, accentColor: "border-purple-500/50 text-purple-300", glowColor: "shadow-purple-500/20" },
    { name: "Product Architect Agent", shortName: "Architect", icon: Building2, accentColor: "border-blue-500/50 text-blue-300", glowColor: "shadow-blue-500/20" },
    { name: "Virtual CFO", shortName: "CFO", icon: TrendingUp, accentColor: "border-green-500/50 text-green-300", glowColor: "shadow-green-500/20" },
    { name: "VC Simulator", shortName: "VC", icon: Gavel, accentColor: "border-red-500/50 text-red-300", glowColor: "shadow-red-500/20" },
    { name: "UI/UX Master", shortName: "UI/UX", icon: Palette, accentColor: "border-indigo-500/50 text-indigo-300", glowColor: "shadow-indigo-500/20" },
    { name: "MVP Builder Agent", shortName: "Builder", icon: Terminal, accentColor: "border-amber-500/50 text-amber-300", glowColor: "shadow-amber-500/20" },
    { name: "Launch Strategist Agent", shortName: "Launch", icon: Megaphone, accentColor: "border-pink-500/50 text-pink-300", glowColor: "shadow-pink-500/20" },
];


function getBusyForAgent(
    name: string,
    { isResearching, isArchitecting, isUIUXing, isCFOing, isVCing, isBuilding }: Omit<HorizontalAgentNavProps, "activeAgentName" | "onChangeAgentName">
) {
    if (name === "Market Researcher" && isResearching) return true;
    if (name === "Product Architect Agent" && isArchitecting) return true;
    if (name === "UI/UX Master" && isUIUXing) return true;
    if (name === "Virtual CFO" && isCFOing) return true;
    if (name === "VC Simulator" && isVCing) return true;
    if (name === "MVP Builder Agent" && isBuilding) return true;
    return false;
}

export default function HorizontalAgentNav({
    isResearching,
    isArchitecting,
    isUIUXing,
    isCFOing,
    isVCing,
    isBuilding,
    activeAgentName,
    onChangeAgentName,
}: HorizontalAgentNavProps) {
    const busyProps = { isResearching, isArchitecting, isUIUXing, isCFOing, isVCing, isBuilding };

    return (
        <nav className="flex items-center gap-1 px-4 py-2 border-b border-border-dark bg-surface-dark overflow-x-auto shrink-0 no-scrollbar">
            {AGENTS.map((agent, idx) => {
                const isActive = agent.name === activeAgentName;
                const isBusy = getBusyForAgent(agent.name, busyProps);
                const Icon = agent.icon;

                return (
                    <div key={agent.name} className="flex items-center shrink-0">
                        {/* Step pill */}
                        <button
                            onClick={() => onChangeAgentName(agent.name)}
                            className={`
                                flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200
                                ${isActive
                                    ? `bg-background-dark border ${agent.accentColor} shadow-lg ${agent.glowColor} text-white`
                                    : "text-slate-500 hover:text-slate-300 hover:bg-background-dark/50 border border-transparent"
                                }
                            `}
                        >
                            {/* Step number badge */}
                            <span className={`
                                inline-flex items-center justify-center size-4 rounded-full text-[9px] font-black shrink-0
                                ${isActive ? "bg-white/20 text-white" : "bg-surface-dark text-slate-600 border border-border-dark"}
                            `}>
                                {idx + 1}
                            </span>

                            <Icon className="size-3.5 shrink-0" />

                            <span className="tracking-wide">{agent.shortName}</span>

                            {/* Thinking indicator */}
                            {isBusy && (
                                <span className="flex gap-0.5 items-center ml-0.5">
                                    <span className="size-1 rounded-full bg-current animate-bounce" style={{ animationDelay: "0ms" }} />
                                    <span className="size-1 rounded-full bg-current animate-bounce" style={{ animationDelay: "150ms" }} />
                                    <span className="size-1 rounded-full bg-current animate-bounce" style={{ animationDelay: "300ms" }} />
                                </span>
                            )}
                        </button>

                        {/* Connector line between steps (hidden on last) */}
                        {idx < AGENTS.length - 1 && (
                            <div className="w-4 h-px bg-border-dark shrink-0 mx-0.5" />
                        )}
                    </div>
                );
            })}
        </nav>
    );
}
