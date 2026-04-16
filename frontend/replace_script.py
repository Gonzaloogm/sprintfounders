import re

with open("components/dashboard/SprintBoard.tsx", "r") as f:
    text = f.read()

start_marker = "const renderMarketResearch = () => {"
end_marker = "const renderContent = () => {"

new_content = """const renderMarketResearch = () => {
        if (!marketResearch) return (
            <div className="flex-1 flex flex-col items-center justify-center p-20 space-y-6 animate-pulse bg-zinc-950 rounded-3xl border border-zinc-800 m-6">
                <div className="size-16 rounded-full border-2 border-primary-brand/20 border-t-primary-brand animate-spin" />
                <div className="text-center space-y-2">
                    <h3 className="text-white/40 text-[10px] font-black uppercase tracking-[0.3em] font-data">Data Acquisition in Progress</h3>
                    <p className="text-white/10 text-[8px] font-bold uppercase tracking-widest">Synchronizing Neural Market Fragments...</p>
                </div>
            </div>
        );

        const hasViability = marketResearch.viability_score !== undefined;
        
        // Helper to check for estimated flags
        const isEstimated = (text) => text && text.toLowerCase().includes("estimated:");

        return (
            <div className="flex flex-col gap-6 w-full p-6 container mx-auto auto-rows-min font-sans">
                {/* SECTION 1: THE VIABILITY RADAR */}
                <Card className="bg-zinc-950 border-zinc-800 transition-all p-6 relative overflow-hidden group shadow-none">
                    <CardHeader className="pb-4 border-b border-zinc-800/50 mb-4 px-0 pt-0">
                        <div className="flex items-center gap-3">
                            <div className="size-10 rounded-xl bg-zinc-900 flex items-center justify-center text-zinc-300 border border-zinc-800">
                                <Target className="w-5 h-5" />
                            </div>
                            <div>
                                <CardTitle className="text-lg font-black uppercase tracking-tight text-white/90">Viability Radar</CardTitle>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mt-1">
                                    {marketResearch.viability_scoring?.viability_notes || marketResearch.viability_notes}
                                </p>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="px-0 pb-0">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {[
                                { label: "Pain", val: marketResearch.viability_scoring?.pain_score ?? marketResearch.pain_score, color: "text-rose-500" },
                                { label: "Saturation", val: marketResearch.viability_scoring?.saturation_score ?? marketResearch.saturation_score, color: "text-amber-500" },
                                { label: "Tech Complexity", val: marketResearch.viability_scoring?.technical_score ?? marketResearch.technical_score, color: "text-blue-500" },
                                { label: "Monetization", val: marketResearch.viability_scoring?.monetization_score ?? marketResearch.monetization_score, color: "text-emerald-500" }
                            ].map((s, idx) => (
                                <div key={idx} className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 flex flex-col items-center justify-center text-center">
                                    <span className="text-[10px] uppercase font-bold text-zinc-600 tracking-widest mb-2">{s.label}</span>
                                    <span className={`text-4xl font-mono font-bold tracking-tighter ${s.color}`}>{s.val !== undefined ? s.val : "-"}</span>
                                    <span className="text-[9px] text-zinc-700 font-mono mt-1">MAX 25</span>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* SECTION 2: THE BOTTOM-UP MATH */}
                <Card className="bg-zinc-950 border-zinc-800 transition-all p-6 relative overflow-hidden shadow-none">
                    <CardHeader className="pb-4 border-b border-zinc-800/50 mb-4 px-0 pt-0">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="size-10 rounded-xl bg-zinc-900 flex items-center justify-center text-zinc-300 border border-zinc-800">
                                    <BarChart2 className="w-5 h-5" />
                                </div>
                                <div>
                                    <CardTitle className="text-lg font-black uppercase tracking-tight text-white/90">The Bottom-Up Math</CardTitle>
                                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mt-1">Market Size Derivation</p>
                                </div>
                            </div>
                            {isEstimated(marketResearch.market_size_estimation?.summary || "") && (
                                <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-500 text-[9px] font-bold uppercase tracking-widest rounded-md flex items-center gap-2">
                                    <AlertTriangle className="size-3" /> Low Confidence / Model Derived
                                </div>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent className="px-0 pb-0">
                        <div className="text-2xl font-mono text-white font-black tracking-tight mb-4 border-l-2 border-zinc-700 pl-4 py-1">
                            {marketResearch.market_size_estimation?.summary || marketResearch.market_size_estimation}
                        </div>
                        <div className="bg-[#030303] border border-zinc-800/80 p-5 rounded-xl font-mono text-xs text-zinc-400 leading-relaxed whitespace-pre-wrap">
                            <span className="text-zinc-600 mb-4 block animate-pulse">/* Executing Method: bottom_up_cross_check() */</span>
                            {marketResearch.market_size_estimation?.full_details || "Derivation logic unavailable."}
                        </div>
                    </CardContent>
                </Card>

                {/* SECTION 3: COMPETITIVE TRENCH MAP */}
                <Card className="bg-zinc-950 border-zinc-800 transition-all p-6 relative overflow-hidden shadow-none">
                    <CardHeader className="pb-4 border-b border-zinc-800/50 mb-4 px-0 pt-0">
                        <div className="flex items-center gap-3">
                            <div className="size-10 rounded-xl bg-zinc-900 flex items-center justify-center text-zinc-300 border border-zinc-800">
                                <Crosshair className="w-5 h-5" />
                            </div>
                            <div>
                                <CardTitle className="text-lg font-black uppercase tracking-tight text-white/90">Competitive Trench Map</CardTitle>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mt-1">Niche Startups vs Incumbents</p>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="px-0 pb-0 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <h4 className="text-[10px] font-black text-rose-500 uppercase tracking-widest flex items-center gap-2 border-b border-zinc-800 pb-2">
                                <Target className="size-3" /> Niche Startups
                            </h4>
                            <div className="space-y-3">
                                {marketResearch.competitors?.filter((c: any) => c.category && c.category.toLowerCase().includes('niche')).map((comp: any, i: number) => (
                                    <div key={i} className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
                                        <p className="text-white font-bold text-sm mb-2">{comp.name}</p>
                                        <p className="text-[11px] text-zinc-400 leading-relaxed font-mono"><span className="text-red-400 font-bold uppercase tracking-widest text-[9px] mr-1">Vulnerability:</span> {comp.weakness}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="space-y-4">
                            <h4 className="text-[10px] font-black text-blue-500 uppercase tracking-widest flex items-center gap-2 border-b border-zinc-800 pb-2">
                                <ShieldCheck className="size-3" /> Incumbent Giants
                            </h4>
                            <div className="space-y-3">
                                {marketResearch.competitors?.filter((c: any) => c.category && c.category.toLowerCase().includes('incumbent')).map((comp: any, i: number) => (
                                    <div key={i} className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
                                        <p className="text-white font-bold text-sm mb-2">{comp.name}</p>
                                        <p className="text-[11px] text-zinc-400 leading-relaxed font-mono"><span className="text-red-400 font-bold uppercase tracking-widest text-[9px] mr-1">Vulnerability:</span> {comp.weakness}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                        
                        {/* Fallback if old schema missing category */}
                        {marketResearch.competitors && !marketResearch.competitors.some((c: any) => c.category) && (
                            <div className="col-span-1 md:col-span-2 space-y-3">
                                {marketResearch.competitors.map((comp: any, i: number) => (
                                    <div key={i} className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
                                        <p className="text-white font-bold text-sm mb-2">{comp.name}</p>
                                        <p className="text-[11px] text-zinc-400 leading-relaxed font-mono"><span className="text-red-400 font-bold uppercase tracking-widest text-[9px] mr-1">Vulnerability:</span> {comp.weakness}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* SECTION 4: TECHNICAL & LEGAL MOATS */}
                <Card className="bg-zinc-950 border-zinc-800 transition-all p-6 relative overflow-hidden shadow-none">
                    <CardHeader className="pb-4 border-b border-zinc-800/50 mb-4 px-0 pt-0">
                        <div className="flex items-center gap-3">
                            <div className="size-10 rounded-xl bg-zinc-900 flex items-center justify-center text-zinc-300 border border-zinc-800">
                                <LockKeyhole className="w-5 h-5" />
                            </div>
                            <div>
                                <CardTitle className="text-lg font-black uppercase tracking-tight text-white/90">Critical Constraints</CardTitle>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mt-1">Technical Barriers & Regulatory Landscape</p>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="px-0 pb-0 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <h4 className="text-[10px] font-black text-rose-500 uppercase tracking-widest mb-1 border-b border-zinc-800 pb-2">Technical Moats</h4>
                            <div className="flex flex-col gap-3">
                                {typeof marketResearch.technical_barriers === 'object' && marketResearch.technical_barriers !== null
                                    ? Object.entries(marketResearch.technical_barriers).map(([key, val], i) => (
                                        <div key={i} className="bg-[#030303] border-l-2 border-zinc-800 p-3 rounded-r-lg">
                                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">{key}</span>
                                            <span className="text-xs text-zinc-500 leading-relaxed">{val as string}</span>
                                        </div>
                                    ))
                                    : <div className="bg-[#030303] border-l-2 border-zinc-800 p-3"><span className="text-xs text-zinc-500">{marketResearch.technical_barriers}</span></div>
                                }
                            </div>
                        </div>
                        <div className="space-y-4">
                            <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-1 border-b border-zinc-800 pb-2">Regulatory Liabilities</h4>
                            <div className="flex flex-col gap-3">
                                {typeof marketResearch.regulatory_landscape === 'object' && marketResearch.regulatory_landscape !== null
                                    ? Object.entries(marketResearch.regulatory_landscape).map(([key, val], i) => (
                                        <div key={i} className="bg-[#030303] border-l-2 border-zinc-800 p-3 rounded-r-lg">
                                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">{key}</span>
                                            <span className="text-xs text-zinc-500 leading-relaxed">{val as string}</span>
                                        </div>
                                    ))
                                    : <div className="bg-[#030303] border-l-2 border-zinc-800 p-3"><span className="text-xs text-zinc-500">{marketResearch.regulatory_landscape}</span></div>
                                }
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* ────── VIABILITY GATE ────── */}
                <div className="mt-4">
                    {hasViability && !financialModel && (
                        <ViabilityGate
                            viabilityScore={marketResearch.viability_score}
                            viabilityLevel={marketResearch.viability_level}
                            viabilityNotes={marketResearch.viability_scoring?.viability_notes || marketResearch.viability_notes}
                            painScore={marketResearch.viability_scoring?.pain_score || marketResearch.pain_score}
                            saturationScore={marketResearch.viability_scoring?.saturation_score || marketResearch.saturation_score}
                            technicalScore={marketResearch.viability_scoring?.technical_score || marketResearch.technical_score}
                            monetizationScore={marketResearch.viability_scoring?.monetization_score || marketResearch.monetization_score}
                            isCFOing={isCFOing || false}
                            onProceed={(phase, next) => {
                                setIsProceeding(true);
                                onProceed?.(phase, next); // from outer props
                            }}
                            onAutoPivot={handleAutoPivot}
                            isRefining={isRefining}
                            refinedIdea={refinedIdea}
                            onRejectPivot={() => setRefinedIdea(null)}
                            onAcceptPivot={handleAcceptPivot}
                            isIdeaLocked={!!isIdeaLocked}
                            textareaRef={textareaRef}
                            isProceeding={isProceeding}
                        />
                    )}

                    {isIdeaLocked && (
                        <div className="flex items-center gap-4 bg-zinc-900 border border-zinc-800 p-4 rounded-xl mt-6">
                            <CheckCircle className="size-5 text-emerald-500" />
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Viability Assessment Finalized</span>
                                <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono mt-0.5">Proceeded to Architecture</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    """

start_idx = text.find(start_marker)
end_idx = text.find(end_marker)

if start_idx != -1 and end_idx != -1:
    final_text = text[:start_idx] + new_content + text[end_idx:]
    with open("components/dashboard/SprintBoard.tsx", "w") as f:
        f.write(final_text)
    print("Success")
else:
    print("Markers not found")

