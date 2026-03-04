"use client";

import { useEffect, useState } from "react";
import Header from "@/components/dashboard/Header";
import AgentSidebar from "@/components/dashboard/AgentSidebar";
import SprintBoard from "@/components/dashboard/SprintBoard";
import DeliverablesSidebar from "@/components/dashboard/DeliverablesSidebar";
import { useParams } from "next/navigation";
import { PanelLeftOpen, PanelRightOpen, Archive, Settings as SettingsIcon } from "lucide-react";
import { useRef } from "react";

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

    // Lifted loading states for Agent Syncing
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isArchitecting, setIsArchitecting] = useState(false);

    // AbortController ref for interrupting API calls
    const abortControllerRef = useRef<AbortController | null>(null);

    useEffect(() => {
        if (!id) return;

        async function fetchWorkspace() {
            try {
                const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}`);
                if (res.ok) {
                    const data = await res.json();
                    setWorkspace(data);
                }
            } catch (error) {
                console.error("Failed to fetch workspace:", error);
            } finally {
                setLoading(false);
            }
        }

        fetchWorkspace();
    }, [id]);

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
                    // Optimistic update
                    setWorkspace((prev: any) => ({ ...prev, name: newName }));
                    try {
                        const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}`, {
                            method: "PATCH",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ name: newName }),
                        });
                        if (!res.ok) {
                            console.error("Failed to update workspace name");
                        }
                    } catch (error) {
                        console.error("Error updating name:", error);
                    }
                }}
            />
            <div className="flex flex-1 overflow-hidden">
                {isLeftPanelOpen ? (
                    <AgentSidebar
                        isAnalyzing={isAnalyzing}
                        isArchitecting={isArchitecting}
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

                {/* Dynamically expanding center panel */}
                <div className="flex-1 flex flex-col relative overflow-hidden transition-all duration-300">
                    {activeTab === "sprint_board" && (
                        <SprintBoard
                            workspaceId={id}
                            rawIdea={workspace?.raw_idea}
                            marketResearch={workspace?.market_research}
                            productArchitecture={workspace?.product_architecture}
                            activeAgentName={activeAgentName}
                            isAnalyzing={isAnalyzing}
                            isArchitecting={isArchitecting}
                            onAbort={() => {
                                if (abortControllerRef.current) {
                                    abortControllerRef.current.abort();
                                }
                            }}
                            onConsultArchitect={async () => {
                                setIsArchitecting(true);
                                abortControllerRef.current = new AbortController();
                                try {
                                    const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/architect`, {
                                        method: "PUT",
                                        headers: { "Content-Type": "application/json" },
                                        signal: abortControllerRef.current.signal
                                    });
                                    if (res.ok) {
                                        const data = await res.json();
                                        setWorkspace(data);
                                    } else {
                                        console.error("Failed to consult product architect");
                                    }
                                } catch (error: any) {
                                    if (error.name === 'AbortError') {
                                        console.log('Architecting aborted by user');
                                    } else {
                                        console.error("Error calling architect endpoint:", error);
                                    }
                                } finally {
                                    setIsArchitecting(false);
                                }
                            }}
                            onAnalyzeIdea={async (idea) => {
                                setIsAnalyzing(true);
                                abortControllerRef.current = new AbortController();
                                try {
                                    const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/research`, {
                                        method: "PUT",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({ raw_idea: idea }),
                                        signal: abortControllerRef.current.signal
                                    });
                                    if (res.ok) {
                                        const data = await res.json();
                                        setWorkspace(data);
                                    } else {
                                        console.error("Failed to analyze idea");
                                    }
                                } catch (error: any) {
                                    if (error.name === 'AbortError') {
                                        console.log('Analysis aborted by user');
                                    } else {
                                        console.error("Error calling research endpoint:", error);
                                    }
                                } finally {
                                    setIsAnalyzing(false);
                                }
                            }}
                            onResearchComplete={(updatedWorkspace) => setWorkspace(updatedWorkspace)}
                        />
                    )}
                    {activeTab === "archives" && <ArchivesView />}
                    {activeTab === "settings" && <SettingsView />}
                </div>

                {/* Collapsible Right Panel */}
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
