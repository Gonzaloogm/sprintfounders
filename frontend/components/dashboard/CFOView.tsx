import React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ExpandableText } from "@/components/ui/ExpandableText";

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
    cfo_summary: string;
}

interface CFOViewProps {
    financialModel?: FinancialModel;
    isCFOing: boolean;
    onRunCFO: () => void;
    onStop: () => void;
}

export default function CFOView({ financialModel, isCFOing, onRunCFO, onStop }: CFOViewProps) {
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
                            className="px-6 py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl shadow-lg shadow-green-500/20 transition-all active:scale-[0.98] flex items-center gap-2"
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

    return (
        <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
            <div className="flex justify-center mb-6">
                <span className="text-xs font-mono text-green-400 bg-green-500/10 px-3 py-1 rounded-full border border-green-500/20">
                    Financial Model Generated
                </span>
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
                    <ExpandableText text={financialModel.cfo_summary} clamp={3} className="font-medium italic border-l-2 border-green-500 pl-4" />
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

            {/* Regeneration Button for Legacy/Updated Models */}
            <div className="flex flex-col items-center justify-center pt-8 border-t border-border-dark mt-12">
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
                        className="px-6 py-3 bg-surface-dark border border-green-500/30 hover:bg-green-500/10 text-green-400 font-bold rounded-xl transition-all active:scale-[0.98] disabled:opacity-50 flex items-center gap-2"
                    >
                        <span className="material-symbols-outlined text-[18px]">refresh</span>
                        Regenerate Financial Analysis
                    </button>
                )}
                <p className="text-xs text-slate-500 mt-2">
                    Click to refresh this financial model and populate any missing metrics.
                </p>
            </div>
        </div>
    );
}
