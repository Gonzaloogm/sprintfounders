import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import SmartAnalysisModal from "@/components/ui/SmartAnalysisModal";
import { cn } from "@/lib/utils";
import { FileText, ChevronRight, Lock, RefreshCw, AlertTriangle, X, ShieldCheck, BarChart3, Info, TrendingUp } from "lucide-react";

interface PricingTier {
    tier_name: string;
    monthly_price: number;
    key_features: string[];
}

interface CostEstimates {
    fixed_costs_monthly: number;
    variable_costs_per_user: number;
}

interface BreakEvenMetrics {
    target_mrr: number;
    customers_needed: number;
}

interface UnitEconomics {
    estimated_cac: number;
    estimated_ltv: number;
}

interface FundingRequirements {
    recommended_seed_round: number;
    runway_months: number;
}

interface MonthlyProjection {
    month: number;
    projected_revenue: number;
    projected_expenses: number;
}

interface FinancialModel {
    pricing_tiers: PricingTier[];
    cost_estimates: CostEstimates;
    break_even_metrics: BreakEvenMetrics;
    unit_economics?: UnitEconomics;
    funding_requirements?: FundingRequirements;
    twelve_month_projection?: MonthlyProjection[];
    five_year_projection?: MonthlyProjection[];
    burn_rate_analysis?: string;
    detailed_break_even?: string;
    cfo_summary: string;
}

interface CFOViewProps {
    financialModel?: FinancialModel;
    isCFOing: boolean;
    isIdeaLocked?: boolean;
    onRunCFO: () => void;
    onStop: () => void;
    onRunVC?: () => void;
    onStrategicPivot?: () => void;
    hasProceeded?: boolean;
}

export default function CFOView({ 
    financialModel, 
    isCFOing, 
    isIdeaLocked,
    onRunCFO, 
    onStop,
    onRunVC,
    onStrategicPivot,
    hasProceeded
}: CFOViewProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showWarningModal, setShowWarningModal] = useState(false);
    const [showPivotModal, setShowPivotModal] = useState(false);

    if (!financialModel) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-6 w-full relative z-20">
                <div className="flex flex-col items-center max-w-lg text-center animate-in fade-in zoom-in-95 duration-500">
                    <div className="size-16 rounded-2xl bg-surface-dark border border-border-dark flex items-center justify-center mb-4 shadow-xl">
                        <span className="material-symbols-outlined text-[32px] text-slate-400 animate-pulse">query_stats</span>
                    </div>
                    <h3 className="text-white text-lg font-bold mb-2">Awaiting Financial Modeling</h3>
                    <p className="text-slate-400 text-sm max-w-sm text-center mb-6">
                        The Virtual CFO is ready to generate a strict financial model, pricing tiers, and break-even metrics for your SaaS.
                    </p>

                    {isCFOing ? (
                        <button
                            onClick={onStop}
                            className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-lg shadow-red-500/20 transition-all active:scale-[0.98] flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined animate-spin text-[18px]">sync</span>
                            Stop Execution
                        </button>
                    ) : (
                        <button
                            onClick={onRunCFO}
                            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 border border-emerald-500 hover:border-white/20 text-white font-semibold rounded-xl shadow-md transition-all active:scale-[0.98] flex items-center gap-2"
                        >
                            <span className="material-symbols-outlined text-[18px]">query_stats</span>
                            Run Financial Analysis
                        </button>
                    )}

                    <p className="text-xs text-slate-500 mt-4 italic">
                        If the process was interrupted, you can safely retry here.
                    </p>
                </div>
            </div>
        );
    }

    const getCFOFormattedContent = () => {
        if (!financialModel) return "";
        let content = `### Executive Summary\n${financialModel.cfo_summary}\n\n`;
        
        if (financialModel.five_year_projection && financialModel.five_year_projection.length > 0) {
            content += `### 5-Year Cash Flow Projections\n`;
            financialModel.five_year_projection.forEach(proj => {
                const label = proj.month % 12 === 0 ? `Year ${proj.month / 12}` : `Month ${proj.month}`;
                content += `- **${label}**: Revenue $${proj.projected_revenue.toLocaleString()} | Expenses $${proj.projected_expenses.toLocaleString()}\n`;
            });
            content += `\n`;
        }

        if (financialModel.burn_rate_analysis) {
            content += `### Burn Rate Analysis\n${financialModel.burn_rate_analysis}\n\n`;
        }
        
        if (financialModel.detailed_break_even) {
            content += `### Detailed Break-Even Rationale\n${financialModel.detailed_break_even}\n\n`;
        }

        if (financialModel.unit_economics) {
            content += `### Unit Economics\n`;
            content += `- **Est. CAC**: $${financialModel.unit_economics.estimated_cac.toLocaleString()}\n`;
            content += `- **Est. LTV**: $${financialModel.unit_economics.estimated_ltv.toLocaleString()}\n`;
            content += `- **LTV:CAC Ratio**: ${(financialModel.unit_economics.estimated_ltv / financialModel.unit_economics.estimated_cac).toFixed(2)}x\n\n`;
        }

        return content;
    };

    const handleLockAttempt = () => {
        const projections = financialModel.twelve_month_projection || [];
        const lastMonth = projections[projections.length - 1];
        const isProfitableByYearEnd = lastMonth ? (lastMonth.projected_revenue > lastMonth.projected_expenses) : true;
        
        const ltvCac = (financialModel.unit_economics?.estimated_ltv || 0) / (financialModel.unit_economics?.estimated_cac || 1);
        const isUnitEconomicViable = financialModel.unit_economics ? ltvCac >= 3 : true;

        if (!isProfitableByYearEnd || !isUnitEconomicViable) {
            setShowWarningModal(true);
        } else {
            if (onRunVC) onRunVC();
        }
    };

    return (
        <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
            <SmartAnalysisModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="SaaS Financial Audit"
                content={getCFOFormattedContent()}
                icon={<BarChart3 className="size-6" />}
                technicalData={financialModel}
                subtitle="Chief Financial Officer Perspective"
                showActions={!isIdeaLocked}
                primaryActionLabel="PROCEED TO VC SIMULATOR"
                primaryActionIcon={<TrendingUp className="size-4" />}
                onLockIdea={handleLockAttempt}
                onStrategicPivot={() => { setIsModalOpen(false); setShowPivotModal(true); }}
                isIdeaLocked={isIdeaLocked}
                isCFO={true}
            />

            <div className="flex justify-center mb-6">
                {hasProceeded ? (
                    <span className="text-xs font-mono text-green-400 bg-green-500/10 px-4 py-1.5 rounded-full border border-green-500/20 flex items-center gap-2">
                        <span className="material-symbols-outlined text-[14px]">check_circle</span>
                        Financials Validated • Proceeded to VC Simulator
                    </span>
                ) : (
                    <span className="text-xs font-mono text-green-400 bg-green-500/10 px-3 py-1 rounded-full border border-green-500/20">
                        Financial Model Generated
                    </span>
                )}
            </div>

            <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-green-500/50 transition-colors">
                <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                        <div className="size-8 rounded bg-green-500/20 flex items-center justify-center text-green-500">
                            <span className="material-symbols-outlined text-[20px]">request_quote</span>
                        </div>
                        <CardTitle className="text-lg">CFO Verdict</CardTitle>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="font-medium italic border-l-2 border-green-500 pl-4 space-y-3">
                        <p className="text-sm text-slate-300 leading-relaxed line-clamp-3">
                            {financialModel.cfo_summary}
                        </p>
                        <button 
                            onClick={() => setIsModalOpen(true)}
                            className="text-xs font-black text-green-400 hover:text-green-300 flex items-center gap-1 transition-colors uppercase tracking-widest"
                        >
                            Read Full Financial Analysis
                            <ChevronRight className="size-3" />
                        </button>
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-blue-500/50 transition-colors">
                    <CardHeader>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="size-8 rounded bg-blue-500/20 flex items-center justify-center text-blue-500">
                                <span className="material-symbols-outlined text-[20px]">account_balance_wallet</span>
                            </div>
                            <CardTitle className="text-lg">Cost Estimates</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="bg-background-dark p-4 rounded-lg border border-border-dark flex justify-between items-center">
                            <span className="text-sm text-slate-400 font-bold uppercase tracking-wider">Fixed Monthly Costs</span>
                            <span className="text-xl font-mono text-white">${financialModel.cost_estimates.fixed_costs_monthly}</span>
                        </div>
                        <div className="bg-background-dark p-4 rounded-lg border border-border-dark flex justify-between items-center">
                            <span className="text-sm text-slate-400 font-bold uppercase tracking-wider">Variable Cost / User</span>
                            <span className="text-xl font-mono text-white">${financialModel.cost_estimates.variable_costs_per_user}</span>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-purple-500/50 transition-colors">
                    <CardHeader>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="size-8 rounded bg-purple-500/20 flex items-center justify-center text-purple-500">
                                <span className="material-symbols-outlined text-[20px]">trending_up</span>
                            </div>
                            <CardTitle className="text-lg">Break-Even Metrics</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="bg-background-dark p-4 rounded-lg border border-border-dark flex justify-between items-center">
                            <span className="text-sm text-slate-400 font-bold uppercase tracking-wider">Target MRR</span>
                            <span className="text-xl font-mono text-white">${financialModel.break_even_metrics.target_mrr.toLocaleString()}</span>
                        </div>
                        <div className="bg-background-dark p-4 rounded-lg border border-border-dark flex justify-between items-center">
                            <span className="text-sm text-slate-400 font-bold uppercase tracking-wider">Customers Needed</span>
                            <span className="text-xl font-mono text-white">{financialModel.break_even_metrics.customers_needed.toLocaleString()}</span>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-amber-500/50 transition-colors">
                    <CardHeader>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="size-8 rounded bg-amber-500/20 flex items-center justify-center text-amber-500">
                                <span className="material-symbols-outlined text-[20px]">people</span>
                            </div>
                            <CardTitle className="text-lg">Unit Economics</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="bg-background-dark p-4 rounded-lg border border-border-dark flex justify-between items-center">
                            <span className="text-sm text-slate-400 font-bold uppercase tracking-wider">Est. CAC</span>
                            <span className="text-xl font-mono text-white">
                                {financialModel.unit_economics?.estimated_cac ? `$${financialModel.unit_economics.estimated_cac.toLocaleString()}` : "N/A"}
                            </span>
                        </div>
                        <div className="bg-background-dark p-4 rounded-lg border border-border-dark flex justify-between items-center">
                            <span className="text-sm text-slate-400 font-bold uppercase tracking-wider">Est. LTV</span>
                            <span className="text-xl font-mono text-white">
                                {financialModel.unit_economics?.estimated_ltv ? `$${financialModel.unit_economics.estimated_ltv.toLocaleString()}` : "N/A"}
                            </span>
                        </div>
                        <div className="flex justify-between items-center text-xs mt-2 px-1">
                            <span className="text-slate-500">LTV:CAC Ratio</span>
                            <span className={`font-bold ${financialModel.unit_economics?.estimated_cac && financialModel.unit_economics?.estimated_ltv ? (financialModel.unit_economics.estimated_ltv / financialModel.unit_economics.estimated_cac >= 3 ? 'text-green-400' : 'text-amber-400') : 'text-slate-500'}`}>
                                {financialModel.unit_economics?.estimated_cac && financialModel.unit_economics?.estimated_ltv
                                    ? `${(financialModel.unit_economics.estimated_ltv / financialModel.unit_economics.estimated_cac).toFixed(1)}x`
                                    : "N/A"}
                            </span>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-surface-dark border-border-dark text-white shadow-xl hover:border-rose-500/50 transition-colors">
                    <CardHeader>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="size-8 rounded bg-rose-500/20 flex items-center justify-center text-rose-500">
                                <span className="material-symbols-outlined text-[20px]">savings</span>
                            </div>
                            <CardTitle className="text-lg">Funding Requirements</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="bg-background-dark p-4 rounded-lg border border-border-dark flex justify-between items-center">
                            <span className="text-sm text-slate-400 font-bold uppercase tracking-wider">Seed Round</span>
                            <span className="text-xl font-mono text-white">
                                {financialModel.funding_requirements?.recommended_seed_round ? `$${financialModel.funding_requirements.recommended_seed_round.toLocaleString()}` : "N/A"}
                            </span>
                        </div>
                        <div className="bg-background-dark p-4 rounded-lg border border-border-dark flex justify-between items-center relative overflow-hidden group">
                            <div className="relative z-10 flex w-full justify-between items-center">
                                <span className="text-sm text-slate-400 font-bold uppercase tracking-wider">Runway</span>
                                <span className="text-xl font-mono text-white">
                                    {financialModel.funding_requirements?.runway_months ? `${financialModel.funding_requirements.runway_months} Months` : "N/A"}
                                </span>
                            </div>
                            <div className="absolute left-0 bottom-0 h-1 bg-rose-500/50 transition-all duration-1000" style={{ width: `${Math.min(((financialModel.funding_requirements?.runway_months || 0) / 24) * 100, 100)}%` }}></div>
                        </div>
                    </CardContent>
                </Card>

                {/* Burn Rate & Break-Even rationale cards */}
                {financialModel.burn_rate_analysis && (
                    <Card className="bg-surface-dark/50 border-amber-500/20 text-white shadow-xl md:col-span-2 border-dashed">
                        <CardHeader>
                            <div className="flex items-center gap-2 mb-1">
                                <AlertTriangle className="size-4 text-amber-500" />
                                <CardTitle className="text-sm uppercase tracking-widest font-black text-amber-500/80">Burn Rate & Break-Even Rationale</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-xs text-slate-400 leading-relaxed italic">
                                {financialModel.burn_rate_analysis.substring(0, 300)}...
                            </p>
                            <button 
                                onClick={() => setIsModalOpen(true)}
                                className="mt-3 text-[10px] font-black uppercase text-amber-500 tracking-[0.2em] hover:text-amber-400 flex items-center gap-2"
                            >
                                Open Full Simulation <ChevronRight className="size-3" />
                            </button>
                        </CardContent>
                    </Card>
                )}
            </div>

            <h3 className="text-white text-xl font-bold mt-10 mb-4 border-b border-border-dark pb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-indigo-500">monitoring</span>
                12-Month Projection
            </h3>

            <Card className="bg-surface-dark border-border-dark text-white shadow-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-background-dark/80 text-slate-400 uppercase text-xs">
                            <tr>
                                <th className="px-6 py-4 font-bold tracking-wider">Month</th>
                                <th className="px-6 py-4 font-bold tracking-wider text-right">Revenue</th>
                                <th className="px-6 py-4 font-bold tracking-wider text-right">Expenses</th>
                                <th className="px-6 py-4 font-bold tracking-wider text-right">Net Profit</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border-dark/50">
                            {(financialModel.twelve_month_projection || []).length > 0 ? (
                                financialModel.twelve_month_projection!.map((proj) => {
                                    const net = proj.projected_revenue - proj.projected_expenses;
                                    return (
                                        <tr key={proj.month} className="hover:bg-white/5 transition-colors">
                                            <td className="px-6 py-4 font-mono font-medium text-slate-300">Mo. {proj.month}</td>
                                            <td className="px-6 py-4 text-right font-mono text-green-400">${proj.projected_revenue.toLocaleString()}</td>
                                            <td className="px-6 py-4 text-right font-mono text-rose-400">${proj.projected_expenses.toLocaleString()}</td>
                                            <td className={`px-6 py-4 text-right font-mono font-bold ${net >= 0 ? 'text-green-500' : 'text-slate-400'}`}>
                                                {net >= 0 ? '+' : '-'}${Math.abs(net).toLocaleString()}
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={4} className="px-6 py-8 text-center text-slate-500 italic">
                                        Projection data not available. Regenerate the financial model to see projections.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <h3 className="text-white text-xl font-bold mt-10 mb-4 border-b border-border-dark pb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-green-500">monetization_on</span>
                Pricing Strategy
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {financialModel.pricing_tiers.map((tier, idx) => (
                    <Card key={idx} className="bg-surface-dark border-border-dark text-white shadow-xl hover:-translate-y-1 hover:shadow-green-500/20 transition-all duration-300 flex flex-col">
                        <CardHeader className="text-center border-b border-border-dark bg-background-dark/50">
                            <CardTitle className="text-lg font-bold text-slate-200">{tier.tier_name}</CardTitle>
                            <div className="mt-4">
                                <span className="text-3xl font-bold text-white">${tier.monthly_price}</span>
                                <span className="text-sm text-slate-400">/mo</span>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-6 flex-1">
                            <ul className="space-y-3">
                                {tier.key_features.map((feature, fIdx) => (
                                    <li key={fIdx} className="flex items-start gap-2 text-sm text-slate-300">
                                        <span className="material-symbols-outlined text-[16px] text-green-400 mt-0.5 shrink-0">check_circle</span>
                                        <span className="leading-tight">{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Regeneration & Lock Idea Section */}
            <div className="flex flex-col items-center justify-center pt-8 border-t border-border-dark mt-12 gap-6 relative">
                
                {/* 3-State Rendering: Locked → Proceeded → Default */}
                {isIdeaLocked ? (
                    /* STATE 1: Idea is locked — show pill + permanent badge */
                    <div className="w-full max-w-lg mx-auto space-y-4">
                        <div className="flex justify-center">
                            <span className="text-xs font-mono text-green-400 bg-green-500/10 px-4 py-1.5 rounded-full border border-green-500/20 flex items-center gap-2">
                                <span className="material-symbols-outlined text-[14px]">check_circle</span>
                                Financials Validated • Proceeded to VC Simulator
                            </span>
                        </div>
                        <div className="w-full flex items-center gap-3 px-8 py-4 bg-green-500/10 border border-green-500/30 text-green-500 font-bold rounded-xl justify-center shadow-none">
                            <ShieldCheck className="size-5" />
                            STRATEGIC CORE LOCKED — VERSION CONTROL ACTIVE
                        </div>
                    </div>
                ) : hasProceeded ? (
                    /* STATE 2: Proceeded to VC but not locked — show pill, no buttons */
                    <div className="w-full max-w-lg mx-auto">
                        <div className="flex justify-center">
                            <span className="text-xs font-mono text-green-400 bg-green-500/10 px-4 py-1.5 rounded-full border border-green-500/20 flex items-center gap-2">
                                <span className="material-symbols-outlined text-[14px]">check_circle</span>
                                Financials Validated • Proceeded to VC Simulator
                            </span>
                        </div>
                    </div>
                ) : (
                    /* STATE 3: Default — show action buttons */
                    <>
                        <div className="flex flex-row gap-4 w-full max-w-lg items-center justify-center">
                            <button
                                onClick={() => {
                                    const projections = financialModel.twelve_month_projection || [];
                                    const lastMonth = projections[projections.length - 1];
                                    const isProfitableByYearEnd = lastMonth ? (lastMonth.projected_revenue > lastMonth.projected_expenses) : true;
                                    const ltvCac = (financialModel.unit_economics?.estimated_ltv || 0) / (financialModel.unit_economics?.estimated_cac || 1);
                                    const isUnitEconomicViable = financialModel.unit_economics ? ltvCac >= 3 : true;
                                    if (!isProfitableByYearEnd || !isUnitEconomicViable) {
                                        setShowWarningModal(true);
                                    } else {
                                        if (onRunVC) onRunVC();
                                    }
                                }}
                                className="flex-1 w-full px-8 py-4 bg-[#2563eb] hover:bg-blue-700 text-white font-bold rounded-xl transition-all active:scale-[0.98] flex items-center gap-3 justify-center group border-none shadow-none"
                            >
                                <TrendingUp className="size-5" />
                                PROCEED TO VC SIMULATOR
                            </button>
                            <button
                                onClick={() => setShowPivotModal(true)}
                                className="flex-1 w-full px-8 py-4 bg-[#d97706] hover:bg-amber-700 text-white font-bold rounded-xl transition-all active:scale-[0.98] flex items-center gap-2 justify-center group border-none shadow-none"
                            >
                                <RefreshCw className="size-5 transition-transform group-hover:rotate-180 duration-500" />
                                STRATEGIC PIVOT
                            </button>
                        </div>
                        <button
                            onClick={() => onRunCFO()}
                            className="text-xs text-slate-500 hover:text-slate-300 transition-colors flex items-center gap-1 group"
                        >
                            <RefreshCw className="size-3 group-hover:rotate-180 transition-transform duration-500" />
                            Regenerate analysis only
                        </button>
                    </>
                )}
            </div>

            {/* CFO Feasibility Warning Modal — Only in DOM pre-lock */}
            {!isIdeaLocked && showWarningModal && (
                <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
                    <div 
                        className="absolute inset-0 bg-black/60 backdrop-blur-md animate-in fade-in duration-300"
                        onClick={() => setShowWarningModal(false)}
                    />
                    <div className="bg-[#0a0a0a] border border-[#1e1e1e] rounded-2xl shadow-2xl max-w-md w-full relative z-10 animate-in zoom-in-95 duration-200">
                        <div className="p-8">
                            <div className="flex justify-between items-start mb-6">
                                <div className="size-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                                    <AlertTriangle className="size-6" />
                                </div>
                                <button onClick={() => setShowWarningModal(false)} className="text-slate-500 hover:text-white transition-colors">
                                    <X className="size-5" />
                                </button>
                            </div>
                                <h3 className="text-xl font-bold text-white mb-2">CFO Warning</h3>
                                <p className="text-slate-300 text-sm leading-relaxed mb-8">
                                    Warning: Marginal unit economics or negative year-end cash flow detected. Consider a Strategic Pivot to refine the business model before proceeding to the VC Simulator.
                                </p>
                            <div className="flex gap-4">
                                <button 
                                    onClick={() => {
                                        setShowWarningModal(false);
                                        setShowPivotModal(true);
                                    }}
                                    className="flex-1 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold rounded-xl transition-colors"
                                >
                                    Pivot Now
                                </button>
                                <button 
                                    onClick={() => {
                                        setShowWarningModal(false);
                                        if (onRunVC) onRunVC();
                                    }}
                                    className="flex-1 px-4 py-3 bg-amber-600 hover:bg-amber-700 border border-amber-500 hover:border-white/20 text-white text-sm font-semibold rounded-xl transition-all shadow-md active:scale-[0.98]"
                                >
                                    I'll Take the Risk
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Strategic Pivot Confirmation Modal — Only in DOM pre-lock */}
            {!isIdeaLocked && showPivotModal && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                    <div 
                        className="absolute inset-0 bg-black/60 backdrop-blur-md animate-in fade-in duration-300"
                        onClick={() => setShowPivotModal(false)}
                    />
                    <div className="bg-[#0a0a0a] border border-amber-500/30 rounded-2xl shadow-3xl max-w-md w-full relative z-10 animate-in zoom-in-95 duration-200 p-8">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="size-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                                <RefreshCw className="size-6" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-white">Strategic Pivot</h3>
                                <p className="text-xs text-amber-500 font-mono uppercase tracking-widest">Warning: State Reset</p>
                            </div>
                        </div>
                        <p className="text-slate-300 text-sm leading-relaxed mb-8">
                            Are you sure you want to pivot? This will <span className="text-white font-bold">reset the core idea lock</span> and allow previous phases to be modified while keeping your research history.
                        </p>
                        <div className="flex gap-4">
                            <button 
                                onClick={() => setShowPivotModal(false)}
                                className="flex-1 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white text-sm font-bold rounded-xl transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={() => {
                                    setShowPivotModal(false);
                                    onStrategicPivot?.();
                                }}
                                className="flex-1 px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-amber-600/20 active:scale-[0.98]"
                            >
                                Confirm Pivot
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
