import React from "react";
import { LucideIcon, Rocket } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyAgentStateProps {
    icon: LucideIcon;
    title: string;
    description: string;
    actionLabel: string;
    onAction: () => void;
    isBusy?: boolean;
    busyLabel?: string;
    colorClassName?: string;
    showInput?: boolean;
    inputValue?: string;
    onInputChange?: (val: string) => void;
    inputPlaceholder?: string;
}

export default function EmptyAgentState({
    icon: Icon,
    title,
    description,
    actionLabel,
    onAction,
    isBusy = false,
    busyLabel = "Initializing...",
    colorClassName = "text-indigo-400",
    showInput = false,
    inputValue = "",
    onInputChange,
    inputPlaceholder = "Describe your idea..."
}: EmptyAgentStateProps) {
    return (
        <div className="flex flex-col items-center justify-center p-16 bg-white/[0.02] border border-white/[0.05] rounded-[3rem] animate-in fade-in zoom-in-95 duration-700 min-h-[500px] text-center relative overflow-hidden group">
            {/* Background Glow */}
            <div className={cn(
                "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 blur-[150px] opacity-10 transition-all duration-1000 group-hover:opacity-25",
                colorClassName.replace('text-', 'bg-')
            )} />
            
            <div className={cn("relative z-10 flex flex-col items-center", showInput ? "max-w-2xl w-full" : "max-w-md")}>
                <div className={cn(
                    "size-24 rounded-3xl bg-white/[0.03] border border-white/10 flex items-center justify-center mb-10 shadow-2xl transition-transform duration-700 group-hover:scale-110 group-hover:rotate-3 group-hover:border-white/20",
                    colorClassName
                )}>
                    <Icon className="size-12" />
                </div>
                
                <h3 className="text-3xl font-display font-black text-white mb-4 uppercase tracking-tighter">
                    {title}
                </h3>
                
                <p className="text-slate-400 text-sm leading-relaxed mb-10 font-sans uppercase tracking-[0.2em] opacity-60">
                    {description}
                </p>

                {showInput && !isBusy && (
                    <div className="w-full mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div className="relative group/input">
                            <div className="absolute -inset-0.5 bg-gradient-to-r from-primary-brand/20 to-accent-violet/20 rounded-[2rem] blur opacity-0 group-focus-within/input:opacity-100 transition duration-1000"></div>
                            <textarea
                                value={inputValue}
                                onChange={(e) => onInputChange?.(e.target.value)}
                                placeholder={inputPlaceholder}
                                className="relative w-full min-h-[160px] bg-black/40 border border-white/10 rounded-[2rem] p-8 text-lg text-slate-200 placeholder:text-white/5 focus:outline-none focus:border-white/20 transition-all font-sans resize-none custom-scrollbar shadow-inner"
                                autoFocus
                            />
                        </div>
                    </div>
                )}
                
                {isBusy ? (
                    <div className="flex flex-col items-center gap-6 animate-in fade-in duration-500">
                        <div className="flex items-center gap-4 px-8 py-4 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md">
                            <Rocket className={cn("size-5 animate-bounce", colorClassName)} />
                            <span className="text-xs font-black text-white uppercase tracking-[0.3em] font-data">{busyLabel}</span>
                        </div>
                        <div className="w-64 h-1 bg-white/5 rounded-full overflow-hidden">
                            <div className={cn("h-full animate-progress-indefinite", colorClassName.replace('text-', 'bg-'))} />
                        </div>
                    </div>
                ) : (
                    <button
                        onClick={onAction}
                        className={cn(
                            "group/btn relative h-16 px-12 rounded-2xl font-black text-xs uppercase tracking-[0.3em] transition-all duration-500 active:scale-95 shadow-[0_0_50px_rgba(255,255,255,0.05)] overflow-hidden",
                            "bg-white text-black hover:bg-white hover:scale-105 hover:shadow-[0_0_80px_rgba(255,255,255,0.1)]"
                        )}
                    >
                        <span className="relative z-10 flex items-center gap-4">
                            {actionLabel}
                            <Rocket className="size-5 transition-transform group-hover/btn:translate-x-2 group-hover/btn:-translate-y-2 duration-500" />
                        </span>
                        <div className="absolute inset-0 bg-gradient-to-r from-primary-brand/20 to-accent-violet/20 opacity-0 group-hover/btn:opacity-100 transition-opacity duration-500" />
                    </button>
                )}
            </div>

            {/* Micro-decorative elements */}
            <div className="absolute top-8 left-8 size-1 rounded-full bg-white/10" />
            <div className="absolute bottom-8 right-8 size-1 rounded-full bg-white/10" />
            <div className="absolute top-1/2 right-12 size-1.5 rounded-full bg-white/5" />
            <div className="absolute bottom-1/4 left-16 size-1.5 rounded-full bg-white/5" />
        </div>
    );
}
