"use client";

import React from "react";
import {
    Home,
    Search,
    Building2,
    Palette,
    TrendingUp,
    Gavel,
    Terminal,
    Megaphone,
    Lock
} from "lucide-react";

interface VerticalAgentSidebarProps {
    isResearching?: boolean;
    isArchitecting?: boolean;
    isUIUXing?: boolean;
    isCFOing?: boolean;
    isVCing?: boolean;
    isBuilding?: boolean;
    activeAgentName: string;
    onChangeAgentName: (name: string) => void;
    marketResearchStatus?: string;
}

const AGENTS = [
    { name: "Dashboard", shortName: "Home", icon: Home, requiresResearch: false },
    { name: "Market Researcher", shortName: "Research", icon: Search, requiresResearch: false },
    { name: "Product Architect Agent", shortName: "Architect", icon: Building2, requiresResearch: true },
    { name: "Virtual CFO", shortName: "CFO", icon: TrendingUp, requiresResearch: true },
    { name: "VC Simulator", shortName: "VC", icon: Gavel, requiresResearch: true },
    { name: "UI/UX Master", shortName: "UI/UX", icon: Palette, requiresResearch: true },
    { name: "MVP Builder Agent", shortName: "Builder", icon: Terminal, requiresResearch: true },
    { name: "Launch Strategist Agent", shortName: "Launch", icon: Megaphone, requiresResearch: true },
];

function getBusyForAgent(
    name: string,
    { isResearching, isArchitecting, isUIUXing, isCFOing, isVCing, isBuilding }: Omit<VerticalAgentSidebarProps, "activeAgentName" | "onChangeAgentName" | "marketResearchStatus">
) {
    if (name === "Market Researcher" && isResearching) return true;
    if (name === "Product Architect Agent" && isArchitecting) return true;
    if (name === "UI/UX Master" && isUIUXing) return true;
    if (name === "Virtual CFO" && isCFOing) return true;
    if (name === "VC Simulator" && isVCing) return true;
    if (name === "MVP Builder Agent" && isBuilding) return true;
    return false;
}

export default function VerticalAgentSidebar({
    isResearching,
    isArchitecting,
    isUIUXing,
    isCFOing,
    isVCing,
    isBuilding,
    activeAgentName,
    onChangeAgentName,
    marketResearchStatus,
}: VerticalAgentSidebarProps) {
    const busyProps = { isResearching, isArchitecting, isUIUXing, isCFOing, isVCing, isBuilding };

    const isLocked = (requiresResearch: boolean) => {
        if (!requiresResearch) return false;
        return marketResearchStatus !== "completed";
    };

    return (
        <aside className="fixed left-0 top-0 w-[60px] h-screen bg-[#0a0a0a] border-r border-[#1e1e1e] flex flex-col py-4 gap-2 z-50 overflow-y-auto no-scrollbar">
            {AGENTS.map((agent) => {
                const isActive = agent.name === activeAgentName;
                const isBusy = getBusyForAgent(agent.name, busyProps);
                const locked = isLocked(agent.requiresResearch);
                const Icon = agent.icon;

                const feedbackText = locked
                    ? `${agent.shortName} (Locked: Complete Research)`
                    : agent.shortName;

                return (
                    <div key={agent.name} className="relative flex justify-center group">
                        {/* Active Accent */}
                        {isActive && !locked && (
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[2px] h-6 bg-[#2563eb] rounded-r-full shadow-[0_0_12px_rgba(37,99,235,1)] z-10" />
                        )}

                        <button
                            onClick={() => {
                                if (!locked) onChangeAgentName(agent.name);
                            }}
                            disabled={locked}
                            className={`
                                relative flex items-center justify-center size-10 rounded-xl transition-all duration-200
                                ${isActive
                                    ? "bg-white/5 text-white"
                                    : locked
                                        ? "text-slate-700 opacity-40 cursor-not-allowed grayscale"
                                        : "text-slate-500 hover:text-slate-200 hover:bg-white/5 border border-transparent"
                                }
                            `}
                        >
                            <div className="relative">
                                <Icon className={`size-5 transition-transform duration-200 ${isActive ? "scale-110" : locked ? "" : "group-hover:scale-110"}`} />
                                {locked && (
                                    <div className="absolute -top-1.5 -right-1.5 bg-[#0a0a0a] rounded-full p-0.5 border border-[#1e1e1e]">
                                        <Lock className="size-[8px] text-slate-500" />
                                    </div>
                                )}
                            </div>

                            {/* Thinking/Busy Indicator */}
                            {isBusy && !locked && (
                                <span className="absolute top-1 right-1 flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                                </span>
                            )}
                        </button>

                        {/* Tooltip */}
                        <div className="absolute left-[70px] px-2 py-1 bg-[#1e1e1e] border border-[#333] text-white text-[10px] rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-[100] pointer-events-none shadow-xl">
                            {feedbackText}
                        </div>
                    </div>
                );
            })}
        </aside>
    );
}
