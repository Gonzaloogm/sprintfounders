import React, { useState } from "react";
import { X, FileText, Info, BarChart3, Printer, Download, Sparkles, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";

interface SmartAnalysisModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    content: string;
    icon?: React.ReactNode;
    technicalData?: any;
    subtitle?: string;
    // We keep these props in the interface if SprintBoard passes them, but we ignore them in render.
    showActions?: boolean; 
    primaryActionLabel?: string;
    primaryActionIcon?: React.ReactNode;
    onLockIdea?: () => void;
    onStrategicPivot?: () => void;
    isIdeaLocked?: boolean;
    isCFO?: boolean;
    isVC?: boolean;
    vcScore?: number;
    financialHealth?: "Good" | "Stable" | "Critical";
}

export default function SmartAnalysisModal({
    isOpen,
    onClose,
    title,
    content,
    icon,
    technicalData,
    subtitle,
    isVC,
    vcScore
}: SmartAnalysisModalProps) {
    const [showTechnical, setShowTechnical] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        const textToCopy = showTechnical ? JSON.stringify(technicalData, null, 2) : content;
        try {
            await navigator.clipboard.writeText(textToCopy);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error("Failed to copy:", err);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-8">
            {/* Backdrop with heavy blur */}
            <div 
                className="absolute inset-0 bg-black/80 backdrop-blur-xl animate-in fade-in duration-500"
                onClick={onClose}
            />
            
            {/* Universal Insight Modal Container */}
            <div className="bg-[#111115]/80 border border-white/10 rounded-[32px] shadow-[0_0_100px_rgba(0,0,0,0.8)] max-w-5xl w-full h-full max-h-[90vh] flex flex-col relative z-[201] animate-in zoom-in-95 slide-in-from-bottom-8 duration-500 overflow-hidden backdrop-blur-2xl inner-glow">
                
                {/* Header: High-Contrast Executive Style */}
                <div className="px-10 py-8 border-b border-white/5 flex items-center justify-between shrink-0 bg-white/5 relative overflow-hidden backdrop-blur-md">
                    {/* Background Glow */}
                    <div className="absolute -top-24 -left-24 size-48 bg-primary-brand/10 blur-[80px] rounded-full" />
                    
                    <div className="flex items-center gap-6 relative z-10">
                        <div className="size-14 rounded-2xl bg-primary-brand/10 border border-primary-brand/20 flex items-center justify-center text-primary-brand shadow-2xl inner-glow">
                            {icon || <FileText className="size-7" />}
                        </div>
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <h3 className="text-3xl font-black text-white tracking-tighter uppercase italic">{title}</h3>
                                {isVC && vcScore !== undefined && (
                                    <span className={cn(
                                        "px-3 py-1 rounded-full text-[10px] font-black border uppercase tracking-widest",
                                        vcScore >= 70 ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"
                                    )}>
                                        Score: {vcScore}%
                                    </span>
                                )}
                            </div>
                            <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.2em]">{subtitle || "Project Intelligence Report"}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 relative z-10">
                        {technicalData && (
                            <button
                                onClick={() => setShowTechnical(!showTechnical)}
                                className={cn(
                                    "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 border inner-glow",
                                    showTechnical 
                                        ? "bg-primary-brand text-white border-primary-brand/40 shadow-[0_0_20px_rgba(99,102,241,0.3)]" 
                                        : "bg-white/5 text-slate-400 border-white/5 hover:text-white hover:border-white/20"
                                )}
                            >
                                <BarChart3 className="size-4" />
                                {showTechnical ? "View Analysis" : "System JSON"}
                            </button>
                        )}
                        
                        <div className="h-8 w-px bg-white/5 mx-2" />
                        
                        {/* Copy Content Button */}
                        <button 
                            onClick={handleCopy}
                            className={cn(
                                "p-2.5 border rounded-xl transition-all shadow-xl inner-glow flex items-center gap-2",
                                copied 
                                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" 
                                    : "bg-white/5 border-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                            )} 
                            title="Copy to Clipboard"
                        >
                            {copied ? <Sparkles className="size-4" /> : <FileText className="size-4" />}
                            <span className="text-[10px] font-bold uppercase tracking-widest">{copied ? "Copied!" : "Copy Text"}</span>
                        </button>
                        
                        <button 
                            onClick={onClose}
                            className="ml-4 text-slate-500 hover:text-white transition-colors"
                        >
                            <X className="size-6" />
                        </button>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 overflow-y-auto p-12 custom-scrollbar bg-black/20 relative">
                    {showTechnical ? (
                        <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
                            <div className="flex items-center gap-3 text-amber-500 bg-amber-500/5 px-4 py-3 rounded-2xl border border-amber-500/10">
                                <Sparkles className="size-5" />
                                <div className="text-left">
                                    <span className="text-[11px] font-black uppercase tracking-widest block">Raw Intelligence Trace</span>
                                    <span className="text-[10px] text-amber-500/60 font-medium">Unfiltered backend data parameters for audit trails.</span>
                                </div>
                            </div>
                            <div className="relative group">
                                <div className="absolute -inset-1 bg-gradient-to-r from-primary-brand/20 to-transparent rounded-2xl blur opacity-25" />
                                <pre className="text-xs font-mono text-slate-400 bg-black/40 p-8 rounded-2xl border border-white/5 overflow-x-auto custom-scrollbar leading-relaxed relative inner-glow">
                                    {JSON.stringify(technicalData, null, 2)}
                                </pre>
                            </div>
                        </div>
                    ) : (
                        <div className="max-w-4xl mx-auto animate-in fade-in duration-500">
                            <div className="prose prose-invert prose-slate max-w-none prose-headings:text-white prose-headings:font-black prose-headings:uppercase prose-headings:tracking-widest prose-p:text-slate-300 prose-p:leading-relaxed prose-li:text-slate-300">
                                <ReactMarkdown
                                    components={{
                                        h3: ({...props}) => <h3 className="text-xl mt-8 mb-4 border-l-2 border-primary-brand pl-4" {...props} />,
                                        h4: ({...props}) => <h4 className="text-lg mt-6 mb-3 text-primary-brand/80" {...props} />,
                                        ul: ({...props}) => <ul className="space-y-2 my-4 list-disc pl-5" {...props} />,
                                        li: ({...props}) => <li className="pl-2" {...props} />,
                                    }}
                                >
                                    {content}
                                </ReactMarkdown>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer: Simple Acknowledgment */}
                <div className="px-10 py-6 border-t border-white/5 flex items-center justify-between bg-[#0a0a0c] shrink-0 backdrop-blur-md">
                    <div className="flex items-center gap-4 text-slate-500 italic text-sm font-medium">
                        <Info className="size-4" />
                        Read-only detailed view. Data is securely immutated.
                    </div>

                    <div className="flex items-center gap-4">
                        <button 
                            onClick={onClose}
                            className="px-12 py-3 bg-white/[0.03] hover:bg-white/[0.08] text-white border border-white/10 rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-none"
                        >
                            Cerrar / Entendido
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
