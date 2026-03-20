"use client";
import React, { useEffect } from "react";
import {
    Home,
    Search,
    DollarSign,
    LineChart,
    Layers,
    Palette,
    Code,
    Lock,
    Library
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarNavProps {
    activeAgentName: string;
    onChangeAgentName: (name: string) => void;
    marketResearchStatus: "pending" | "completed";
    cfoStatus: "pending" | "completed";
    vcSimulatorStatus: "pending" | "completed";
    isIdeaLocked: boolean;
    hasProductArchitecture: boolean;
    hasUIUXDesign: boolean;
    isBusy?: boolean;
}

interface Agent {
    id: string;
    name: string;
    icon: React.ElementType;
}

export const AGENTS: Agent[] = [
    { id: "dashboard", name: "Dashboard", icon: Home },
    { id: "market_research", name: "Market Research", icon: Search },
    { id: "cfo", name: "CFO", icon: DollarSign },
    { id: "vc_simulator", name: "VC Simulator", icon: LineChart },
    { id: "architect", name: "Architect", icon: Layers },
    { id: "ui_ux", name: "UI/UX", icon: Palette },
    { id: "builder", name: "Builder", icon: Code },
    { id: "archives", name: "Archives", icon: Library },
];

export default function SidebarNav({
    activeAgentName,
    onChangeAgentName,
    cfoStatus,
    isIdeaLocked,
    hasProductArchitecture,
    hasUIUXDesign,
    isBusy
}: SidebarNavProps) {
    
    const getGateStatus = (agentId: string, agentName: string) => {
        // RULE 1: The active agent is NEVER locked. Period.
        const isActive = activeAgentName === agentName || (agentId === "dashboard" && activeAgentName === "Dashboard");
        if (isActive) return { isLocked: false, message: "" };

        // RULE 2: Cascading gating logic
        if (agentId === "architect") {
            return { isLocked: !isIdeaLocked, message: "Requires Idea Lock in VC Simulator" };
        }
        if (agentId === "ui_ux") {
            return { isLocked: !hasProductArchitecture, message: "Requires Product Architecture Completion" };
        }
        if (agentId === "builder") {
            return { isLocked: !hasUIUXDesign, message: "Requires UI/UX Design Completion" };
        }
        if (agentId === "vc_simulator") {
            return { isLocked: cfoStatus !== "completed", message: "Requires CFO Analysis" };
        }
        return { isLocked: false, message: "" };
    };

    // DEBUG: Force-log every isIdeaLocked change to verify reactivity
    useEffect(() => {
        console.log(`[SIDEBAR] isIdeaLocked changed to: ${isIdeaLocked} | hasArch: ${hasProductArchitecture} | hasUIUX: ${hasUIUXDesign} | activeAgent: ${activeAgentName}`);
    }, [isIdeaLocked, hasProductArchitecture, hasUIUXDesign, activeAgentName]);

    return (
        <aside className="w-[64px] bg-[#030303]/80 border-r border-white/[0.05] backdrop-blur-xl flex flex-col items-center py-6 z-40 h-full shrink-0">
            <div className="flex flex-col gap-5 w-full items-center">
                {AGENTS.map((agent) => {
                    const gate = getGateStatus(agent.id, agent.name);
                    const isLocked = gate.isLocked;
                    const isActive = activeAgentName === agent.name || (agent.id === "dashboard" && activeAgentName === "Dashboard");

                    return (
                        <div key={agent.id} className="relative group">
                            {/* Obsidian Tooltip */}
                            <div className="absolute left-full ml-2 px-3 py-1.5 bg-[#030303]/90 text-slate-200 text-[10px] font-black uppercase tracking-widest rounded-lg border border-white/[0.05] backdrop-blur-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-2xl">
                                {isLocked 
                                    ? <span className="flex items-center gap-2 text-slate-500">{agent.name} <Lock className="size-2.5" /> <span className="text-[8px] opacity-70">({gate.message})</span></span>
                                    : agent.name
                                }
                            </div>

                            <div className={cn(
                                "relative",
                                isLocked && "cursor-not-allowed"
                            )}>
                                <button
                                    onClick={() => {
                                        if (isLocked) {
                                            console.error(`[NAV] Blocked: ${agent.name} is locked. ${gate.message}`);
                                            return;
                                        }
                                        console.log(`[NAV] Navigating to: ${agent.name}`);
                                        onChangeAgentName(agent.name);
                                    }}
                                    disabled={isLocked || isBusy}
                                    className={cn(
                                        "size-10 rounded-xl flex items-center justify-center transition-all duration-300 relative",
                                        isActive 
                                            ? "bg-[#0070f3]/10 text-[#0070f3] shadow-[0_0_20px_rgba(0,112,243,0.3)] border border-[#0070f3]/30" 
                                            : "text-slate-500 hover:text-white hover:bg-white/[0.03] hover:border-white/10 border border-transparent",
                                        isLocked && "opacity-20 pointer-events-none"
                                    )}
                                >
                                    <agent.icon className={cn("size-5", isActive && "animate-pulse-slow")} />
                                    
                                    {/* Lock icon: ONLY show if locked AND not active */}
                                    {isLocked && !isActive && (
                                        <div className="absolute -top-1 -right-1 bg-[#030303]/80 backdrop-blur-sm rounded-full p-0.5 border border-white/10 shadow-sm">
                                            <Lock className="size-2 text-slate-500" />
                                        </div>
                                    )}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </aside>
    );
}
