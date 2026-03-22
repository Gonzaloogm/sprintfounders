import React from "react";
import { Box, Layers, Cpu, ShieldCheck } from "lucide-react";

interface PackageSystemProps {
    dependencies: string[];
    techStack?: {
        frontend: string;
        backend: string;
        database: string;
    };
}

export default function PackageSystem({ dependencies, techStack }: PackageSystemProps) {
    return (
        <div className="flex flex-col h-full bg-[#030303]/40 backdrop-blur-2xl border border-white/5 rounded-xl overflow-hidden inner-glow">
            <div className="p-3 border-b border-white/5 flex items-center justify-between bg-black/20">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Package Registry</span>
                <span className="text-[9px] font-mono text-green-500/70 flex items-center gap-1">
                    <ShieldCheck className="size-3" />
                    Verified Stack
                </span>
            </div>
            
            <div className="p-4 space-y-6">
                {/* Tech Stack Summary */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                        <div className="flex items-center gap-2 mb-1">
                            <Layers className="size-3 text-indigo-400" />
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Frontend</span>
                        </div>
                        <p className="text-xs text-white font-mono">{techStack?.frontend || "Next.js 14"}</p>
                    </div>
                    <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                        <div className="flex items-center gap-2 mb-1">
                            <Cpu className="size-3 text-amber-500" />
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Backend</span>
                        </div>
                        <p className="text-xs text-white font-mono">{techStack?.backend || "FastAPI"}</p>
                    </div>
                </div>

                {/* Dependencies List */}
                <div className="space-y-2">
                    <div className="flex items-center gap-2 px-1">
                        <Box className="size-3.5 text-slate-500" />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Dependencies</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                        {dependencies.map((dep, i) => (
                            <span 
                                key={i} 
                                className="px-2 py-1 bg-white/5 border border-white/5 text-[10px] text-slate-400 rounded-md font-mono hover:text-white hover:bg-white/10 transition-all cursor-default"
                            >
                                {dep}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
