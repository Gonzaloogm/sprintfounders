import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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
    MonitorPlay,
    Home,
    CheckCircle,
    X
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarNavProps {
    workspaceId: string;
    activeAgentName: string;
    onChangeAgentName: (name: string) => void;
    market_research?: any;
    financial_model?: any;
    vc_analysis?: any;
    product_architecture?: any;
    ui_ux_design?: any;
    isResearchValidated?: boolean;
    isCFOValidated?: boolean;
    isVCValidated?: boolean;
    isArchitectValidated?: boolean;
    isUIUXValidated?: boolean;
    isBusy?: boolean;
    currentPhase?: string;
    onStopCurrentAgent?: () => void;
    isResearching?: boolean;
    isCFOing?: boolean;
    isVCing?: boolean;
    isArchitecting?: boolean;
    isUIUXing?: boolean;
    isBuilding?: boolean;
}

interface Agent {
    id: string;
    name: string;
    icon: React.ElementType;
}

export const AGENTS: Agent[] = [
    { id: "home", name: "Home", icon: Home },
    { id: "market_research", name: "Market Research", icon: Search },
    { id: "cfo", name: "CFO", icon: DollarSign },
    { id: "vc_simulator", name: "VC Simulator", icon: LineChart },
    { id: "architect", name: "Architect", icon: Layers },
    { id: "ui_ux", name: "UI/UX", icon: Palette },
    { id: "builder", name: "Builder", icon: Code },
    { id: "archives", name: "Archives", icon: Library },
];

export default function SidebarNav({
    workspaceId,
    activeAgentName,
    onChangeAgentName,
    market_research,
    financial_model,
    vc_analysis,
    product_architecture,
    ui_ux_design,
    isResearchValidated,
    isCFOValidated,
    isVCValidated,
    isArchitectValidated,
    isUIUXValidated,
    isBusy,
    currentPhase,
    onStopCurrentAgent,
    isResearching,
    isCFOing,
    isVCing,
    isArchitecting,
    isUIUXing,
    isBuilding
}: SidebarNavProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const activeAgentParam = searchParams.get('agent');
    
    // Determine active name: if param exists, use it. If not, default to "Home".
    const currentActiveName = activeAgentParam || "Home";
    
    const getGateStatus = (agentId: string) => {
        // RULE 0: Home and Archives are always accessible
        if (agentId === "home" || agentId === "archives") return { isLocked: false, message: "" };

        // RULE 1: RESEARCH is always unlocked
        if (agentId === "market_research") return { isLocked: false, message: "" };

        // RULE 2: CFO requires Research Data
        if (agentId === "cfo") {
            const hasData = !!market_research;
            const isPhaseReached = currentPhase === "CFO" || currentPhase === "VC" || currentPhase === "ARCHITECT" || currentPhase === "UI/UX" || currentPhase === "BUILDER" || currentPhase === "COMPLETED";
            if (!hasData && !isResearchValidated && !isPhaseReached) return { isLocked: true, message: "Awaiting Research Acceptance" };
            return { isLocked: false, message: "" };
        }

        // RULE 3: VC Simulator requires Financial Data
        if (agentId === "vc_simulator") {
            const hasData = !!financial_model;
            const isPhaseReached = currentPhase === "VC" || currentPhase === "ARCHITECT" || currentPhase === "UI/UX" || currentPhase === "BUILDER" || currentPhase === "COMPLETED";
            if (!hasData && !isCFOValidated && !isPhaseReached) return { isLocked: true, message: "Awaiting Financial Acceptance" };
            return { isLocked: false, message: "" };
        }

        // RULE 4: Architect requires VC Analysis Data
        if (agentId === "architect") {
            const hasData = !!vc_analysis;
            const isPhaseReached = currentPhase === "ARCHITECT" || currentPhase === "UI/UX" || currentPhase === "BUILDER" || currentPhase === "COMPLETED";
            if (!hasData && !isVCValidated && !isPhaseReached) return { isLocked: true, message: "Awaiting VC Strategic Review" };
            return { isLocked: false, message: "" };
        }
        
        // RULE 5: UI/UX requires Architect Data
        if (agentId === "ui_ux") {
            const hasData = !!product_architecture;
            const isPhaseReached = currentPhase === "UI/UX" || currentPhase === "BUILDER" || currentPhase === "COMPLETED";
            if (!hasData && !isArchitectValidated && !isPhaseReached) return { isLocked: true, message: "Awaiting Blueprint Finalization" };
            return { isLocked: false, message: "" };
        }
        
        // RULE 6: BUILDER requires UI/UX Design Data
        if (agentId === "builder") {
            const hasData = !!ui_ux_design;
            const isPhaseReached = currentPhase === "BUILDER" || currentPhase === "COMPLETED";
            if (!hasData && !isUIUXValidated && !isPhaseReached) return { isLocked: true, message: "Awaiting UI Design Sign-off" };
            return { isLocked: false, message: "" };
        }

        return { isLocked: false, message: "" };
    };

    // DEBUG: Force-log every critical state change
    useEffect(() => {
        console.log(`[SIDEBAR] ws: ${workspaceId} | market: ${!!market_research} | arch: ${!!product_architecture} | ux: ${!!ui_ux_design} | agent: ${activeAgentName}`);
    }, [workspaceId, market_research, product_architecture, ui_ux_design, activeAgentName]);

    return (
        <aside className="fixed left-0 top-0 w-[46px] bg-[#030303]/80 border-r border-white/5 backdrop-blur-xl flex flex-col items-center py-4 z-40 h-full shrink-0">
            {/* System Navigation: Dashboard */}
            <div className="mb-6 group relative">
                <div className="absolute left-full ml-2 px-3 py-1.5 bg-[#030303]/90 text-slate-200 text-[10px] font-black uppercase tracking-widest rounded-lg border border-white/[0.05] backdrop-blur-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-2xl">
                    Back to Dashboard
                </div>
                <Link
                    href="/dashboard"
                    className="size-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-[#0070f3] hover:bg-[#0070f3]/10 hover:border-[#0070f3]/30 border border-transparent transition-all duration-300 shadow-[0_0_20px_rgba(0,112,243,0)] hover:shadow-[0_0_20px_rgba(0,112,243,0.3)]"
                >
                    <LayoutGrid className="size-[1.125rem]" />
                </Link>
            </div>

            <div className="w-6 h-px bg-white/5 mb-6" />

            {/* Project Phases */}
            <div className="flex flex-col gap-4 w-full items-center">
                {AGENTS.map((agent) => {
                    const gate = getGateStatus(agent.id);
                    const isLocked = gate.isLocked;
                    
                    // Sync with URL parameter
                    const isActive = currentActiveName === agent.name;
                    
                    // High-fidelity active state rules
                    const shouldGlow = isActive;

                    const isThisAgentRunning = (agentName: string): boolean => {
                        if (agentName === 'Market Research') return !!isResearching;
                        if (agentName === 'CFO') return !!isCFOing;
                        if (agentName === 'VC Simulator') return !!isVCing;
                        if (agentName === 'Architect') return !!isArchitecting;
                        if (agentName === 'UI/UX') return !!isUIUXing;
                        if (agentName === 'Builder') return !!isBuilding;
                        return false;
                    };

                    return (
                        <div key={agent.id} className="relative group/agent">
                            {/* Obsidian Tooltip */}
                            <div className="absolute left-full ml-3 px-3 py-1.5 bg-[#030303]/90 text-slate-200 text-[10px] font-black uppercase tracking-widest rounded-lg border border-white/5 backdrop-blur-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-2xl top-1/2 -translate-y-1/2">
                                {(isLocked && !isActive) 
                                    ? <span className="flex items-center gap-2 text-slate-500">{agent.id === 'home' ? 'Project Summary' : agent.name} <Lock className="size-2.5" /> {gate.message && <span className="text-[8px] opacity-70">({gate.message})</span>}</span>
                                    : (agent.id === 'home' ? 'Project Summary' : agent.name)
                                }
                            </div>

                            <button
                                onClick={() => {
                                    if (isLocked) {
                                        console.error(`[NAV] Blocked: ${agent.name} is locked. ${gate.message}`);
                                        return;
                                    }
                                    if (isActive && isBusy) {
                                        console.log(`[NAV] Stopping agent: ${agent.name}`);
                                        if (onStopCurrentAgent) onStopCurrentAgent();
                                        return;
                                    }
                                    console.log(`[NAV] Switching to: ${agent.name}`);
                                    onChangeAgentName(agent.name);
                                    
                                    const url = new URL(window.location.href);
                                    url.searchParams.set('agent', agent.name);
                                    window.history.replaceState(null, '', url.toString());
                                }}
                                disabled={isLocked || (isBusy && !isActive)}
                                className={cn(
                                    "size-8 rounded-lg flex items-center justify-center transition-all duration-300 relative",
                                    isActive && !isBusy && "bg-primary-brand/20 text-primary-brand border border-primary-brand/50 opacity-100 shadow-[0_0_20px_rgba(0,112,243,0.4)]",
                                    !isActive && "text-slate-500 hover:text-white hover:bg-white/[0.03] hover:border-white/10 border border-transparent opacity-60",
                                    isLocked && "opacity-20 pointer-events-none"
                                )}
                            >
                                    <agent.icon className={cn("size-[1.125rem]", isActive && shouldGlow && "scale-105")} />
                                
                                {isLocked && !isActive && (
                                    <div className="absolute -top-1 -right-1 bg-[#030303]/80 backdrop-blur-sm rounded-full p-0.5 border border-white/10 shadow-sm z-10">
                                        <Lock className="size-2 text-slate-500" />
                                    </div>
                                )}
                                {agent.id === 'market_research' && isResearchValidated && (
                                    <div className="absolute -bottom-1 -right-1 bg-[#030303]/80 backdrop-blur-sm rounded-full p-0.5 border border-emerald-500/30 shadow-sm z-10">
                                        <CheckCircle className="size-2 text-emerald-500" />
                                    </div>
                                )}
                            </button>
                            
                            {/* Running indicator */}
                            {isThisAgentRunning(agent.name) && (
                                <>
                                    {/* Pulsing amber ring */}
                                    <div className="absolute inset-0 rounded-lg border-2 border-amber-500/60 animate-pulse pointer-events-none" />
                                    
                                    {/* Stop button on hover */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onStopCurrentAgent?.();
                                        }}
                                        className="absolute inset-0 rounded-lg bg-black/70 items-center justify-center text-amber-500 text-xs font-black hidden group-hover/agent:flex transition-all duration-150 z-20"
                                        title="Stop agent"
                                    >
                                        ✕
                                    </button>
                                </>
                            )}
                        </div>
                    );
                })}
            </div>
        </aside>
    );
}
