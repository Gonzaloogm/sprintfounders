"use client";

import React from "react";
import { Archive, Terminal } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

interface MarketResearchData {
    viability_score?: number;
    icp?: string;
    market_size_estimation?: string;
    competitors?: Array<{ name: string, weakness: string }>;
    strategic_differentiators?: string[];
    viability_notes?: string;
}

interface ArchivesViewProps {
    workspaceId: string;
    ideaHistory: Record<string, any>[];
    onRestoreVersion: (snapshot: Record<string, any>) => void;
}

export const ArchivesView = ({
    workspaceId,
    ideaHistory,
    onRestoreVersion
}: ArchivesViewProps) => {

    const mdComponents: Record<string, React.ElementType> = {
        h1: ({ ...props }) => <h1 className="text-white font-bold text-xl mt-4 mb-2" {...props} />,
        h2: ({ ...props }) => <h2 className="text-gray-100 font-bold text-lg mt-4 mb-2 uppercase tracking-wide" {...props} />,
        h3: ({ ...props }) => <h3 className="text-gray-200 font-semibold text-base mt-3 mb-1" {...props} />,
        strong: ({ ...props }) => <strong className="text-white font-bold" {...props} />,
        p: ({ ...props }) => <p className="text-gray-300 leading-relaxed mb-4" {...props} />,
        li: ({ ...props }) => <li className="text-gray-300 ml-4 list-disc mb-1" {...props} />,
        ul: ({ ...props }) => <ul className="mb-3 space-y-1" {...props} />,
    };

    if (!ideaHistory || ideaHistory.length === 0) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center bg-background-dark animate-in fade-in duration-500">
                <div className="size-16 rounded-2xl bg-surface-dark border border-border-dark flex items-center justify-center mb-4 shadow-xl">
                    <Archive className="text-slate-400 size-8" />
                </div>
                <h3 className="text-white text-lg font-bold mb-2">No iteration history yet</h3>
                <p className="text-slate-400 text-sm max-w-sm text-center">
                    Refine your idea manually or accept an AI Pivot in the Sprint Board to see previous versions here.
                </p>
            </div>
        );
    }

    const displayHistory = [...ideaHistory].reverse();

    return (
        <div className="flex-1 overflow-y-auto bg-background-dark p-8 animate-in fade-in duration-500 custom-scrollbar">
            <div className="max-w-4xl mx-auto space-y-8">
                <div className="flex items-center gap-3 border-b border-border-dark pb-4">
                    <div className="size-10 rounded-xl bg-surface-dark border border-border-dark flex items-center justify-center">
                        <span className="material-symbols-outlined text-slate-400 text-[20px]">history</span>
                    </div>
                    <div>
                        <h2 className="text-white text-xl font-bold">Version Control</h2>
                        <p className="text-sm text-slate-400">Track the evolution of your startup idea and market analysis.</p>
                    </div>
                </div>

                <Accordion type="single" collapsible className="w-full space-y-6">
                    {displayHistory.map((entry, reversedIdx) => {
                        const chronologicalNumber = ideaHistory.length - reversedIdx;
                        const isAI = (entry.author as string)?.includes('AI');
                        const date = new Date(entry.timestamp as string);
                        const formattedDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                        const formattedTime = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

                        const vcScore = (entry.vc_analysis as any)?.vc_score;
                        const mrScore = (entry.market_research as any)?.viability_score;

                        const ideaText = (entry.raw_idea || entry.idea) as string;
                        const marketData = entry.market_research as MarketResearchData | undefined;
                        const arch = entry.product_architecture || entry.architecture_data;
                        const fm = entry.financial_model;
                        const vc = entry.vc_analysis;

                        return (
                            <AccordionItem
                                value={entry.timestamp as string}
                                key={entry.timestamp as string}
                                className="bg-surface-dark border border-border-dark rounded-xl overflow-hidden shadow-lg"
                            >
                                <div className="flex items-center w-full pr-4 group">
                                    <AccordionTrigger className="px-5 py-4 hover:no-underline hover:bg-white/[0.02] transition-colors flex-1">
                                        <div className="flex items-center justify-between w-full pr-4">
                                            <div className="flex items-center gap-4 flex-wrap">
                                                <div className="text-left">
                                                    <h3 className="text-white font-bold text-base">Iteration {chronologicalNumber}</h3>
                                                    <div className="text-xs font-mono text-slate-500 mt-1">
                                                        {formattedDate} - {formattedTime}
                                                    </div>
                                                </div>

                                                {/* Author Badge */}
                                                {isAI ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/40 bg-violet-500/15 text-violet-300 px-2.5 py-0.5 text-xs font-bold">
                                                        <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                                                        {entry.author as string || 'AI Pivot'}
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-600 bg-slate-800/80 text-slate-400 px-2.5 py-0.5 text-xs font-bold">
                                                        <span className="material-symbols-outlined text-[14px]">person</span>
                                                        {entry.author as string || '👤 Manual Input'}
                                                    </span>
                                                )}

                                                {/* Presence Badges */}
                                                <div className="flex flex-wrap gap-2 items-center">
                                                    {marketData && (
                                                        <span className="inline-flex items-center text-[10px] bg-sky-500/10 border border-sky-500/30 text-sky-400 px-1.5 py-0.5 rounded font-bold" title="Market Research Present">
                                                            📊 Research
                                                        </span>
                                                    )}
                                                    {arch && (
                                                        <span className="inline-flex items-center text-[10px] bg-violet-500/10 border border-violet-500/30 text-violet-300 px-1.5 py-0.5 rounded font-bold" title="Product Architecture Present">
                                                            🏗️ Arch
                                                        </span>
                                                    )}
                                                    {fm && (
                                                        <span className="inline-flex items-center text-[10px] bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 px-1.5 py-0.5 rounded font-bold" title="Financial Model Present">
                                                            💰 CFO
                                                        </span>
                                                    )}
                                                    {vc && (
                                                        <span className="inline-flex items-center text-[10px] bg-red-500/10 border border-red-500/30 text-red-300 px-1.5 py-0.5 rounded font-bold" title="VC Analysis Present">
                                                            ⚖️ VC
                                                        </span>
                                                    )}
                                                    {entry.type === "Build Snapshot" && (
                                                        <span className="inline-flex items-center text-[10px] bg-amber-500/10 border border-amber-500/30 text-amber-300 px-1.5 py-0.5 rounded font-bold" title="Build Snapshot">
                                                            <Terminal className="size-2.5 mr-1" /> Code
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                {mrScore !== undefined && (
                                                    <div className={`px-2 py-0.5 rounded border text-[11px] font-bold ${mrScore > 75 ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                                        mrScore >= 40 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                                            'bg-red-500/10 text-red-400 border-red-500/20'
                                                        }`}>
                                                        Market: {mrScore}/100
                                                    </div>
                                                )}
                                                {vcScore !== undefined && (
                                                    <div className={`px-2 py-0.5 rounded border text-[11px] font-bold ${vcScore > 75 ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                                                        vcScore >= 40 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                                            'bg-red-500/10 text-red-400 border-red-500/20'
                                                        }`}>
                                                        VC: {vcScore}/100
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </AccordionTrigger>

                                    {reversedIdx !== 0 && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onRestoreVersion(entry);
                                            }}
                                            className="ml-4 z-10 px-3 py-1 bg-surface-dark border border-slate-600 hover:border-slate-400 text-slate-300 hover:text-white rounded-md text-sm font-bold transition-colors shadow-sm"
                                        >
                                            Restore this Version
                                        </button>
                                    )}
                                </div>

                                <AccordionContent className="px-6 pb-6 border-t border-border-dark pt-6 bg-background-dark/30">
                                    <div className="space-y-6">
                                        {/* SECTION: The Input */}
                                        <div className="bg-surface-dark/50 border border-border-dark rounded-xl p-4">
                                            <h4 className="text-xs uppercase tracking-wider text-slate-500 font-bold mb-3 flex items-center gap-2">
                                                <span className="material-symbols-outlined text-[16px]">lightbulb</span>
                                                The Input
                                            </h4>
                                            <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap italic">
                                                "{ideaText}"
                                            </p>
                                        </div>

                                        {/* Nested Accordions for Agent Outputs */}
                                        <Accordion type="multiple" className="space-y-4">

                                            {/* MARKET RESEARCH */}
                                            {marketData && Object.keys(marketData).length > 0 && (
                                                <AccordionItem value="market" className="border border-border-dark rounded-lg overflow-hidden bg-surface-dark/30">
                                                    <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-white/[0.02]">
                                                        <div className="flex items-center gap-2">
                                                            <span className="material-symbols-outlined text-sky-400">analytics</span>
                                                            <span className="text-sm font-bold text-white">Market Research</span>
                                                        </div>
                                                    </AccordionTrigger>
                                                    <AccordionContent className="px-4 pb-4 pt-2 border-t border-border-dark/50">
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                            {marketData.icp && (
                                                                <div className="bg-background-dark/50 border border-border-dark p-3 rounded-lg">
                                                                    <div className="text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wider">Ideal Customer Profile</div>
                                                                    <div className="text-sm prose prose-invert prose-sm max-w-none">
                                                                        <ReactMarkdown components={mdComponents}>{marketData.icp}</ReactMarkdown>
                                                                    </div>
                                                                </div>
                                                            )}
                                                            {marketData.market_size_estimation && (
                                                                <div className="bg-background-dark/50 border border-border-dark p-3 rounded-lg">
                                                                    <div className="text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wider">Market Size</div>
                                                                    <div className="text-sm prose prose-invert prose-sm max-w-none">
                                                                        <ReactMarkdown components={mdComponents}>{marketData.market_size_estimation}</ReactMarkdown>
                                                                    </div>
                                                                </div>
                                                            )}
                                                            {marketData.competitors && marketData.competitors.length > 0 && (
                                                                <div className="bg-background-dark/50 border border-border-dark p-3 rounded-lg md:col-span-2">
                                                                    <div className="text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wider">Competitors</div>
                                                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 mt-2">
                                                                        {marketData.competitors.map((comp, cIdx) => (
                                                                            <div key={cIdx} className="bg-surface-dark border border-border-dark p-2 rounded">
                                                                                <div className="font-bold text-white text-xs">{comp.name}</div>
                                                                                <div className="text-[10px] text-slate-400">Weakness: {comp.weakness}</div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </AccordionContent>
                                                </AccordionItem>
                                            )}

                                            {/* PRODUCT ARCHITECTURE */}
                                            {arch && (
                                                <AccordionItem value="architecture" className="border border-border-dark rounded-lg overflow-hidden bg-surface-dark/30">
                                                    <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-white/[0.02]">
                                                        <div className="flex items-center gap-2">
                                                            <span className="material-symbols-outlined text-violet-400">architecture</span>
                                                            <span className="text-sm font-bold text-white">Product Architecture</span>
                                                        </div>
                                                    </AccordionTrigger>
                                                    <AccordionContent className="px-4 pb-4 pt-2 border-t border-border-dark/50">
                                                        <div className="space-y-4">
                                                            {/* Database Schema */}
                                                            {(arch.database_schema || arch.db_schema) && (
                                                                <div className="bg-background-dark/50 border border-border-dark p-3 rounded-lg">
                                                                    <div className="text-[10px] text-violet-300 font-bold mb-2 uppercase tracking-wider">Database Schema</div>
                                                                    <pre className="text-xs text-slate-300 font-mono overflow-x-auto p-2 bg-black/20 rounded">
                                                                        {typeof (arch.database_schema || arch.db_schema) === 'string'
                                                                            ? (arch.database_schema || arch.db_schema)
                                                                            : JSON.stringify(arch.database_schema || arch.db_schema, null, 2)
                                                                        }
                                                                    </pre>
                                                                </div>
                                                            )}

                                                            {/* API Endpoints */}
                                                            {arch.endpoints && (
                                                                <div className="bg-background-dark/50 border border-border-dark p-3 rounded-lg">
                                                                    <div className="text-[10px] text-violet-300 font-bold mb-2 uppercase tracking-wider">API Endpoints</div>
                                                                    <pre className="text-xs text-slate-300 font-mono overflow-x-auto p-2 bg-black/20 rounded">
                                                                        {typeof arch.endpoints === 'string'
                                                                            ? arch.endpoints
                                                                            : JSON.stringify(arch.endpoints, null, 2)
                                                                        }
                                                                    </pre>
                                                                </div>
                                                            )}

                                                            {/* Roadmap */}
                                                            {arch.roadmap?.length > 0 && (
                                                                <div className="bg-background-dark/50 border border-border-dark p-3 rounded-lg">
                                                                    <div className="text-[10px] text-violet-300 font-bold mb-2 uppercase tracking-wider">Roadmap</div>
                                                                    <div className="space-y-2">
                                                                        {arch.roadmap.map((phase: any, idx: number) => (
                                                                            <div key={idx} className="text-xs border-l-2 border-violet-500/50 pl-2">
                                                                                <span className="font-bold text-slate-200">{phase.phase_name}</span>
                                                                                <span className="text-slate-500 mx-2">—</span>
                                                                                <span className="text-violet-400 font-mono">{phase.duration}</span>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </AccordionContent>
                                                </AccordionItem>
                                            )}

                                            {/* FINANCIAL MODEL */}
                                            {fm && (
                                                <AccordionItem value="cfo" className="border border-border-dark rounded-lg overflow-hidden bg-surface-dark/30">
                                                    <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-white/[0.02]">
                                                        <div className="flex items-center gap-2">
                                                            <span className="material-symbols-outlined text-emerald-400">payments</span>
                                                            <span className="text-sm font-bold text-white">Financial Model</span>
                                                        </div>
                                                    </AccordionTrigger>
                                                    <AccordionContent className="px-4 pb-4 pt-2 border-t border-border-dark/50">
                                                        <div className="space-y-4">
                                                            {fm.pricing_tiers?.length > 0 && (
                                                                <div className="bg-background-dark/50 border border-border-dark p-3 rounded-lg">
                                                                    <div className="text-[10px] text-emerald-300 font-bold mb-2 uppercase tracking-wider">Pricing Strategy</div>
                                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                                        {fm.pricing_tiers.map((tier: any, idx: number) => (
                                                                            <div key={idx} className="bg-surface-dark/50 p-2 rounded flex justify-between items-center text-xs">
                                                                                <span className="text-slate-200">{tier.tier_name}</span>
                                                                                <span className="font-mono text-emerald-400 font-bold">${tier.monthly_price}/mo</span>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            )}
                                                            {fm.break_even_metrics && (
                                                                <div className="grid grid-cols-2 gap-3">
                                                                    <div className="bg-background-dark/50 border border-border-dark p-3 rounded-lg">
                                                                        <div className="text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wider">Target MRR</div>
                                                                        <div className="text-sm text-emerald-400 font-mono font-bold">${fm.break_even_metrics.target_mrr?.toLocaleString()}</div>
                                                                    </div>
                                                                    <div className="bg-background-dark/50 border border-border-dark p-3 rounded-lg">
                                                                        <div className="text-[10px] text-slate-400 font-bold mb-1 uppercase tracking-wider">Customers Needed</div>
                                                                        <div className="text-sm text-emerald-400 font-mono font-bold">{fm.break_even_metrics.customers_needed}</div>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </AccordionContent>
                                                </AccordionItem>
                                            )}

                                            {/* VC ANALYSIS */}
                                            {vc && (
                                                <AccordionItem value="vc" className="border border-border-dark rounded-lg overflow-hidden bg-surface-dark/30">
                                                    <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-white/[0.02]">
                                                        <div className="flex items-center gap-2">
                                                            <span className="material-symbols-outlined text-red-400">local_fire_department</span>
                                                            <span className="text-sm font-bold text-white">VC Analysis</span>
                                                        </div>
                                                    </AccordionTrigger>
                                                    <AccordionContent className="px-4 pb-4 pt-2 border-t border-border-dark/50">
                                                        <div className="space-y-4">
                                                            <div className="flex items-center gap-4 bg-background-dark/50 border border-border-dark p-3 rounded-lg">
                                                                <div className={`text-4xl font-black font-mono ${vc.vc_score >= 70 ? 'text-green-400' : vc.vc_score >= 40 ? 'text-amber-400' : 'text-red-400'}`}>
                                                                    {vc.vc_score ?? '?'}<span className="text-lg text-slate-500">%</span>
                                                                </div>
                                                                <div>
                                                                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Funding Probability</div>
                                                                    <div className="text-xs text-slate-300">Based on competitive defensibility & unit economics.</div>
                                                                </div>
                                                            </div>

                                                            {vc.the_bear_case && (
                                                                <div className="bg-background-dark/50 border border-border-dark p-3 rounded-lg">
                                                                    <div className="text-[10px] text-red-400 font-bold mb-1 uppercase tracking-wider text-center">Bear Case</div>
                                                                    <p className="text-xs text-slate-300 leading-relaxed italic">"{vc.the_bear_case}"</p>
                                                                </div>
                                                            )}

                                                            {vc.critical_questions?.length > 0 && (
                                                                <div className="bg-background-dark/50 border border-border-dark p-3 rounded-lg">
                                                                    <div className="text-[10px] text-orange-400 font-bold mb-2 uppercase tracking-wider">Critical Questions to Answer</div>
                                                                    <ul className="space-y-2">
                                                                        {vc.critical_questions.map((q: string, qi: number) => (
                                                                            <li key={qi} className="text-xs text-slate-300 flex gap-2 items-start">
                                                                                <span className="bg-orange-500/10 text-orange-500 font-mono px-1 rounded text-[10px] mt-0.5">Q{qi + 1}</span>
                                                                                <span>{q}</span>
                                                                            </li>
                                                                        ))}
                                                                    </ul>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </AccordionContent>
                                                </AccordionItem>
                                            )}
                                            {/* LEGACY CODE SNAPSHOT (Conditional) */}
                                            {entry.type === "Build Snapshot" && entry.previous_builder_data?.generated_code && (
                                                <AccordionItem value="legacy-code" className="border border-amber-500/30 rounded-lg overflow-hidden bg-amber-500/5">
                                                    <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-white/[0.02]">
                                                        <div className="flex items-center gap-2">
                                                            <Terminal className="size-4 text-amber-400" />
                                                            <span className="text-sm font-bold text-amber-200">Legacy Code Snapshot</span>
                                                        </div>
                                                    </AccordionTrigger>
                                                    <AccordionContent className="px-0 pb-0 pt-0 border-t border-amber-500/20">
                                                        <div className="max-h-[400px] overflow-y-auto custom-scrollbar bg-black/40">
                                                            <SyntaxHighlighter
                                                                language="python"
                                                                style={vscDarkPlus}
                                                                customStyle={{
                                                                    margin: 0,
                                                                    padding: '1.5rem',
                                                                    fontSize: '0.8rem',
                                                                    backgroundColor: 'transparent'
                                                                }}
                                                            >
                                                                {entry.previous_builder_data.generated_code}
                                                            </SyntaxHighlighter>
                                                        </div>
                                                    </AccordionContent>
                                                </AccordionItem>
                                            )}
                                        </Accordion>
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        );
                    })}
                </Accordion>
            </div>
        </div>
    );
};
