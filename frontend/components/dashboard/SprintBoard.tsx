"use client";

import { useState } from "react";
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
    onResearchComplete?: (updatedWorkspace: any) => void;
}

export default function SprintBoard({ workspaceId, rawIdea, marketResearch, onResearchComplete }: SprintBoardProps) {
    const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
    const [messageDraft, setMessageDraft] = useState("");
    const [isDebating, setIsDebating] = useState(true);
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    const handleSend = async () => {
        if (!messageDraft.trim() || !workspaceId) return;

        setIsAnalyzing(true);
        const ideaToSubmit = messageDraft;
        setMessageDraft("");

        try {
            const res = await fetch(`http://localhost:8000/api/v1/workspaces/${workspaceId}/research`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ raw_idea: ideaToSubmit }),
            });

            if (res.ok) {
                const data = await res.json();
                if (onResearchComplete) onResearchComplete(data);
            } else {
                console.error("Failed to analyze idea");
            }
        } catch (error) {
            console.error("Error calling research endpoint:", error);
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <main className="flex-1 flex flex-col bg-background-dark relative min-h-0">
            {/* Background Grid Effect */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border-dark bg-surface-dark/80 backdrop-blur-sm z-10 sticky top-0">
                <div>
                    <h2 className="text-white text-xl font-bold leading-tight flex items-center gap-2">
                        <span className="material-symbols-outlined text-red-500 animate-pulse text-[20px]">
                            fiber_manual_record
                        </span>
                        Sprint Board: Market Research
                    </h2>
                    <p className="text-slate-400 text-sm mt-1">
                        Phase 1 • Context: Idea Validation
                    </p>
                </div>
                <div className="flex gap-2">
                    <button className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                        <span className="material-symbols-outlined">history</span>
                    </button>
                    <button className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                        <span className="material-symbols-outlined">download</span>
                    </button>
                    <button
                        onClick={() => setIsDebating(!isDebating)}
                        className={`flex items-center gap-2 px-3 py-1.5 border rounded-lg text-sm font-medium transition-colors ${isDebating
                            ? "bg-red-500/10 hover:bg-red-500/20 text-red-500 border-red-500/20"
                            : "bg-green-500/10 hover:bg-green-500/20 text-green-500 border-green-500/20"
                            }`}
                    >
                        <span className="material-symbols-outlined text-[18px]">
                            {isDebating ? "pause" : "play_arrow"}
                        </span>
                        {isDebating ? "Pause Debate" : "Resume Debate"}
                    </button>
                </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-6 pb-24 space-y-6 flex flex-col relative">

                {isAnalyzing ? (
                    <div className="flex-1 flex flex-col items-center justify-center opacity-70 animate-in fade-in zoom-in-95 duration-500">
                        <div className="size-16 rounded-2xl bg-surface-dark border border-border-dark flex items-center justify-center mb-4 shadow-xl">
                            <span className="material-symbols-outlined text-[32px] text-accent-purple animate-spin">
                                sync
                            </span>
                        </div>
                        <h3 className="text-white text-lg font-bold mb-2">Agent Team is analyzing the market...</h3>
                        <p className="text-slate-400 text-sm max-w-sm text-center">
                            Please wait while the team evaluates the idea, estimates market size, and identifies competitors.
                        </p>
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
                            The Agent Team is currently on standby. The debate will commence automatically once the sprint parameters are synchronized.
                        </p>
                    </div>
                ) : (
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
                        className="w-full bg-transparent border-none text-white placeholder:text-slate-600 focus:ring-0 focus:outline-none resize-none py-2 text-sm max-h-32 disabled:opacity-50"
                        placeholder={!rawIdea || rawIdea === "New Project" ? "Describe your startup idea to start the sprint..." : isDebating ? "Interject or provide human guidance..." : "Debate is currently paused."}
                        rows={1}
                        value={messageDraft}
                        disabled={!isDebating || isAnalyzing}
                        onChange={(e) => setMessageDraft(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                    />
                    <button
                        onClick={handleSend}
                        disabled={!messageDraft.trim() || !isDebating || isAnalyzing}
                        className="p-2 bg-primary hover:bg-primary/90 text-white rounded-lg shadow-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <span className="material-symbols-outlined text-[20px]">send</span>
                    </button>
                </div>
                <div className="flex justify-between mt-2 px-1">
                    <span className="text-[10px] text-slate-600 font-mono">
                        Model: GPT-4-Turbo-Preview (Context Window: 12k)
                    </span>
                    <div className="flex gap-3">
                        {/* Clean minimal footer */}
                    </div>
                </div>
            </div>
        </main>
    );
}
