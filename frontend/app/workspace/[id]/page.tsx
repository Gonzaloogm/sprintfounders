"use client";

import React, { useEffect, useState } from "react";
import Header from "@/components/dashboard/Header";
import AgentSidebar from "@/components/dashboard/AgentSidebar";
import SprintBoard from "@/components/dashboard/SprintBoard";
import DeliverablesSidebar from "@/components/dashboard/DeliverablesSidebar";
import { useParams } from "next/navigation";
import { PanelLeftOpen, PanelRightOpen, Archive, Settings as SettingsIcon } from "lucide-react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import ReactMarkdown from "react-markdown";

interface MarketResearchData {
    viability_score?: number;
    icp?: string;
    market_size_estimation?: string;
    competitors?: Array<{ name: string, weakness: string }>;
    strategic_differentiators?: string[];
    viability_notes?: string;
}

const ArchivesView = ({
    workspaceId,
    ideaHistory,
    onRestoreVersion
}: {
    workspaceId: string,
    ideaHistory: Record<string, unknown>[],
    onRestoreVersion: (snapshot: Record<string, unknown>) => void
}) => {

    const mdComponents: Record<string, React.ElementType> = {
        h1: ({ node, ...props }: Record<string, unknown>) => <h1 className="text-white font-bold text-xl mt-4 mb-2" {...props} />,
        h2: ({ node, ...props }: Record<string, unknown>) => <h2 className="text-gray-100 font-bold text-lg mt-4 mb-2 uppercase tracking-wide" {...props} />,
        h3: ({ node, ...props }: Record<string, unknown>) => <h3 className="text-gray-200 font-semibold text-base mt-3 mb-1" {...props} />,
        strong: ({ node, ...props }: Record<string, unknown>) => <strong className="text-white font-bold" {...props} />,
        p: ({ node, ...props }: Record<string, unknown>) => <p className="text-gray-300 leading-relaxed mb-4" {...props} />,
        li: ({ node, ...props }: Record<string, unknown>) => <li className="text-gray-300 ml-4 list-disc mb-1" {...props} />,
        ul: ({ node, ...props }: Record<string, unknown>) => <ul className="mb-3 space-y-1" {...props} />,
    };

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

    // Reverse a copy so the newest iteration shows at the top.
    // The original array is appended in strict chronological order by the backend,
    // so reversing gives us newest-first without an unstable timestamp sort.
    const displayHistory = [...ideaHistory].reverse();

    return (
        <div className="flex-1 overflow-y-auto bg-background-dark p-8 animate-in fade-in duration-500 custom-scrollbar">
            <div className="max-w-4xl mx-auto space-y-8">
                <div className="flex items-center gap-3 border-b border-border-dark pb-4">
                    <div className="size-10 rounded-xl bg-surface-dark border border-border-dark flex items-center justify-center">
                        <span className="material-symbols-outlined text-slate-400 text-[20px]">history</span>
                    </div>
                    <div>
                        <h2 className="text-white text-xl font-bold">Version Control</h2>
                        <p className="text-sm text-slate-400">Track the evolution of your startup idea and market analysis.</p>
                    </div>
                </div>

                <Accordion type="single" collapsible className="w-full space-y-6">
                    {displayHistory.map((entry, reversedIdx) => {
                        // Chronological number = original position in the un-reversed array + 1
                        const chronologicalNumber = ideaHistory.length - reversedIdx;
                        // Author badge — read directly from the immutable stored value
                        const isAI = (entry.author as string)?.includes('AI');
                        const date = new Date(entry.timestamp as string);
                        const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                        const formattedTime = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

                        // Task 1: Robust Score Extraction (VC -> MR -> Fallback)
                        const vcScore = (entry.vc_analysis as any)?.vc_score;
                        const mrScore = (entry.market_research as any)?.viability_score;
                        const displayScore = vcScore !== undefined ? vcScore : (mrScore !== undefined ? mrScore : null);

                        // Fallback to legacy structure if needed
                        const ideaText = (entry.raw_idea || entry.idea) as string;
                        const marketData = entry.market_research as MarketResearchData | undefined;

                        return (
                            <AccordionItem
                                value={entry.timestamp as string}
                                key={entry.timestamp as string}
                                className="bg-surface-dark border border-border-dark rounded-xl overflow-hidden shadow-lg"
                            >
                                <div className="flex items-center w-full pr-4 group">
                                    <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-white/[0.02] transition-colors flex-1">
                                        <div className="flex items-center justify-between w-full pr-4">
                                            <div className="flex items-center gap-4 flex-wrap">
                                                <div className="text-left">
                                                    <h3 className="text-white font-bold text-base">Iteration {chronologicalNumber}</h3>
                                                    <div className="text-xs font-mono text-slate-500 mt-1">
                                                        {formattedDate} - {formattedTime}
                                                    </div>
                                                </div>
                                                {isAI ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/40 bg-violet-500/15 text-violet-300 px-2.5 py-0.5 text-xs font-bold">
                                                        <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                                                        {entry.author as string || '✨ AI Pivot'}
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-600 bg-slate-800/80 text-slate-400 px-2.5 py-0.5 text-xs font-bold">
                                                        <span className="material-symbols-outlined text-[14px]">person</span>
                                                        {entry.author as string || '👤 Manual Input'}
                                                    </span>
                                                )}
                                                {/* Snapshot content badges */}
                                                {/* Task 2: Fix Overlapping Badges (Flex Wrap + Gap) */}
                                                <div className="flex flex-wrap gap-2 items-center">
                                                    {Boolean(entry.product_architecture) && (
                                                        <span className="inline-flex items-center text-[10px] bg-violet-500/10 border border-violet-500/30 text-violet-300 px-1.5 py-0.5 rounded font-bold">
                                                            🏗️ Arch
                                                        </span>
                                                    )}
                                                    {Boolean(entry.financial_model) && (
                                                        <span className="inline-flex items-center text-[10px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-1.5 py-0.5 rounded font-bold">
                                                            💰 CFO
                                                        </span>
                                                    )}
                                                    {Boolean(entry.vc_analysis) && (
                                                        <span className="inline-flex items-center text-[10px] bg-red-500/10 border border-red-500/30 text-red-300 px-1.5 py-0.5 rounded font-bold">
                                                            🔥 VC
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {displayScore !== null && (
                                                <div className={`px-3 py-1 rounded-md text-sm font-bold border ${displayScore > 75 ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                                    displayScore >= 40 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                                        'bg-red-500/10 text-red-400 border-red-500/20'
                                                    }`}>
                                                    Score: {displayScore}/100
                                                </div>
                                            )}
                                            {displayScore === null && (
                                                <div className="px-3 py-1 rounded-md text-sm font-bold border bg-slate-800/50 text-slate-500 border-slate-700">
                                                    Score: --
                                                </div>
                                            )}
                                        </div>
                                    </AccordionTrigger>

                                    {reversedIdx !== 0 && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onRestoreVersion(entry);
                                            }}
                                            className="ml-4 z-10 px-3 py-1 bg-surface-dark border border-slate-600 hover:border-slate-400 text-slate-300 hover:text-white rounded-md text-sm font-bold transition-colors shadow-sm"
                                        >
                                            Restore this Version
                                        </button>
                                    )}
                                </div>

                                <AccordionContent className="px-6 pb-6 border-t border-border-dark pt-6 bg-background-dark/30">
                                    <div className="space-y-8">
                                        {/* SECTION: The Input */}
                                        <div>
                                            <h4 className="text-xs uppercase tracking-wider text-slate-500 font-bold mb-3 flex items-center gap-2">
                                                <span className="material-symbols-outlined text-[16px]">lightbulb</span>
                                                The Input
                                            </h4>
                                            <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap bg-surface-dark border border-border-dark p-4 rounded-lg">
                                                {ideaText}
                                            </p>
                                        </div>

                                        {/* SECTION: The Analysis (if available) */}
                                        {marketData && Object.keys(marketData).length > 0 && (
                                            <div>
                                                <h4 className="text-xs uppercase tracking-wider text-slate-500 font-bold mb-3 flex items-center gap-2">
                                                    <span className="material-symbols-outlined text-[16px]">analytics</span>
                                                    The Analysis
                                                </h4>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    {/* ICP */}
                                                    {marketData.icp && (
                                                        <div className="bg-surface-dark border border-border-dark p-4 rounded-lg">
                                                            <div className="text-xs text-white font-bold mb-2 uppercase tracking-wide">Ideal Customer</div>
                                                            <div className="text-sm space-y-1">
                                                                <ReactMarkdown components={mdComponents}>{marketData.icp}</ReactMarkdown>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Market Size */}
                                                    {marketData.market_size_estimation && (
                                                        <div className="bg-surface-dark border border-border-dark p-4 rounded-lg">
                                                            <div className="text-xs text-white font-bold mb-2 uppercase tracking-wide">Market Size</div>
                                                            <div className="text-sm space-y-1">
                                                                <ReactMarkdown components={mdComponents}>{marketData.market_size_estimation}</ReactMarkdown>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Competitors */}
                                                    {marketData.competitors && marketData.competitors.length > 0 && (
                                                        <div className="bg-surface-dark border border-border-dark p-4 rounded-lg md:col-span-2">
                                                            <div className="text-xs text-white font-bold mb-2 uppercase tracking-wide">Competitors</div>
                                                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-3">
                                                                {marketData.competitors.map((comp, cIdx) => (
                                                                    <div key={cIdx} className="bg-background-dark border border-border-dark p-3 rounded-md">
                                                                        <div className="font-bold text-white text-sm mb-1">{comp.name}</div>
                                                                        <div className="text-xs text-gray-300">Weakness: {comp.weakness}</div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        <hr className="border-border-dark my-2 opacity-30" />

                                        {/* PANEL: Architecture */}
                                        {Boolean(entry.product_architecture) && (() => {
                                            const arch = entry.product_architecture as any;
                                            return (
                                                <div>
                                                    <h4 className="text-xs uppercase tracking-wider text-violet-400/70 font-bold mb-3 flex items-center gap-2">
                                                        <span className="material-symbols-outlined text-[16px]">architecture</span>
                                                        Product Architecture Snapshot
                                                    </h4>
                                                    <div className="bg-violet-500/5 border border-violet-500/20 p-4 rounded-lg space-y-3 mb-6">
                                                        {arch?.db_schema?.length > 0 && (
                                                            <div>
                                                                <div className="text-xs text-violet-300 font-bold mb-2 uppercase">Database Tables</div>
                                                                <div className="flex flex-wrap gap-2">
                                                                    {arch.db_schema.slice(0, 6).map((tbl: any, idx: number) => (
                                                                        <span key={idx} className="text-xs bg-violet-500/20 text-violet-300 px-2 py-1 rounded-md font-mono">{tbl.table_name}</span>
                                                                    ))}
                                                                    {arch.db_schema.length > 6 && <span className="text-xs text-slate-500 self-center">+{arch.db_schema.length - 6} more</span>}
                                                                </div>
                                                            </div>
                                                        )}
                                                        {arch?.roadmap?.length > 0 && (
                                                            <div>
                                                                <div className="text-xs text-violet-300 font-bold mb-2 uppercase">Roadmap Phases</div>
                                                                <div className="flex flex-wrap gap-2">
                                                                    {arch.roadmap.map((phase: any, idx: number) => (
                                                                        <span key={idx} className="text-xs bg-violet-500/10 border border-violet-500/30 text-violet-200 px-2 py-1 rounded-md">
                                                                            {phase.phase_name} <span className="text-violet-500 font-mono">{phase.duration}</span>
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })()}

                                        <hr className="border-border-dark my-2 opacity-30" />

                                        {/* PANEL: Financial Model */}
                                        {Boolean(entry.financial_model) && (() => {
                                            const fm = entry.financial_model as any;
                                            return (
                                                <div>
                                                    <h4 className="text-xs uppercase tracking-wider text-emerald-400/70 font-bold mb-3 flex items-center gap-2">
                                                        <span className="material-symbols-outlined text-[16px]">payments</span>
                                                        Financial Model Snapshot
                                                    </h4>
                                                    <div className="bg-emerald-500/5 border border-emerald-500/20 p-4 rounded-lg space-y-3 mb-6">
                                                        {fm?.pricing_tiers?.length > 0 && (
                                                            <div>
                                                                <div className="text-xs text-emerald-300 font-bold mb-2 uppercase">Pricing Tiers</div>
                                                                <div className="flex flex-wrap gap-2">
                                                                    {fm.pricing_tiers.map((tier: any, idx: number) => (
                                                                        <span key={idx} className="text-xs bg-emerald-500/20 text-emerald-200 px-3 py-1 rounded-md font-medium">
                                                                            {tier.tier_name} <span className="font-mono text-emerald-400">${tier.monthly_price}/mo</span>
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        )}
                                                        {fm?.break_even_metrics && (
                                                            <div className="flex gap-6">
                                                                <div className="text-xs text-slate-400">Target MRR: <span className="text-emerald-400 font-bold">${fm.break_even_metrics.target_mrr?.toLocaleString()}</span></div>
                                                                <div className="text-xs text-slate-400">Customers: <span className="text-emerald-400 font-bold">{fm.break_even_metrics.customers_needed}</span></div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })()}

                                        <hr className="border-border-dark my-2 opacity-30" />

                                        {/* PANEL: VC Roast */}
                                        {Boolean(entry.vc_analysis) && (() => {
                                            const vc = entry.vc_analysis as any;
                                            return (
                                                <div>
                                                    <h4 className="text-xs uppercase tracking-wider text-red-400/70 font-bold mb-3 flex items-center gap-2">
                                                        <span className="material-symbols-outlined text-[16px]">local_fire_department</span>
                                                        VC Simulator Snapshot
                                                    </h4>
                                                    <div className="bg-red-500/5 border border-red-500/20 p-4 rounded-lg space-y-3">
                                                        <div className="flex items-center gap-3">
                                                            <div className={`text-3xl font-black font-mono ${vc?.vc_score >= 70 ? 'text-green-400' : vc?.vc_score >= 40 ? 'text-amber-400' : 'text-red-400'}`}>
                                                                {vc?.vc_score ?? '?'}<span className="text-lg text-slate-500">%</span>
                                                            </div>
                                                            <div className="text-xs text-slate-400 font-medium">Funding Probability</div>
                                                        </div>
                                                        {vc?.the_bear_case && (
                                                            <div>
                                                                <div className="text-xs text-red-400 font-bold mb-1 uppercase">Bear Case</div>
                                                                <p className="text-xs text-slate-300 leading-relaxed">{vc.the_bear_case}</p>
                                                            </div>
                                                        )}
                                                        {vc?.critical_questions?.length > 0 && (
                                                            <div>
                                                                <div className="text-xs text-orange-400 font-bold mb-1 uppercase">Critical Questions</div>
                                                                <ul className="space-y-1">
                                                                    {vc.critical_questions.map((q: string, qi: number) => (
                                                                        <li key={qi} className="text-xs text-slate-300 flex gap-2">
                                                                            <span className="text-orange-500 font-mono shrink-0">Q{qi + 1}.</span>
                                                                            <span>{q}</span>
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        );
                    })}
                </Accordion>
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
    const [isCFOing, setIsCFOing] = useState(false);
    const [isVCing, setIsVCing] = useState(false);

    useEffect(() => {
        let timeoutId: NodeJS.Timeout;
        const checkStatus = async () => {
            try {
                const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}`, { cache: 'no-store' });
                const data = await res.json();

                // Always hydrate the component with whatever state we got
                setWorkspace(data);

                if (data.current_phase === "VC Simulator") {
                    setActiveAgentName("VC Simulator");
                } else if (data.current_phase === "Virtual CFO") {
                    setActiveAgentName("Virtual CFO");
                } else if (data.current_phase === "Product Architect") {
                    setActiveAgentName("Product Architect Agent");
                } else {
                    setActiveAgentName("Market Researcher");
                }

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

    const researchAbortControllerRef = React.useRef<AbortController | null>(null);
    const architectAbortControllerRef = React.useRef<AbortController | null>(null);
    const cfoAbortControllerRef = React.useRef<AbortController | null>(null);
    const vcAbortControllerRef = React.useRef<AbortController | null>(null);
    const vcPivotAbortControllerRef = React.useRef<AbortController | null>(null);

    const [isWorkspaceBusy, setIsWorkspaceBusy] = useState(false);

    // Universal stop: aborts whichever backend agent is currently running
    const handleAbortCurrentAgent = () => {
        architectAbortControllerRef.current?.abort();
        cfoAbortControllerRef.current?.abort();
        vcAbortControllerRef.current?.abort();
        vcPivotAbortControllerRef.current?.abort();
        setIsArchitecting(false);
        setIsCFOing(false);
        setIsVCing(false);
        setIsWorkspaceBusy(false);
    };

    const handleCancelResearch = () => {
        if (researchAbortControllerRef.current) researchAbortControllerRef.current.abort();
        setIsResearching(false);
    };

    const handleRestoreVersion = async (snapshot: Record<string, unknown>) => {
        setIsWorkspaceBusy(true);
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/restore`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    raw_idea: snapshot.raw_idea || snapshot.idea,
                    market_research: snapshot.market_research || {},
                    total_viability_score: snapshot.total_viability_score,
                    product_architecture: snapshot.product_architecture || null,
                    financial_model: snapshot.financial_model || null,
                    vc_analysis: snapshot.vc_analysis || null,
                })
            });

            if (res.ok) {
                const updatedWorkspace = await res.json();
                setWorkspace(updatedWorkspace);
                setActiveTab("sprint_board");
                // Set active agent to match the highest available data phase
                if (updatedWorkspace.vc_analysis) setActiveAgentName("VC Simulator");
                else if (updatedWorkspace.financial_model) setActiveAgentName("Virtual CFO");
                else if (updatedWorkspace.product_architecture) setActiveAgentName("Product Architect Agent");
                else setActiveAgentName("Market Researcher");
            } else {
                console.error("Failed to restore version.");
            }
        } catch (error) {
            console.error("Error restoring version:", error);
        } finally {
            setIsWorkspaceBusy(false);
        }
    };

    // HITL Phase 1: Run Market Research only
    const handleRunResearch = async (idea: string): Promise<void> => {
        setIsResearching(true);
        researchAbortControllerRef.current = new AbortController();
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/research`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ raw_idea: idea }),
                signal: researchAbortControllerRef.current.signal
            });
            if (res.ok) {
                const data = await res.json();
                setWorkspace(data);
            } else {
                const errorData = await res.json().catch(() => ({}));
                const errorMessage = errorData.detail || `Market research failed: ${res.status}`;

                // If it's our 400 Guardrail validation error, warn silently and throw to UI
                if (res.status === 400) {
                    console.warn("Guardrail Validation Blocked:", errorMessage);
                    const err = new Error(errorMessage);
                    (err as any).isValidation = true;
                    throw err;
                }

                console.error(errorMessage);
                throw new Error("An unexpected error occurred during research.");
            }
        } catch (error: any) {
            if (error.name === 'AbortError') {
                console.log("Market research cancelled by user.");
                return;
            }
            if (!error.isValidation) {
                console.error("Error running market research:", error.message || error);
                if (error.response) {
                    console.error("Backend Error Data:", error.response);
                }
            }
            throw error;
        } finally {
            setIsResearching(false);
        }
    };

    // HITL Phase 2: User approved viability → run Product Architect
    const handleRunArchitect = async () => {
        setIsArchitecting(true);
        setActiveAgentName("Product Architect Agent"); // Instantly swap UI view to Phase 2
        sessionStorage.setItem(`isArchitecting_${id}`, "true"); // Persist hydration flag

        // Persist phase local state immediately
        try {
            await fetch(`http://localhost:8000/api/v1/workspaces/${id}/phase`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ current_phase: "Product Architect" })
            });
        } catch (error) {
            console.error("Failed to persist phase transition:", error);
        }

        architectAbortControllerRef.current = new AbortController();
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/architect`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                signal: architectAbortControllerRef.current.signal
            });
            if (res.ok) {
                const data = await res.json();
                setWorkspace(data);
            } else {
                console.error("Product architect failed");
            }
        } catch (error: any) {
            if (error.name === 'AbortError') {
                console.log("Product architecture cancelled by user.");
            } else {
                console.error("Error running product architect:", error);
            }
        } finally {
            setIsArchitecting(false);
            sessionStorage.removeItem(`isArchitecting_${id}`);
        }
    };

    // HITL Phase 3: Run Virtual CFO
    const handleRunCFO = async () => {
        setIsCFOing(true);
        setIsWorkspaceBusy(true);
        setActiveAgentName("Virtual CFO");

        cfoAbortControllerRef.current = new AbortController();
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/cfo`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                signal: cfoAbortControllerRef.current.signal
            });
            if (res.ok) {
                const data = await res.json();
                setWorkspace(data);
            } else {
                console.error("Virtual CFO failed");
            }
        } catch (error: any) {
            if (error.name === 'AbortError') {
                console.log("Virtual CFO cancelled by user.");
            } else {
                console.error("Error running Virtual CFO:", error);
            }
        } finally {
            setIsCFOing(false);
            setIsWorkspaceBusy(false);
        }
    };

    // HITL Phase 4: Run VC Simulator
    const handleRunVC = async () => {
        setIsVCing(true);
        setIsWorkspaceBusy(true);
        setActiveAgentName("VC Simulator");

        vcAbortControllerRef.current = new AbortController();
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/vc`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                signal: vcAbortControllerRef.current.signal
            });
            if (res.ok) {
                const data = await res.json();
                setWorkspace(data);
            } else {
                const errData = await res.json().catch(() => ({}));
                const errorMessage = errData.detail || "VC Simulator failed";
                console.error("VC Error Detail:", errorMessage);
                throw new Error(errorMessage);
            }
        } catch (error: any) {
            if (error.name === 'AbortError') {
                console.log("VC Simulator cancelled by user.");
            } else {
                console.error("Error running VC Simulator:", error.message || error);
            }
        } finally {
            setIsVCing(false);
            setIsWorkspaceBusy(false);
        }
    };

    // HITL Phase 4b: VC-Driven Pivot
    const handleRunVCPivot = async () => {
        setIsVCing(true);
        setIsWorkspaceBusy(true);

        vcPivotAbortControllerRef.current = new AbortController();
        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${id}/vc-pivot`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                signal: vcPivotAbortControllerRef.current.signal
            });
            if (res.ok) {
                const data = await res.json();
                setWorkspace(data);
                setActiveAgentName("Market Researcher");
                setActiveTab("sprint_board");
            } else {
                const errData = await res.json().catch(() => ({}));
                console.error("VC Pivot failed:", errData.detail || "Unknown error");
            }
        } catch (error: any) {
            if (error.name === 'AbortError') {
                console.log("VC Pivot cancelled by user.");
            } else {
                console.error("Error running VC Pivot:", error.message || error);
            }
        } finally {
            setIsVCing(false);
            setIsResearching(false);
            setIsWorkspaceBusy(false);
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
                isBusy={isWorkspaceBusy || isResearching || isArchitecting || isCFOing || isVCing}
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

            {/* Universal Stop Execution bar */}
            {(isArchitecting || isCFOing || isVCing) && (
                <div className="flex items-center justify-between bg-amber-500/10 border-b border-amber-500/20 px-5 py-2 animate-in slide-in-from-top-2 shrink-0">
                    <div className="flex items-center gap-2 text-amber-300 text-sm font-medium">
                        <span className="material-symbols-outlined text-[16px] animate-spin">sync</span>
                        {isArchitecting ? "Product Architect is planning..." : isCFOing ? "Virtual CFO is modeling finances..." : "VC Simulator is running..."}
                    </div>
                    <button
                        onClick={handleAbortCurrentAgent}
                        className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 bg-red-600/80 hover:bg-red-500 text-white rounded-lg transition-colors"
                    >
                        <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>stop</span>
                        Stop
                    </button>
                </div>
            )}
            <div className="flex flex-1 overflow-hidden">
                {isLeftPanelOpen ? (
                    <AgentSidebar
                        isResearching={isResearching}
                        isArchitecting={isArchitecting}
                        isCFOing={isCFOing}
                        isVCing={isVCing}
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
                            financialModel={workspace?.financial_model}
                            vcAnalysis={workspace?.vc_analysis}
                            ideaHistory={workspace?.idea_history as Record<string, unknown>[]}
                            isResearching={isResearching}
                            isArchitecting={isArchitecting}
                            isCFOing={isCFOing}
                            isVCing={isVCing}
                            activeAgentName={activeAgentName}
                            onRunResearch={handleRunResearch}
                            onRunArchitect={handleRunArchitect}
                            onRunCFO={handleRunCFO}
                            onRunVC={handleRunVC}
                            onRunVCPivot={handleRunVCPivot}
                            onUpdateWorkspace={setWorkspace}
                            onCancelResearch={handleCancelResearch}
                            setIsWorkspaceBusy={setIsWorkspaceBusy}
                        />
                    )}
                    {activeTab === "archives" && (
                        <ArchivesView
                            workspaceId={id}
                            ideaHistory={workspace?.idea_history as Record<string, unknown>[] || []}
                            onRestoreVersion={handleRestoreVersion}
                        />
                    )}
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
