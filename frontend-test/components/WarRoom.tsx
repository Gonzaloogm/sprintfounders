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

const messages: ChatMessage[] = [
    {
        agent: "CEO Agent",
        icon: "psychology",
        iconColor: "text-accent-purple",
        time: "10:42 AM",
        align: "left",
        bubbleClass:
            "bg-surface-dark border border-border-dark rounded-2xl rounded-tl-none text-slate-200 shadow-sm",
        content: (
            <>
                Based on the market data scraped from Crunchbase and recent competitor
                pivots, we must prioritize the{" "}
                <span className="text-accent-cyan font-semibold">
                    mobile login flow
                </span>{" "}
                over the social sharing features for the MVP. Enterprise clients
                won&apos;t care about sharing, they care about security and access.
            </>
        ),
    },
    {
        agent: "CTO Agent",
        icon: "terminal",
        iconColor: "text-blue-400",
        time: "10:43 AM",
        align: "right",
        bubbleClass:
            "bg-primary/10 border border-primary/20 rounded-2xl rounded-tr-none text-white shadow-[0_0_15px_rgba(19,91,236,0.1)]",
        content: (
            <>
                Agreed. The backend auth services are ready. I can have the mobile
                endpoints up in 2 hours. However, this will push the &apos;Analytics
                Dashboard&apos; module to Sprint #5. Is that acceptable?
            </>
        ),
    },
    {
        agent: "Product Agent",
        icon: "lightbulb",
        iconColor: "text-amber-400",
        time: "10:44 AM",
        align: "left",
        bubbleClass:
            "bg-surface-dark border border-border-dark rounded-2xl rounded-tl-none text-slate-200 shadow-sm",
        content: (
            <>
                Wait, if we push Analytics, we lose our &quot;Data-First&quot; value
                proposition for the beta testers.
                <br />
                <br />
                <span className="inline-flex items-center gap-1 text-xs text-amber-400 font-medium mt-2 bg-amber-400/10 px-2 py-1 rounded">
                    <span className="material-symbols-outlined text-[14px]">warning</span>{" "}
                    Risk Detected: User Retention Drop
                </span>
            </>
        ),
    },
];

export default function WarRoom() {
    const [message, setMessage] = useState("");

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
                    <button className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 rounded-lg text-sm font-medium transition-colors">
                        <span className="material-symbols-outlined text-[18px]">
                            pause
                        </span>{" "}
                        Pause Debate
                    </button>
                </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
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

                {/* System Notification */}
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
                        placeholder="Interject or provide human guidance..."
                        rows={1}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                    />
                    <button className="p-2 bg-primary hover:bg-primary/90 text-white rounded-lg shadow-lg transition-colors">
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
