"use client";

import { useEffect, useState } from "react";
import Header from "@/components/dashboard/Header";
import AgentSidebar from "@/components/dashboard/AgentSidebar";
import SprintBoard from "@/components/dashboard/SprintBoard";
import DeliverablesSidebar from "@/components/dashboard/DeliverablesSidebar";
import { useParams } from "next/navigation";
import { PanelLeftOpen, PanelRightOpen, Archive, Settings as SettingsIcon } from "lucide-react";

const ArchivesView = ({ ideaHistory }: { ideaHistory: Record<string, unknown>[] }) => {
    if (!ideaHistory || ideaHistory.length === 0) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center bg-background-dark animate-in fade-in duration-500">
                <div className="size-16 rounded-2xl bg-surface-dark border border-border-dark flex items-center justify-center mb-4 shadow-xl">
                    <Archive className="text-slate-400 size-8" />
                </div>
                <h3 className="text-white text-lg font-bold mb-2">No iteration history yet</h3>
                <p className="text-slate-400 text-sm max-w-sm text-center">
                    Refine your idea manually or accept an AI Pivot in the Sprint Board to see previous versions here.
                </p>
            </div>
        );
    }

    // Sort descending by timestamp (newest at the top)
    const sortedHistory = [...ideaHistory].sort((a, b) => new Date(b.timestamp as string).getTime() - new Date(a.timestamp as string).getTime());

    return (
        <div className="flex-1 overflow-y-auto bg-background-dark p-8 animate-in fade-in duration-500 custom-scrollbar">
            <div className="max-w-3xl mx-auto space-y-8">
                <div className="flex items-center gap-3 border-b border-border-dark pb-4">
                    <div className="size-10 rounded-xl bg-surface-dark border border-border-dark flex items-center justify-center">
                        <span className="material-symbols-outlined text-slate-400 text-[20px]">history</span>
                    </div>
                    <div>
                        <h2 className="text-white text-xl font-bold">Iteration History</h2>
                        <p className="text-sm text-slate-400">Track the evolution of your startup idea over time.</p>
                    </div>
                </div>

                <div className="relative border-l-2 border-slate-800 ml-4 pl-8 space-y-8">
                    {sortedHistory.map((entry, idx) => {
                        const isAI = entry.author === 'AI';
                        const date = new Date(entry.timestamp as string);
                        const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                        const formattedTime = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

                        return (
                            <div key={idx} className="relative group">
                                {/* Timeline Node */}
                                <div className={`absolute -left-[41px] size-5 rounded-full border-4 border-background-dark flex items-center justify-center mt-1.5 ${isAI ? 'bg-accent-purple' : 'bg-slate-500'}`}>
                                </div>

                                {/* Content Card */}
                                <div className="bg-surface-dark border border-border-dark rounded-xl p-5 shadow-lg group-hover:border-slate-600 transition-colors">
                                    <div className="flex items-center justify-between mb-3 border-b border-border-dark pb-3">
                                        <div className="flex items-center gap-2">
                                            {isAI ? (
                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-purple/30 bg-accent-purple/10 text-accent-purple px-2.5 py-0.5 text-xs font-bold">
                                                    <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                                                    AI Pivot
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-600 bg-slate-800 text-slate-300 px-2.5 py-0.5 text-xs font-bold">
                                                    <span className="material-symbols-outlined text-[14px]">person</span>
                                                    User Input
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-xs font-mono text-slate-500">
                                            {formattedDate} - {formattedTime}
                                        </div>
                                    </div>

                                    <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                                        {entry.idea as string}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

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

    const [workspace, setWorkspace] = useState<Record<string, unknown> | null>(null);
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
        } catch (error: unknown) {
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
        } catch (error: unknown) {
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
                name={workspace?.name as string | undefined}
                activeTab={activeTab}
                onChangeTab={setActiveTab}
                onUpdateName={async (newName) => {
                    setWorkspace((prev: Record<string, unknown> | null) => prev ? { ...prev, name: newName } : null);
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
                        isResearching={isResearching}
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

                <div className="flex-1 flex flex-col relative overflow-hidden transition-all duration-300">
                    {activeTab === "sprint_board" && (
                        <SprintBoard
                            workspaceId={id}
                            workspaceName={workspace?.name as string | undefined}
                            rawIdea={workspace?.raw_idea as string | undefined}
                            marketResearch={workspace?.market_research}
                            productArchitecture={workspace?.product_architecture}
                            ideaHistory={workspace?.idea_history as Record<string, unknown>[]}
                            activeAgentName={activeAgentName}
                            isResearching={isResearching}
                            isArchitecting={isArchitecting}
                            onRunResearch={handleRunResearch}
                            onRunArchitect={handleRunArchitect}
                        />
                    )}
                    {activeTab === "archives" && <ArchivesView ideaHistory={workspace?.idea_history as Record<string, unknown>[] || []} />}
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
