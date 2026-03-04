"use client";

import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface ChatMessage {
    agent: string;
    icon: string;
    iconColor: string;
    time: string;
    content: React.ReactNode;
    align: "left" | "right";
    bubbleClass: string;
}

const initialMessages: ChatMessage[] = [];

interface SprintBoardProps {
    workspaceId?: string;
    rawIdea?: string;
    marketResearch?: any;
    productArchitecture?: any;
    isOrchestrating: boolean;
    activeAgentName: string;
    onRunSprint: (idea: string) => void;
}

export default function SprintBoard({
    workspaceId,
    rawIdea,
    marketResearch,
    productArchitecture,
    isOrchestrating,
    activeAgentName,
    onRunSprint,
}: SprintBoardProps) {
    const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
    const [messageDraft, setMessageDraft] = useState("");
    const [isDebating, setIsDebating] = useState(true);
    const textareaRef = React.useRef<HTMLTextAreaElement>(null);

    const handleSend = () => {
        if (!messageDraft.trim() || !workspaceId) return;

        let ideaToSubmit = messageDraft;

        // If market research exists, treat input as additional context to refine
        if (marketResearch && rawIdea) {
            ideaToSubmit = `${rawIdea}\n\nAdditional Context: ${messageDraft}`;
        }

        setMessageDraft("");
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }
        onRunSprint(ideaToSubmit);
    };

    return (
        <main className="flex-1 flex flex-col bg-background-dark relative min-h-0">
            {/* Background Grid Effect */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border-dark bg-surface-dark/80 backdrop-blur-sm z-10 sticky top-0">
                <div>
                    <h2 className="text-white text-xl font-bold leading-tight flex items-center gap-2">
                        <span className={`material-symbols-outlined text-[20px] ${isOrchestrating ? 'text-red-500 animate-pulse' : 'text-green-500'}`}>
                            fiber_manual_record
                        </span>
                        {isOrchestrating ? "Sprint Pipeline Running..." : "Sprint Board"}
                    </h2>
                    <p className="text-slate-400 text-sm mt-1">
                        {isOrchestrating ? "LangGraph Orchestration • Market Research → Product Architecture" : "Unified Agent Pipeline"}
                    </p>
                </div>
                <div className="flex gap-2">
                    <button className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                        <span className="material-symbols-outlined">history</span>
                    </button>
                    <button className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                        <span className="material-symbols-outlined">download</span>
                    </button>
                </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-6 pb-24 space-y-6 flex flex-col relative">

                {isOrchestrating ? (
                    <div className="flex-1 flex flex-col items-center justify-center opacity-70 animate-in fade-in zoom-in-95 duration-500">
                        <div className="size-16 rounded-2xl bg-surface-dark border border-border-dark flex items-center justify-center mb-4 shadow-xl">
                            <span className="material-symbols-outlined text-[32px] text-accent-purple animate-spin">
                                sync
                            </span>
                        </div>
                        <h3 className="text-white text-lg font-bold mb-2">Agent Team is running the full sprint...</h3>
                        <p className="text-slate-400 text-sm max-w-sm text-center mb-4">
                            The LangGraph pipeline is sequentially running Market Research and Product Architecture. Both results will appear once complete.
                        </p>
                        <div className="flex items-center gap-4 text-xs text-slate-500">
                            <div className="flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-accent-purple text-[14px] animate-pulse">troubleshoot</span>
                                <span>Market Researcher</span>
                            </div>
                            <span className="text-slate-600">→</span>
                            <div className="flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-primary text-[14px] animate-pulse">architecture</span>
                                <span>Product Architect</span>
                            </div>
                            <span className="text-slate-600">→</span>
                            <div className="flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-green-500 text-[14px]">check_circle</span>
                                <span>Done</span>
                            </div>
                        </div>
                    </div>
                ) : (!marketResearch || !marketResearch.icp) ? (
                    <div className="flex-1 flex flex-col items-center justify-center opacity-70 animate-in fade-in zoom-in-95 duration-500">
                        <div className="size-16 rounded-2xl bg-surface-dark border border-border-dark flex items-center justify-center mb-4 shadow-xl">
                            <span className="material-symbols-outlined text-[32px] text-slate-400 animate-pulse">
                                forum
                            </span>
                        </div>
                        <h3 className="text-white text-lg font-bold mb-2">Awaiting Sprint Initiation</h3>
                        <p className="text-slate-400 text-sm max-w-sm text-center">
                            Submit your startup idea below and the full agent pipeline will automatically run Market Research → Product Architecture.
                        </p>
                    </div>
                ) : activeAgentName === "Market Researcher" ? (
                    <>
                        {/* Market Research Cards */}
                        <div className="flex justify-center mb-6">
                            <span className="text-xs font-mono text-slate-500 bg-surface-dark px-3 py-1 rounded-full border border-border-dark">
                                Market Research Generated
                            </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto w-full">
                            {/* ICP Card */}
                            <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-primary/50 transition-colors">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="size-8 rounded bg-primary/20 flex items-center justify-center text-primary">
                                            <span className="material-symbols-outlined text-[20px]">target</span>
                                        </div>
                                        <CardTitle className="text-lg">Ideal Customer Profile</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-slate-300 leading-relaxed">{marketResearch.icp}</p>
                                </CardContent>
                            </Card>

                            {/* Market Size Card */}
                            <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-accent-cyan/50 transition-colors">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="size-8 rounded bg-accent-cyan/20 flex items-center justify-center text-accent-cyan">
                                            <span className="material-symbols-outlined text-[20px]">monitoring</span>
                                        </div>
                                        <CardTitle className="text-lg">Market Size Estimation</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-slate-300 leading-relaxed">{marketResearch.market_size_estimation}</p>
                                </CardContent>
                            </Card>

                            {/* Competitors Card */}
                            <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-accent-purple/50 transition-colors md:col-span-2">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="size-8 rounded bg-accent-purple/20 flex items-center justify-center text-accent-purple">
                                            <span className="material-symbols-outlined text-[20px]">swords</span>
                                        </div>
                                        <CardTitle className="text-lg">Competitor Analysis</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {marketResearch?.competitors?.map((comp: any, idx: number) => (
                                            <div key={idx} className="bg-background-dark p-4 rounded-lg border border-border-dark">
                                                <h4 className="font-bold text-white mb-2">{comp.name}</h4>
                                                <p className="text-xs text-slate-400"><span className="text-red-400 font-semibold">Weakness:</span> {comp.weakness}</p>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Strategic Differentiators Card */}
                            <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-green-500/50 transition-colors md:col-span-2">
                                <CardHeader>
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="size-8 rounded bg-green-500/20 flex items-center justify-center text-green-500">
                                            <span className="material-symbols-outlined text-[20px]">lightbulb</span>
                                        </div>
                                        <CardTitle className="text-lg">Strategic Differentiators</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <ul className="list-disc pl-5 space-y-2">
                                        {marketResearch?.strategic_differentiators?.map((diff: string, idx: number) => (
                                            <li key={idx} className="text-sm text-slate-300">{diff}</li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        </div>
                    </>
                ) : activeAgentName === "Product Architect Agent" ? (
                    <div className="flex-1 flex flex-col items-center justify-center p-6 w-full relative z-20">
                        {!productArchitecture?.mvp_scope ? (
                            <div className="flex flex-col items-center max-w-lg text-center animate-in fade-in zoom-in-95 duration-500">
                                <div className="size-16 rounded-2xl bg-surface-dark border border-border-dark flex items-center justify-center mb-4 shadow-xl">
                                    <span className="material-symbols-outlined text-[32px] text-slate-400 animate-pulse">
                                        hourglass_top
                                    </span>
                                </div>
                                <h3 className="text-white text-lg font-bold mb-2">Awaiting Sprint Data</h3>
                                <p className="text-slate-400 text-sm max-w-sm text-center">
                                    The Product Architecture will be automatically generated as part of the sprint pipeline. Submit your idea below to start.
                                </p>
                            </div>
                        ) : (
                            <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                <div className="flex justify-center mb-6">
                                    <span className="text-xs font-mono text-primary bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
                                        Product Architecture Generated
                                    </span>
                                </div>

                                <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-primary/50 transition-colors">
                                    <CardHeader>
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="size-8 rounded bg-primary/20 flex items-center justify-center text-primary">
                                                <span className="material-symbols-outlined text-[20px]">flag</span>
                                            </div>
                                            <CardTitle className="text-lg">Strict MVP Scope</CardTitle>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm text-slate-300 leading-relaxed font-medium">
                                            {productArchitecture.mvp_scope}
                                        </p>
                                    </CardContent>
                                </Card>

                                <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-accent-cyan/50 transition-colors">
                                    <CardHeader>
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="size-8 rounded bg-accent-cyan/20 flex items-center justify-center text-accent-cyan">
                                                <span className="material-symbols-outlined text-[20px]">memory</span>
                                            </div>
                                            <CardTitle className="text-lg">Modern Tech Stack</CardTitle>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex flex-wrap gap-2">
                                            {productArchitecture.tech_stack?.map((tech: string, idx: number) => (
                                                <span key={idx} className="inline-flex items-center rounded-full border border-border-dark bg-background-dark px-2.5 py-0.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-surface-dark focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
                                                    {tech}
                                                </span>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-accent-purple/50 transition-colors">
                                    <CardHeader>
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="size-8 rounded bg-accent-purple/20 flex items-center justify-center text-accent-purple">
                                                <span className="material-symbols-outlined text-[20px]">timeline</span>
                                            </div>
                                            <CardTitle className="text-lg">Step-by-Step Roadmap</CardTitle>
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="relative border-l border-slate-700 ml-3 pl-6 space-y-8">
                                            {productArchitecture.roadmap?.map((phase: any, idx: number) => (
                                                <div key={idx} className="relative">
                                                    <div className="absolute -left-[31px] bg-background-dark border-2 border-accent-purple w-4 h-4 rounded-full mt-1.5" />
                                                    <h4 className="font-bold text-white flex items-center gap-3">
                                                        {phase.phase_name}
                                                        <span className="text-xs font-mono text-accent-purple bg-accent-purple/10 px-2 py-0.5 rounded border border-accent-purple/20">
                                                            {phase.duration}
                                                        </span>
                                                    </h4>
                                                    <ul className="mt-3 space-y-2">
                                                        {phase.key_tasks?.map((task: string, tIdx: number) => (
                                                            <li key={tIdx} className="text-sm text-slate-400 flex items-start gap-2">
                                                                <span className="text-slate-600 mt-0.5">•</span>
                                                                <span className="leading-tight">{task}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center opacity-70 animate-in fade-in zoom-in-95 duration-500">
                        <div className="size-16 rounded-2xl bg-surface-dark border border-border-dark flex items-center justify-center mb-4 shadow-xl">
                            <span className="material-symbols-outlined text-[32px] text-slate-400">
                                visibility_off
                            </span>
                        </div>
                        <h3 className="text-white text-lg font-bold mb-2">Detailed View Not Available</h3>
                        <p className="text-slate-400 text-sm max-w-sm text-center">
                            This agent has not published any specific dashboard blocks yet.
                        </p>
                    </div>
                )}

                {/* System Notification */}
                {isDebating && messages.length > 0 && (
                    <div className="flex justify-center py-2">
                        <div className="flex items-center gap-2 px-4 py-2 bg-accent-purple/10 border border-accent-purple/30 rounded-lg">
                            <span className="material-symbols-outlined text-accent-purple text-[18px]">
                                auto_awesome
                            </span>
                            <span className="text-accent-purple text-xs font-medium">
                                Consensus Algorithm Running...
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-border-dark bg-surface-dark z-10">
                <div className="flex items-end gap-3 bg-background-dark p-2 rounded-xl border border-border-dark focus-within:border-primary/50 transition-colors">
                    <button
                        className="p-2 text-slate-500 hover:text-white rounded-lg transition-colors"
                        title="Attach Context"
                    >
                        <span className="material-symbols-outlined">attach_file</span>
                    </button>
                    <textarea
                        ref={textareaRef}
                        className="w-full bg-transparent border-none text-white placeholder:text-slate-600 focus:ring-0 focus:outline-none resize-none py-2 text-sm max-h-48 overflow-y-auto disabled:opacity-50"
                        placeholder={isOrchestrating ? "Sprint pipeline is running..." : marketResearch ? "Add context to refine the project..." : !rawIdea || rawIdea === "New Project" ? "Describe your startup idea to start the sprint..." : "Debate is currently paused."}
                        rows={1}
                        value={messageDraft}
                        disabled={!isDebating || isOrchestrating}
                        onChange={(e) => {
                            setMessageDraft(e.target.value);
                            if (textareaRef.current) {
                                textareaRef.current.style.height = "auto";
                                textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
                            }
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                    />

                    {isOrchestrating ? (
                        <div
                            className="p-2 bg-amber-500/80 text-white rounded-lg shadow-[0_0_15px_rgba(245,158,11,0.5)] animate-pulse cursor-not-allowed"
                            title="Sprint pipeline is running..."
                        >
                            <span className="material-symbols-outlined text-[20px] animate-spin">sync</span>
                        </div>
                    ) : (
                        <button
                            onClick={handleSend}
                            disabled={!messageDraft.trim() || !isDebating}
                            className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg shadow-lg shadow-indigo-500/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Send context"
                        >
                            <span className="material-symbols-outlined text-[20px]">send</span>
                        </button>
                    )}
                </div>
                <div className="flex justify-between mt-2 px-1">
                    <span className="text-[10px] text-slate-600 font-mono">
                        Engine: Gemini 2.5 Flash • Pipeline: LangGraph StateGraph
                    </span>
                    <div className="flex gap-3">
                        {/* Clean minimal footer */}
                    </div>
                </div>
            </div>
        </main>
    );
}
