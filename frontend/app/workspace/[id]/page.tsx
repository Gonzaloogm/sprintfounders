"use client";

import { useEffect, useState } from "react";
import Header from "@/components/dashboard/Header";
import AgentSidebar from "@/components/dashboard/AgentSidebar";
import SprintBoard from "@/components/dashboard/SprintBoard";
import DeliverablesSidebar from "@/components/dashboard/DeliverablesSidebar";
import { useParams } from "next/navigation";
import { PanelLeftOpen, PanelRightOpen, Archive, Settings as SettingsIcon } from "lucide-react";

const ArchivesView = () => (
    <div className="flex-1 flex flex-col items-center justify-center bg-background-dark animate-in fade-in duration-500">
        <div className="size-16 rounded-2xl bg-surface-dark border border-border-dark flex items-center justify-center mb-4 shadow-xl">
            <Archive className="text-slate-400 size-8" />
        </div>
        <h3 className="text-white text-lg font-bold mb-2">No archives yet</h3>
        <p className="text-slate-400 text-sm max-w-sm text-center">
            Completed sprints and generated assets will appear here for future reference.
        </p>
    </div>
);

const SettingsView = () => (
    <div className="flex-1 flex flex-col items-center justify-center bg-background-dark animate-in fade-in duration-500">
        <div className="w-full max-w-lg bg-surface-dark border border-border-dark rounded-xl p-6 shadow-xl space-y-6">
            <div className="flex items-center gap-3 border-b border-border-dark pb-4">
                <SettingsIcon className="text-primary size-6" />
                <h3 className="text-white text-lg font-bold">Workspace Settings</h3>
            </div>
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h4 className="text-white font-medium">Strict Compliance Mode</h4>
                        <p className="text-xs text-slate-400">Forces agents to heavily index on regulatory limits.</p>
                    </div>
                    <div className="w-11 h-6 bg-primary rounded-full relative cursor-pointer opacity-50">
                        <div className="absolute right-1 top-1 w-4 h-4 rounded-full bg-white"></div>
                    </div>
                </div>
                <div className="flex items-center justify-between">
                    <div>
                        <h4 className="text-white font-medium">Maximum Creativity</h4>
                        <p className="text-xs text-slate-400">Allows lateral thinking during product ideation.</p>
                    </div>
                    <div className="w-11 h-6 bg-surface-dark border border-border-dark rounded-full relative cursor-pointer">
                        <div className="absolute left-1 top-1 w-4 h-4 rounded-full bg-slate-400"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

export default function WorkspacePage() {
    const params = useParams();
    const id = params?.id as string;

    const [workspace, setWorkspace] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("sprint_board");
    const [isDeliverablesOpen, setIsDeliverablesOpen] = useState(true);

    const [isLeftPanelOpen, setIsLeftPanelOpen] = useState(true);
    const [activeAgentName, setActiveAgentName] = useState("Market Researcher");

    // HITL orchestration states — decoupled for viability gate
    const [isResearching, setIsResearching] = useState(false);
    const [isArchitecting, setIsArchitecting] = useState(false);

    useEffect(() => {
        let timeoutId: NodeJS.Timeout;
        const checkStatus = async () => {
            try {
                const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}`, { cache: 'no-store' });
                const data = await res.json();

                // Always hydrate the component with whatever state we got
                setWorkspace(data);

                const hasIdea = data.raw_idea && data.raw_idea !== 'New Project' && data.raw_idea.trim() !== '';
                const missingResearch = !data.market_research || Object.keys(data.market_research).length === 0;

                if (hasIdea && missingResearch) {
                    setIsResearching(true);
                    console.log('Backend is processing... Polling again in 3s');
                    timeoutId = setTimeout(checkStatus, 3000);
                } else if (hasIdea && !missingResearch) {
                    setIsResearching(false);
                    // Data is ready, stop polling.
                } else {
                    setIsResearching(false);
                }
            } catch (error) {
                console.error("Failed to check workspace status:", error);
                timeoutId = setTimeout(checkStatus, 3000); // Keep trying on network error
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            checkStatus(); // Initial check on mount
        }

        return () => clearTimeout(timeoutId);
    }, [id]);

    // HITL Phase 1: Run Market Research only
    const handleRunResearch = async (idea: string) => {
        setIsResearching(true);
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/research`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ raw_idea: idea }),
            });
            if (res.ok) {
                const data = await res.json();
                setWorkspace(data);
            } else {
                console.error("Market research failed");
            }
        } catch (error: any) {
            console.error("Error running market research:", error);
        } finally {
            setIsResearching(false);
        }
    };

    // HITL Phase 2: User approved viability → run Product Architect
    const handleRunArchitect = async () => {
        setIsArchitecting(true);
        sessionStorage.setItem(`isArchitecting_${id}`, "true"); // Persist hydration flag
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/architect`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
            });
            if (res.ok) {
                const data = await res.json();
                setWorkspace(data);
                setActiveAgentName("Product Architect Agent");
            } else {
                console.error("Product architect failed");
            }
        } catch (error: any) {
            console.error("Error running product architect:", error);
        } finally {
            setIsArchitecting(false);
            sessionStorage.removeItem(`isArchitecting_${id}`);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col h-screen overflow-hidden dark bg-background-dark items-center justify-center">
                <span className="text-white">Loading Workspace...</span>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-screen overflow-hidden dark">
            <Header
                name={workspace?.name}
                activeTab={activeTab}
                onChangeTab={setActiveTab}
                onUpdateName={async (newName) => {
                    setWorkspace((prev: any) => ({ ...prev, name: newName }));
                    try {
                        const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ name: newName }),
                        });
                        if (!res.ok) console.error("Failed to update workspace name");
                    } catch (error) {
                        console.error("Error updating name:", error);
                    }
                }}
            />
            <div className="flex flex-1 overflow-hidden">
                {isLeftPanelOpen ? (
                    <AgentSidebar
                        isOrchestrating={isResearching || isArchitecting}
                        activeAgentName={activeAgentName}
                        onChangeAgentName={setActiveAgentName}
                        onClose={() => setIsLeftPanelOpen(false)}
                    />
                ) : (
                    <div className="w-12 bg-surface-dark border-r border-border-dark flex flex-col items-center py-4 shrink-0 hover:bg-surface-dark/80 transition-colors cursor-pointer" onClick={() => setIsLeftPanelOpen(true)} title="Expand Agent Team">
                        <button className="text-slate-400 hover:text-white transition-colors">
                            <PanelRightOpen className="size-5" />
                        </button>
                        <div className="writing-vertical text-xs text-slate-500 font-medium tracking-widest mt-8 uppercase" style={{ writingMode: 'vertical-rl' }}>
                            AGENTS
                        </div>
                    </div>
                )}

                <div className="flex-1 flex flex-col relative overflow-hidden transition-all duration-300">
                    {activeTab === "sprint_board" && (
                        <SprintBoard
                            workspaceId={id}
                            rawIdea={workspace?.raw_idea}
                            marketResearch={workspace?.market_research}
                            productArchitecture={workspace?.product_architecture}
                            activeAgentName={activeAgentName}
                            isResearching={isResearching}
                            isArchitecting={isArchitecting}
                            onRunResearch={handleRunResearch}
                            onRunArchitect={handleRunArchitect}
                        />
                    )}
                    {activeTab === "archives" && <ArchivesView />}
                    {activeTab === "settings" && <SettingsView />}
                </div>

                {isDeliverablesOpen ? (
                    <DeliverablesSidebar
                        activeAgentName={activeAgentName}
                        productArchitecture={workspace?.product_architecture}
                        marketResearch={workspace?.market_research}
                        onClose={() => setIsDeliverablesOpen(false)}
                    />
                ) : (
                    <div className="w-12 bg-surface-dark border-l border-border-dark flex flex-col items-center py-4 shrink-0 hover:bg-surface-dark/80 transition-colors cursor-pointer" onClick={() => setIsDeliverablesOpen(true)} title="Expand Deliverables">
                        <button className="text-slate-400 hover:text-white transition-colors">
                            <PanelLeftOpen className="size-5" />
                        </button>
                        <div className="writing-vertical text-xs text-slate-500 font-medium tracking-widest mt-8 uppercase rotate-180" style={{ writingMode: 'vertical-rl' }}>
                            Deliverables
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
