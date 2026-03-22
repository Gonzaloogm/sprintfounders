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
        <div className="flex flex-col items-center justify-center p-12 bg-white/[0.02] border border-white/[0.05] rounded-3xl animate-in fade-in zoom-in-95 duration-700 min-h-[400px] text-center relative overflow-hidden group">
            {/* Background Glow */}
            <div className={cn(
                "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 blur-[120px] opacity-10 transition-all duration-1000 group-hover:opacity-20",
                colorClassName.replace('text-', 'bg-')
            )} />
            
            <div className={cn("relative z-10 flex flex-col items-center", showInput ? "max-w-xl w-full" : "max-w-sm")}>
                <div className={cn(
                    "size-20 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center mb-8 shadow-2xl transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3",
                    colorClassName
                )}>
                    <Icon className="size-10" />
                </div>
                
                <h3 className="text-2xl font-display font-black text-white mb-3 uppercase tracking-tight">
                    {title}
                </h3>
                
                <p className="text-slate-400 text-xs leading-relaxed mb-6 font-sans uppercase tracking-widest leading-loose">
                    {description}
                </p>

                {showInput && !isBusy && (
                    <div className="w-full mb-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <textarea
                            value={inputValue}
                            onChange={(e) => onInputChange?.(e.target.value)}
                            placeholder={inputPlaceholder}
                            className="w-full min-h-[120px] bg-white/[0.03] border border-white/10 rounded-2xl p-4 text-sm text-slate-200 placeholder:text-white/10 focus:outline-none focus:border-indigo-500/50 transition-all font-sans resize-none custom-scrollbar"
                            autoFocus
                        />
                    </div>
                )}
                
                {isBusy ? (
                    <div className="flex flex-col items-center gap-4">
                        <div className="flex items-center gap-3 px-6 py-3 bg-white/5 border border-white/10 rounded-xl">
                            <Rocket className={cn("size-4 animate-bounce", colorClassName)} />
                            <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">{busyLabel}</span>
                        </div>
                        <div className="w-48 h-1 bg-white/5 rounded-full overflow-hidden">
                            <div className={cn("h-full animate-progress-indefinite", colorClassName.replace('text-', 'bg-'))} />
                        </div>
                    </div>
                ) : (
                    <button
                        onClick={onAction}
                        className={cn(
                            "group/btn relative h-14 px-10 rounded-xl font-black text-[10px] uppercase tracking-[0.2em] transition-all duration-300 active:scale-95 shadow-2xl",
                            "bg-white text-black hover:bg-slate-200"
                        )}
                    >
                        <span className="relative z-10 flex items-center gap-3">
                            {actionLabel}
                            <Rocket className="size-4 transition-transform group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1" />
                        </span>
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
