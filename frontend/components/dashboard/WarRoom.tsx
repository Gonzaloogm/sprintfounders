"use client";

import { useState } from "react";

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

export default function WarRoom() {
    const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
    const [messageDraft, setMessageDraft] = useState("");
    const [isDebating, setIsDebating] = useState(true);

    return (
        <main className="flex-1 flex flex-col bg-background-dark relative">
            {/* Background Grid Effect */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border-dark bg-surface-dark/80 backdrop-blur-sm z-10 sticky top-0">
                <div>
                    <h2 className="text-white text-xl font-bold leading-tight flex items-center gap-2">
                        <span className="material-symbols-outlined text-red-500 animate-pulse text-[20px]">
                            fiber_manual_record
                        </span>
                        Live Debate: MVP Features
                    </h2>
                    <p className="text-slate-400 text-sm mt-1">
                        Sprint #4 • Context: B2B Market Entry Strategy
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
            <div className="flex-1 overflow-y-auto p-6 space-y-6 flex flex-col relative">

                {messages.length === 0 ? (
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
                        {/* Date Divider */}
                        <div className="flex justify-center">
                            <span className="text-xs font-mono text-slate-500 bg-surface-dark px-3 py-1 rounded-full border border-border-dark">
                                Today, 10:42 AM
                            </span>
                        </div>

                        {/* Messages */}
                        {messages.map((msg, i) => (
                            <div
                                key={i}
                                className={`flex items-start gap-4 max-w-3xl ${msg.align === "right" ? "ml-auto flex-row-reverse" : ""
                                    }`}
                            >
                                {/* Avatar */}
                                <div className="size-10 rounded-lg bg-surface-dark border border-border-dark flex items-center justify-center shrink-0 shadow-lg">
                                    <span
                                        className={`material-symbols-outlined ${msg.iconColor}`}
                                    >
                                        {msg.icon}
                                    </span>
                                </div>

                                {/* Message */}
                                <div
                                    className={`flex flex-col gap-1 ${msg.align === "right" ? "items-end" : ""}`}
                                >
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-white text-sm font-bold">
                                            {msg.agent}
                                        </span>
                                        <span className="text-slate-500 text-xs">{msg.time}</span>
                                    </div>
                                    <div
                                        className={`p-4 text-sm leading-relaxed ${msg.bubbleClass}`}
                                    >
                                        {msg.content}
                                    </div>
                                </div>
                            </div>
                        ))}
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
                        className="w-full bg-transparent border-none text-white placeholder:text-slate-600 focus:ring-0 focus:outline-none resize-none py-2 text-sm max-h-32"
                        placeholder={isDebating ? "Interject or provide human guidance..." : "Debate is currently paused."}
                        rows={1}
                        value={messageDraft}
                        disabled={!isDebating}
                        onChange={(e) => setMessageDraft(e.target.value)}
                    />
                    <button
                        disabled={!messageDraft.trim() || !isDebating}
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
                        <span className="text-[10px] text-slate-500 hover:text-white cursor-pointer flex items-center gap-1">
                            <span className="material-symbols-outlined text-[12px]">mic</span>{" "}
                            Voice Mode
                        </span>
                        <span className="text-[10px] text-slate-500 hover:text-white cursor-pointer flex items-center gap-1">
                            <span className="material-symbols-outlined text-[12px]">
                                settings
                            </span>{" "}
                            Config
                        </span>
                    </div>
                </div>
            </div>
        </main>
    );
}
