import re

with open('frontend/components/dashboard/Header.tsx', 'r') as f:
    content = f.read()

# Fix imports
content = re.sub(
    r"import { useState } from 'react';\n\nimport { Rocket[^\n]+\nimport { useEffect } from 'react';",
    "import { useState, useEffect, useRef } from 'react';\n\nimport { Rocket, Copy, Download, Plus, Activity, RotateCw, ShieldCheck, AlertCircle } from 'lucide-react';",
    content
)

# Add state
state_code = """    const [isCreating, setIsCreating] = useState(false);

    // Export Dropdown State
    const [exportOpen, setExportOpen] = useState(false);
    const exportRef = useRef<HTMLDivElement>(null);

    // Close when clicking outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
                setExportOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);"""
content = content.replace("    const [isCreating, setIsCreating] = useState(false);", state_code)

# Replace dropdown JSX
old_jsx = """                    {/* Export dropdown */}
                    <div className="relative group">
                      <button className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors text-xs p-1" title="Export Project">
                        <Download className="size-3.5" />
                      </button>
                      
                      <div className="absolute right-0 top-full mt-1 bg-zinc-900 
                                      border border-white/10 rounded-xl overflow-hidden
                                      opacity-0 group-hover:opacity-100 transition-opacity
                                      z-50 min-w-[200px] shadow-xl pointer-events-none group-hover:pointer-events-auto">
                        <button
                          onClick={() => onExportBusinessReport?.()}
                          className="w-full text-left px-4 py-3 text-xs text-white/60
                                     hover:bg-white/5 hover:text-white transition-colors
                                     flex items-center gap-2"
                        >
                          <span>📄</span> Sprint Report (.md)
                        </button>
                        <div className="h-px bg-white/5" />
                        <button
                          onClick={() => onExportAIContext?.()}
                          className="w-full text-left px-4 py-3 text-xs text-white/60
                                     hover:bg-white/5 hover:text-white transition-colors
                                     flex items-center gap-2"
                        >
                          <span>🤖</span> AI Context (CLAUDE.md)
                        </button>
                      </div>
                    </div>"""

new_jsx = """                    {/* Export dropdown */}
                    <div ref={exportRef} className="relative">
                      <button
                        onClick={() => setExportOpen(!exportOpen)}
                        className="flex items-center gap-1.5 text-white/40 
                                   hover:text-white transition-colors text-xs p-2"
                        title="Export Project"
                      >
                        <Download className="size-3.5" />
                      </button>
                      
                      {exportOpen && (
                        <div className="absolute right-0 top-full mt-2 
                                        bg-zinc-900 border border-white/10 
                                        rounded-xl overflow-hidden z-50 
                                        min-w-[200px] shadow-2xl
                                        animate-in fade-in zoom-in-95 duration-200">
                          <div className="px-3 py-2 border-b border-white/5">
                            <p className="text-[10px] text-white/30 uppercase 
                                          tracking-widest font-mono">
                              Export Project
                            </p>
                          </div>
                          <button
                            onClick={() => { onExportBusinessReport?.(); setExportOpen(false); }}
                            className="w-full text-left px-4 py-3 text-xs 
                                       text-white/60 hover:bg-white/5 
                                       hover:text-white transition-colors 
                                       flex items-center gap-3"
                          >
                            <span className="text-base">📄</span>
                            <div>
                              <p className="font-medium">Sprint Report</p>
                              <p className="text-[10px] text-white/30">
                                Business document (.md)
                              </p>
                            </div>
                          </button>
                          <div className="h-px bg-white/5" />
                          <button
                            onClick={() => { onExportAIContext?.(); setExportOpen(false); }}
                            className="w-full text-left px-4 py-3 text-xs 
                                       text-white/60 hover:bg-white/5 
                                       hover:text-white transition-colors 
                                       flex items-center gap-3"
                          >
                            <span className="text-base">🤖</span>
                            <div>
                              <p className="font-medium">AI Context</p>
                              <p className="text-[10px] text-white/30">
                                For Claude Code / Antigravity (.md)
                              </p>
                            </div>
                          </button>
                        </div>
                      )}
                    </div>"""
content = content.replace(old_jsx, new_jsx)

with open('frontend/components/dashboard/Header.tsx', 'w') as f:
    f.write(content)
