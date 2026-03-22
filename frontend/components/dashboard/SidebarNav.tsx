import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    LayoutGrid,
    Search,
    DollarSign,
    LineChart,
    Layers,
    Palette,
    Code,
    Lock,
    Library,
    MonitorPlay
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarNavProps {
    workspaceId: string;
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
    { id: "market_research", name: "Market Research", icon: Search },
    { id: "cfo", name: "CFO", icon: DollarSign },
    { id: "vc_simulator", name: "VC Simulator", icon: LineChart },
    { id: "architect", name: "Architect", icon: Layers },
    { id: "ui_ux", name: "UI/UX", icon: Palette },
    { id: "builder", name: "Builder", icon: Code },
    { id: "visualizer", name: "Visualizer", icon: MonitorPlay },
    { id: "archives", name: "Archives", icon: Library },
];

export default function SidebarNav({
    workspaceId,
    activeAgentName,
    onChangeAgentName,
    marketResearchStatus,
    cfoStatus,
    vcSimulatorStatus,
    isIdeaLocked,
    hasProductArchitecture,
    hasUIUXDesign,
    isBusy
}: SidebarNavProps) {
    const router = useRouter();
    
    const getGateStatus = (agentId: string, agentName: string) => {
        // RULE 0: Archives is always accessible
        if (agentId === "archives") return { isLocked: false, message: "" };

        // RULE 1: The active agent is NEVER locked. Period.
        const isActive = activeAgentName === agentName;
        if (isActive) return { isLocked: false, message: "" };

        // RULE 1.5: Global Early Access Gate
        // If research is pending, only Market Research is allowed.
        if (marketResearchStatus === "pending" && agentId !== "market_research") {
            return { isLocked: true, message: "Awaiting Startup Concept Initialization" };
        }

        // RULE 2: Cascading gating logic
        if (agentId === "cfo") {
            return { isLocked: marketResearchStatus !== "completed", message: "Requires Completed Market Research" };
        }
        if (agentId === "architect" || agentId === "vc_simulator") {
            const isUnlocked = cfoStatus === "completed";
            return { isLocked: !isUnlocked, message: isUnlocked ? "" : "Requires CFO Financial Audit" };
        }
        if (agentId === "ui_ux") {
            return { isLocked: !hasProductArchitecture, message: "Requires Product Architecture Completion" };
        }
        if (agentId === "builder" || agentId === "visualizer") {
            const isUnlocked = hasUIUXDesign || activeAgentName === "Builder" || activeAgentName === "Visualizer";
            return { isLocked: !isUnlocked, message: "Requires UI/UX Design Completion" };
        }
        return { isLocked: false, message: "" };
    };

    // DEBUG: Force-log every critical state change
    useEffect(() => {
        console.log(`[SIDEBAR] ws: ${workspaceId} | lock: ${isIdeaLocked} | arch: ${hasProductArchitecture} | ux: ${hasUIUXDesign} | agent: ${activeAgentName}`);
    }, [workspaceId, isIdeaLocked, hasProductArchitecture, hasUIUXDesign, activeAgentName]);

    return (
        <aside className="fixed left-0 top-0 w-[64px] bg-[#030303]/80 border-r border-white/[0.05] backdrop-blur-xl flex flex-col items-center py-6 z-40 h-full shrink-0">
            {/* System Navigation: Dashboard */}
            <div className="mb-6 group relative">
                <div className="absolute left-full ml-2 px-3 py-1.5 bg-[#030303]/90 text-slate-200 text-[10px] font-black uppercase tracking-widest rounded-lg border border-white/[0.05] backdrop-blur-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-2xl">
                    Back to Dashboard
                </div>
                <Link
                    href="/dashboard"
                    className="size-10 rounded-xl flex items-center justify-center text-slate-500 hover:text-[#0070f3] hover:bg-[#0070f3]/10 hover:border-[#0070f3]/30 border border-transparent transition-all duration-300 shadow-[0_0_20px_rgba(0,112,243,0)] hover:shadow-[0_0_20px_rgba(0,112,243,0.3)]"
                >
                    <LayoutGrid className="size-5" />
                </Link>
            </div>

            <div className="w-8 h-px bg-white/5 mb-6" />

            {/* Project Phases */}
            <div className="flex flex-col gap-5 w-full items-center">
                {AGENTS.map((agent) => {
                    const gate = getGateStatus(agent.id, agent.name);
                    const isLocked = gate.isLocked;
                    const isActive = activeAgentName === agent.name;

                    return (
                        <div key={agent.id} className="relative group">
                            {/* Obsidian Tooltip */}
                            <div className="absolute left-full ml-4 px-3 py-1.5 bg-[#030303]/90 text-slate-200 text-[10px] font-black uppercase tracking-widest rounded-lg border border-white/[0.05] backdrop-blur-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-2xl top-1/2 -translate-y-1/2">
                                {isLocked 
                                    ? <span className="flex items-center gap-2 text-slate-500">{agent.name} <Lock className="size-2.5" /> {gate.message && <span className="text-[8px] opacity-70">({gate.message})</span>}</span>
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
                                        console.log(`[NAV] Switching to: ${agent.name}`);
                                        
                                        // Update internal state
                                        onChangeAgentName(agent.name);
                                        
                                        // Update URL query param for deep linking persistence
                                        const url = new URL(window.location.href);
                                        url.searchParams.set('agent', agent.name);
                                        window.history.replaceState(null, '', url.toString());
                                    }}
                                    disabled={isLocked || isBusy}
                                    className={cn(
                                        "size-10 rounded-xl flex items-center justify-center transition-all duration-300 relative",
                                        isActive 
                                            ? "bg-primary-brand/10 text-primary-brand shadow-[0_0_20px_rgba(99,102,241,0.2)] border border-primary-brand/30" 
                                            : "text-slate-500 hover:text-white hover:bg-white/[0.03] hover:border-white/10 border border-transparent",
                                        // PHYSICAL LOCK: Enforce opacity and pointer events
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
