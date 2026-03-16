"use client";
import React from "react";
import {
    LayoutDashboard,
    Coins,
    Gavel,
    Layers,
    Palette,
    Terminal,
    Activity,
    Lock,
    Search
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarNavProps {
    activeAgentName: string;
    onChangeAgentName: (name: string) => void;
    marketResearchStatus: "pending" | "completed";
    vcoStatus: "pending" | "completed";
    cfoStatus: "pending" | "completed";
    vcSimulatorStatus: "pending" | "completed";
    isIdeaLocked: boolean;
    isBusy?: boolean;
    isResearching?: boolean;
    isArchitecting?: boolean;
    isUIUXing?: boolean;
    isCFOing?: boolean;
    isVCing?: boolean;
}

interface Agent {
    id: string;
    name: string;
    icon: React.ElementType;
}

export const AGENTS: Agent[] = [
    { id: "dashboard", name: "Dashboard", icon: LayoutDashboard },
    { id: "market_research", name: "Market Research", icon: Search },
    { id: "vco", name: "VCO", icon: Activity },
    { id: "cfo", name: "CFO", icon: Coins },
    { id: "vc_simulator", name: "VC Simulator", icon: Gavel },
    { id: "architect", name: "Architect", icon: Layers },
    { id: "ui_ux", name: "UI/UX Master", icon: Palette },
    { id: "builder", name: "MVP Builder", icon: Terminal },
];

export default function SidebarNav({
    activeAgentName,
    onChangeAgentName,
    marketResearchStatus,
    vcoStatus, // vcoStatus is still passed, but the VCO agent is removed.
    cfoStatus,
    vcSimulatorStatus,
    isIdeaLocked,
    isBusy
}: SidebarNavProps) {
    
    const getGateStatus = (agentId: string) => {
        if (agentId === "dashboard" || agentId === "market_research") return { isLocked: false };
        
        if (agentId === "vco") {
            return { isLocked: marketResearchStatus !== "completed" };
        }
        if (agentId === "cfo") {
            return { isLocked: vcoStatus !== "completed" };
        }
        if (agentId === "vc_simulator") {
            return { isLocked: cfoStatus !== "completed" };
        }
        if (["architect", "ui_ux", "builder"].includes(agentId)) {
            // isIdeaLocked === true is the SOLE condition for unlocking
            return { isLocked: !isIdeaLocked };
        }
        
        return { isLocked: false };
    };

    return (
        <aside className="w-[60px] bg-surface-dark border-r border-border-dark flex flex-col items-center py-6 z-40 h-full shrink-0">
            <div className="flex flex-col gap-4 w-full items-center">
                {AGENTS.map((agent) => {
                    const { isLocked } = getGateStatus(agent.id);
                    const isActive = activeAgentName === agent.name || (agent.id === "dashboard" && activeAgentName === "Dashboard") || (agent.id === "market_research" && activeAgentName === "Market Research");

                    return (
                        <div key={agent.id} className="relative group">
                            {/* Tooltip */}
                            <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-slate-200 text-[10px] font-bold rounded border border-slate-700 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
                                {isLocked 
                                    ? (["architect", "ui_ux", "builder"].includes(agent.id) 
                                        ? `${agent.name} - LOCKED (Requires Idea Lock in VC Simulator)`
                                        : `${agent.name} - LOCKED (Requires previous phase completion)`)
                                    : (["architect", "ui_ux", "builder"].includes(agent.id) && isIdeaLocked
                                        ? `${agent.name} - AVAILABLE`
                                        : `${agent.name}`)
                                }
                            </div>

                            <div className={cn(
                                "relative",
                                isLocked && "cursor-not-allowed"
                            )}>
                                <button
                                    onClick={() => !isLocked && onChangeAgentName(agent.name)}
                                    disabled={isLocked || isBusy}
                                    className={cn(
                                        "size-10 rounded-xl flex items-center justify-center transition-all duration-300 relative",
                                        isActive 
                                            ? "bg-primary/10 text-primary shadow-[0_0_15px_rgba(168,85,247,0.2)]" 
                                            : "text-slate-500 hover:text-slate-300 hover:bg-white/5",
                                        isLocked && "opacity-20 pointer-events-none"
                                    )}
                                >
                                    <agent.icon className={cn("size-5", isActive && "animate-pulse-slow")} />
                                    
                                    {isLocked && (
                                        <div className="absolute -top-1 -right-1 bg-background-dark/80 rounded-full p-0.5 border border-border-dark shadow-sm">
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
