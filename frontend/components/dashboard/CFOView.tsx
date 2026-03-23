import React, { useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import SmartAnalysisModal from "@/components/ui/SmartAnalysisModal";
import { cn } from "@/lib/utils";
import { ChevronRight, Lock, RefreshCw, AlertTriangle, X, ShieldCheck, BarChart3, TrendingUp, CheckCircle, RotateCw, Receipt, Wallet, ArrowUpRight, Users, PiggyBank, CheckCircle2, Zap, Crown, Gem, DollarSign } from "lucide-react";
import EmptyAgentState from "./EmptyAgentState";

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
    workspaceId: string;
}

const defaultFinancialModel: FinancialModel = {
    cfo_summary: "",
    pricing_tiers: [],
    cost_estimates: { fixed_costs_monthly: 0, variable_costs_per_user: 0 },
    break_even_metrics: { target_mrr: 0, customers_needed: 0 },
    unit_economics: { estimated_cac: 0, estimated_ltv: 0 },
    funding_requirements: { recommended_seed_round: 0, runway_months: 0 },
    twelve_month_projection: [],
    five_year_projection: []
};

export default function CFOView({ 
    financialModel, 
    isCFOing, 
    isIdeaLocked,
    onRunCFO, 
    onStop,
    onRunVC,
    onStrategicPivot,
    hasProceeded,
    workspaceId
}: CFOViewProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showWarningModal, setShowWarningModal] = useState(false);
    const [showPivotModal, setShowPivotModal] = useState(false);
    const [isSimulating, setIsSimulating] = useState(false);

    const handleRecalculate = async () => {
        setIsSimulating(true);
        try {
            // 1. Clear current model
            const patchRes = await fetch(`http://localhost:8000/api/v1/workspaces/${workspaceId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ financial_model: null })
            });
            
            if (patchRes.ok) {
                // 2. Re-trigger simulation
                await onRunCFO();
            } else {
                console.error("Failed to clear financial model");
            }
        } catch (error) {
            console.error("Error during recalculation:", error);
        } finally {
            setIsSimulating(false);
        }
    };

    const data = financialModel || defaultFinancialModel;
    const isDataMissing = !financialModel;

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
        const projections = data.twelve_month_projection || [];
        const lastMonth = projections[projections.length - 1];
        const isProfitableByYearEnd = lastMonth ? (lastMonth.projected_revenue > lastMonth.projected_expenses) : true;
        
        const ltvCac = (data.unit_economics?.estimated_ltv || 0) / (data.unit_economics?.estimated_cac || 1);
        const isUnitEconomicViable = data.unit_economics ? ltvCac >= 3 : true;

        if (!isProfitableByYearEnd || !isUnitEconomicViable) {
            setShowWarningModal(true);
        } else {
            if (onRunVC) onRunVC();
        }
    };

    if (isDataMissing) {
        if (isCFOing) {
            return (
                <div className="w-full space-y-6 animate-in fade-in duration-700">
                    {/* Professional Neural Skeleton Loader */}
                    <div className="flex justify-center mb-6">
                        <div className="px-5 py-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 flex items-center gap-3">
                            <div className="size-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]" />
                            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] font-data">Neural Fiscal Stream: Active</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[1, 2, 3, 4].map((i) => (
                            <Card key={i} className="bg-white/[0.02] border-white/5 h-32 relative overflow-hidden group">
                                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-emerald-500/[0.03] to-transparent -translate-x-full animate-progress-indefinite" />
                                <CardContent className="h-full flex flex-col justify-between p-6">
                                    <div className="h-2 w-20 bg-white/5 rounded-full" />
                                    <div className="h-6 w-32 bg-white/10 rounded-lg" />
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    <Card className="bg-white/[0.02] border-white/5 h-64 relative overflow-hidden">
                         <div className="absolute inset-x-0 top-0 h-1 bg-emerald-500/20 overflow-hidden">
                            <div className="h-full bg-emerald-500 animate-progress-indefinite shadow-[0_0_15px_#10b981]" />
                        </div>
                        <div className="flex flex-col items-center justify-center h-full space-y-6">
                            <div className="flex items-center gap-4">
                                <RotateCw className="size-6 text-emerald-500 animate-spin" />
                                <span className="text-sm font-display font-black text-white uppercase tracking-widest italic">Simulating Market Dynamics</span>
                            </div>
                            <div className="flex flex-col items-center gap-2">
                                <span className="text-[9px] font-black text-emerald-400/50 uppercase tracking-[0.3em] font-data animate-pulse">Synchronizing Fiscal Directives</span>
                                <span className="text-[8px] font-medium text-white/20 uppercase tracking-widest font-sans">Synthesizing {workspaceId.substring(0, 8)}...</span>
                            </div>
                        </div>
                    </Card>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                         {[1, 2, 3].map((i) => (
                            <div key={i} className="h-48 rounded-2xl bg-white/[0.01] border border-white/5 border-dashed flex flex-col items-center justify-center">
                                <div className="size-10 rounded-xl bg-white/5 animate-pulse" />
                            </div>
                        ))}
                    </div>
                </div>
            );
        }

        return (
            <div className="w-full animate-in fade-in duration-700">
                <EmptyAgentState 
                    icon={DollarSign}
                    title="Virtual CFO Ready"
                    description="Execute the financial engine to generate unit economics, 12-month revenue projections, and tiered pricing strategies."
                    actionLabel="Run Financial Engine"
                    onAction={onRunCFO}
                    isBusy={false}
                    colorClassName="text-emerald-400"
                />
            </div>
        );
    }

    return (
        <div className="w-full space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
            <SmartAnalysisModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="SaaS Financial Audit"
                content={getCFOFormattedContent()}
                icon={<BarChart3 className="size-6" />}
                technicalData={data}
                subtitle="Chief Financial Officer Perspective"
                showActions={!isIdeaLocked}
                primaryActionLabel="PROCEED TO VC SIMULATOR"
                primaryActionIcon={<TrendingUp className="size-4" />}
                onLockIdea={handleLockAttempt}
                onStrategicPivot={() => { setIsModalOpen(false); setShowPivotModal(true); }}
                isIdeaLocked={isIdeaLocked}
                isCFO={true}
            />

            {/* Removed the Pending Placeholder to show dashboard immediately */}

            <div className="flex justify-center mb-6">
                {hasProceeded ? (
                    <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-5 py-2 rounded-full border border-emerald-500/20 flex items-center gap-2.5 uppercase tracking-[0.2em] font-data font-sans">
                        <CheckCircle className="size-3.5" />
                        Financials Validated • VC Pipeline Open
                    </span>
                ) : (
                    <span className="text-[10px] font-black text-amber-400 bg-amber-500/10 px-5 py-2 rounded-full border border-amber-500/20 uppercase tracking-[0.2em] font-data font-sans">
                        {isDataMissing ? "Structural Standby" : "Model Finalized"}
                    </span>
                )}
            </div>

            <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl hover:border-emerald-500/30 transition-all duration-500 group">
                <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                        <div className="size-8 rounded bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20">
                            <Receipt className="size-5" />
                        </div>
                        <CardTitle className="text-lg font-display uppercase tracking-tight">CFO Verdict</CardTitle>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="font-medium italic border-l-2 border-emerald-500 pl-4 space-y-4">
                        <p className="text-sm text-white/70 leading-relaxed line-clamp-3 font-sans">
                            {data.cfo_summary}
                        </p>
                        {!isDataMissing && (
                            <button 
                                onClick={() => setIsModalOpen(true)}
                                className="text-[10px] font-black text-emerald-400 hover:text-emerald-300 flex items-center gap-2 transition-colors uppercase tracking-[0.2em] font-data font-sans"
                            >
                                Read Full Financial Audit
                                <ChevronRight className="size-3" />
                            </button>
                        )}
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl hover:border-blue-500/30 transition-all duration-500 group">
                    <CardHeader>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="size-8 rounded bg-blue-500/10 flex items-center justify-center text-blue-500 border border-blue-500/20">
                                <Wallet className="size-5" />
                            </div>
                            <CardTitle className="text-lg font-display uppercase tracking-tight">Cost Estimates</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="bg-[#030303]/40 p-5 rounded-xl border border-white/5 flex justify-between items-center group/item hover:border-blue-500/20 transition-all font-sans">
                            <span className="text-[10px] text-white/30 font-black uppercase tracking-widest font-data">Fixed Monthly Costs</span>
                            <span className="text-xl font-bold text-white font-data tracking-tight">${data.cost_estimates.fixed_costs_monthly.toLocaleString()}</span>
                        </div>
                        <div className="bg-[#030303]/40 p-5 rounded-xl border border-white/5 flex justify-between items-center group/item hover:border-blue-500/20 transition-all font-sans">
                            <span className="text-[10px] text-white/30 font-black uppercase tracking-widest font-data">Variable Cost / User</span>
                            <span className="text-xl font-bold text-white font-data tracking-tight">${data.cost_estimates.variable_costs_per_user.toLocaleString()}</span>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl hover:border-[#7928ca]/30 transition-all duration-500 group">
                    <CardHeader>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="size-8 rounded bg-[#7928ca]/10 flex items-center justify-center text-[#7928ca] border border-[#7928ca]/20">
                                <ArrowUpRight className="size-5" />
                            </div>
                            <CardTitle className="text-lg font-display uppercase tracking-tight">Break-Even Metrics</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4 font-sans">
                        <div className="bg-[#030303]/40 p-5 rounded-xl border border-white/5 flex justify-between items-center group/item hover:border-[#7928ca]/20 transition-all">
                            <span className="text-[10px] text-white/30 font-black uppercase tracking-widest font-data">Target MRR</span>
                            <span className="text-xl font-bold text-white font-data tracking-tight">${data.break_even_metrics.target_mrr.toLocaleString()}</span>
                        </div>
                        <div className="bg-[#030303]/40 p-5 rounded-xl border border-white/5 flex justify-between items-center group/item hover:border-[#7928ca]/20 transition-all">
                            <span className="text-[10px] text-white/30 font-black uppercase tracking-widest font-data">Customers Needed</span>
                            <span className="text-xl font-bold text-white font-data tracking-tight">{data.break_even_metrics.customers_needed.toLocaleString()}</span>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl hover:border-amber-500/30 transition-all duration-500 group">
                    <CardHeader>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="size-8 rounded bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20">
                                <Users className="size-5" />
                            </div>
                            <CardTitle className="text-lg font-display uppercase tracking-tight">Unit Economics</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4 font-sans">
                        <div className="bg-[#030303]/40 p-5 rounded-xl border border-white/5 flex justify-between items-center group/item hover:border-amber-500/20 transition-all">
                            <span className="text-[10px] text-white/30 font-black uppercase tracking-widest font-data">Est. CAC</span>
                            <span className="text-xl font-bold text-white font-data tracking-tight">
                                {data.unit_economics?.estimated_cac ? `$${data.unit_economics.estimated_cac.toLocaleString()}` : "N/A"}
                            </span>
                        </div>
                        <div className="bg-[#030303]/40 p-5 rounded-xl border border-white/5 flex justify-between items-center group/item hover:border-amber-500/20 transition-all">
                            <span className="text-[10px] text-white/30 font-black uppercase tracking-widest font-data">Est. LTV</span>
                            <span className="text-xl font-bold text-white font-data tracking-tight">
                                {data.unit_economics?.estimated_ltv ? `$${data.unit_economics.estimated_ltv.toLocaleString()}` : "N/A"}
                            </span>
                        </div>
                        <div className="flex justify-between items-center text-[10px] mt-2 px-1 font-data uppercase tracking-widest">
                            <span className="text-white/20">LTV:CAC Ratio</span>
                            <span className={cn("font-black", data.unit_economics?.estimated_cac && data.unit_economics?.estimated_ltv ? (data.unit_economics.estimated_ltv / data.unit_economics.estimated_cac >= 3 ? 'text-emerald-400' : 'text-amber-400') : 'text-white/20')}>
                                {data.unit_economics?.estimated_cac && data.unit_economics?.estimated_ltv
                                    ? `${(data.unit_economics.estimated_ltv / data.unit_economics.estimated_cac).toFixed(1)}x`
                                    : "N/A"}
                            </span>
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl hover:border-rose-500/30 transition-all duration-500 group">
                    <CardHeader>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="size-8 rounded bg-rose-500/10 flex items-center justify-center text-rose-500 border border-rose-500/20">
                                <PiggyBank className="size-5" />
                            </div>
                            <CardTitle className="text-lg font-display uppercase tracking-tight">Funding Requirements</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4 font-sans">
                        <div className="bg-[#030303]/40 p-5 rounded-xl border border-white/5 flex justify-between items-center group/item hover:border-rose-500/20 transition-all">
                            <span className="text-[10px] text-white/30 font-black uppercase tracking-widest font-data">Seed Round</span>
                            <span className="text-xl font-bold text-white font-data tracking-tight">
                                {data.funding_requirements?.recommended_seed_round ? `$${data.funding_requirements.recommended_seed_round.toLocaleString()}` : "N/A"}
                            </span>
                        </div>
                        <div className="bg-[#030303]/40 p-5 rounded-xl border border-white/5 flex justify-between items-center relative overflow-hidden group/item hover:border-rose-500/20 transition-all">
                            <div className="relative z-10 flex w-full justify-between items-center">
                                <span className="text-[10px] text-white/30 font-black uppercase tracking-widest font-data">Runway</span>
                                <span className="text-xl font-bold text-white font-data tracking-tight">
                                    {data.funding_requirements?.runway_months ? `${data.funding_requirements.runway_months} Months` : "N/A"}
                                </span>
                            </div>
                            <div className="absolute left-0 bottom-0 h-0.5 bg-rose-500/20 transition-all duration-1000 shadow-[0_0_10px_rgba(244,63,94,0.3)]" style={{ width: `${Math.min(((data.funding_requirements?.runway_months || 0) / 24) * 100, 100)}%` }}></div>
                        </div>
                    </CardContent>
                </Card>

                {/* Burn Rate & Break-Even rationale cards */}
                {data.burn_rate_analysis && !isDataMissing && (
                    <Card className="bg-white/[0.02] border-amber-500/20 text-white shadow-xl md:col-span-2 border-dashed">
                        <CardHeader>
                            <div className="flex items-center gap-2 mb-1">
                                <AlertTriangle className="size-4 text-amber-500 font-sans" />
                                <CardTitle className="text-sm uppercase tracking-widest font-black text-amber-500/80">Burn Rate & Break-Even Rationale</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-xs text-slate-400 leading-relaxed italic font-sans">
                                {data.burn_rate_analysis.substring(0, 300)}...
                            </p>
                            <button 
                                onClick={() => setIsModalOpen(true)}
                                className="mt-3 text-[10px] font-black uppercase text-amber-500 tracking-[0.2em] hover:text-amber-400 flex items-center gap-2 font-sans"
                            >
                                Open Full Simulation <ChevronRight className="size-3" />
                            </button>
                        </CardContent>
                    </Card>
                )}
            </div>

            <h3 className="text-white text-lg font-display uppercase tracking-tight mt-12 mb-6 flex items-center gap-3">
                <div className="size-1 bg-[#0070f3] h-6 rounded-full shadow-[0_0_10px_#0070f3]" />
                12-Month Projection
            </h3>

            <Card className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl overflow-hidden border-white/5 bg-white/[0.01]">
                <div className="overflow-x-auto">
                    <table className="w-full text-[11px] text-left">
                        <thead className="bg-white/[0.02] text-white/30 uppercase font-data tracking-widest border-b border-white/5">
                            <tr className="font-sans">
                                <th className="px-8 py-5 font-black">Period</th>
                                <th className="px-8 py-5 font-black text-right">Revenue</th>
                                <th className="px-8 py-5 font-black text-right">Burn Rate</th>
                                <th className="px-8 py-5 font-black text-right">Net Liquidity</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.03] font-sans">
                            {(data.twelve_month_projection || []).length > 0 ? (
                                data.twelve_month_projection!.map((proj) => {
                                    const net = proj.projected_revenue - proj.projected_expenses;
                                    return (
                                        <tr key={proj.month} className="hover:bg-white/[0.03] transition-colors group">
                                            <td className="px-8 py-5 font-data font-black text-white/50 uppercase tracking-widest group-hover:text-white transition-colors">Mo. {proj.month.toString().padStart(2, '0')}</td>
                                            <td className="px-8 py-5 text-right font-data font-black text-emerald-400 group-hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.3)] transition-all">${proj.projected_revenue.toLocaleString()}</td>
                                            <td className="px-8 py-5 text-right font-data font-black text-rose-400/70 group-hover:text-rose-400 transition-colors">${proj.projected_expenses.toLocaleString()}</td>
                                            <td className={cn(
                                                "px-8 py-5 text-right font-data font-black tracking-tight text-sm",
                                                net >= 0 ? "text-emerald-500" : "text-white/20"
                                            )}>
                                                {net >= 0 ? '+' : '-'}${Math.abs(net).toLocaleString()}
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={4} className="px-8 py-10 text-center text-white/20 uppercase tracking-[0.2em] font-data font-black italic">
                                        Data Stream Interrupted: Model Missing
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <h3 className="text-white text-lg font-display uppercase tracking-tight mt-12 mb-6 flex items-center gap-3">
                <div className="size-1 bg-emerald-500 h-6 rounded-full shadow-[0_0_10px_#10b981]" />
                Pricing Strategy
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-sans">
                {data.pricing_tiers.length > 0 ? (
                    data.pricing_tiers.map((tier, idx) => {
                        const tierIcons = [<Zap key="z" className="size-4" />, <Crown key="c" className="size-4" />, <Gem key="g" className="size-4" />];
                        const icon = tierIcons[idx % tierIcons.length];
                        return (
                            <Card key={idx} className="bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl hover:-translate-y-1 hover:border-emerald-500/30 transition-all duration-500 flex flex-col group">
                                <CardHeader className="text-center border-b border-white/5 bg-white/[0.01] py-8">
                                    <div className="flex justify-center mb-3">
                                        <div className="size-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20">
                                            {icon}
                                        </div>
                                    </div>
                                    <CardTitle className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] font-data mb-4">{tier.tier_name}</CardTitle>
                                    <div className="flex items-baseline justify-center gap-1">
                                        <span className="text-4xl font-black text-white font-display tracking-tight">${tier.monthly_price}</span>
                                        <span className="text-[10px] font-bold text-white/30 uppercase tracking-widest font-data">/mo</span>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-8 flex-1">
                                    <ul className="space-y-4">
                                        {tier.key_features.map((feature, fIdx) => (
                                            <li key={fIdx} className="flex items-start gap-3 text-[11px] text-white/50 group/item">
                                                <CheckCircle2 className="size-4 text-emerald-500 mt-0.5 shrink-0 group-hover/item:scale-125 transition-transform" />
                                                <span className="leading-tight font-sans group-hover/item:text-white/80 transition-colors">{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        );
                    })
                ) : (
                    <div className="md:col-span-3 py-10 text-center text-white/10 uppercase tracking-widest text-[10px] font-black border border-dashed border-white/5 rounded-2xl h-64 flex flex-col items-center justify-center gap-4">
                        <div className="size-10 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-center">
                            <RotateCw className="size-5 text-white/20 animate-pulse" />
                        </div>
                        Awaiting Tier Generation
                    </div>
                )}
            </div>

            {/* Regeneration & Lock Idea Section */}
            <div className="flex flex-col items-center justify-center pt-12 border-t border-white/5 mt-16 gap-8 relative font-sans">
                
                {/* 3-State Rendering: Locked → Proceeded → Default */}
                {isIdeaLocked ? (
                    /* STATE 1: Idea is locked — show pill + permanent badge. No action buttons. */
                    <div className="w-full max-w-lg mx-auto space-y-6">
                        <div className="flex justify-center">
                            <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-6 py-2.5 rounded-full border border-emerald-500/20 flex items-center gap-3 uppercase tracking-[0.2em] font-data">
                                <CheckCircle className="size-4" />
                                Investment Thesis Validated • Idea Locked
                            </span>
                        </div>
                        <div className="w-full flex items-center gap-4 px-10 py-5 bg-emerald-500/5 border border-emerald-500/20 text-emerald-500 font-black rounded-2xl justify-center text-[11px] uppercase tracking-[0.3em] font-data shadow-[0_0_30px_rgba(16,185,129,0.05)]">
                            <ShieldCheck className="size-5" />
                            Security Protocol: Locked
                        </div>
                    </div>
                ) : hasProceeded && !isDataMissing ? (
                    /* STATE 2: Proceeded to VC but not locked — show pill, no buttons */
                    <div className="w-full max-w-lg mx-auto">
                        <div className="flex justify-center">
                            <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-6 py-2.5 rounded-full border border-emerald-500/20 flex items-center gap-3 uppercase tracking-[0.2em] font-data">
                                <CheckCircle className="size-4" />
                                Financials Validated • VC Simulator Active
                            </span>
                        </div>
                    </div>
                ) : !isDataMissing ? (
                    /* STATE 3: Default — show action buttons */
                    <>
                        <div className="flex flex-col items-center justify-center p-8 bg-white/[0.02] backdrop-blur-xl border border-white/[0.05] rounded-2xl shadow-2xl border-emerald-500/20 w-full max-w-lg animate-in fade-in zoom-in-95 duration-700 bg-emerald-500/[0.02]">
                             <div className="size-12 rounded-full bg-emerald-500 flex items-center justify-center mb-4 shadow-[0_0_25px_rgba(16,185,129,0.4)] border border-white/20">
                                <CheckCircle className="size-6 text-white" />
                             </div>
                             <p className="text-white font-black tracking-tight text-center font-display uppercase text-sm">Financials Validated • Analysis Finalized</p>
                            <p className="text-[9px] text-white/30 uppercase tracking-[0.3em] mt-2 font-data">Authorize VC Simulation via Sidebar</p>
                        </div>
                        <button
                            onClick={handleRecalculate}
                            disabled={isSimulating || isCFOing}
                            className={cn(
                                "text-[10px] text-white/20 hover:text-white/60 transition-all flex items-center gap-2 group uppercase tracking-[0.2em] font-data",
                                (isSimulating || isCFOing) && "opacity-50 cursor-not-allowed"
                            )}
                        >
                            <RefreshCw className={cn("size-3 transition-transform duration-700", (isSimulating || isCFOing) ? "animate-spin" : "group-hover:rotate-180")} />
                            {isSimulating ? "Simulating..." : "Recalculate Projections"}
                        </button>
                    </>
                ) : null}
            </div>

            {/* CFO Feasibility Warning Modal — Only in DOM pre-lock */}
            {!isIdeaLocked && showWarningModal && (
                <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 font-sans">
                    <div 
                        className="absolute inset-0 bg-black/80 backdrop-blur-xl animate-in fade-in duration-500"
                        onClick={() => setShowWarningModal(false)}
                    />
                    <div className="bg-[#030303] border border-white/5 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,1)] max-w-md w-full relative z-10 animate-in zoom-in-95 duration-300 p-1">
                        <div className="bg-gradient-to-b from-white/[0.05] to-transparent rounded-[22px] p-8">
                            <div className="flex justify-between items-start mb-8">
                                <div className="size-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.1)]">
                                    <AlertTriangle className="size-7" />
                                </div>
                                <button onClick={() => setShowWarningModal(false)} className="text-white/20 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-full">
                                    <X className="size-5" />
                                </button>
                            </div>
                            <h3 className="text-2xl font-display font-black text-white mb-3 uppercase tracking-tight">Financial Warning</h3>
                            <p className="text-white/50 text-xs leading-relaxed mb-10 font-sans uppercase tracking-widest leading-loose">
                                Warning: Marginal unit economics or negative year-end cash flow detected. Consider a Strategic Pivot to refine the business model before proceeding to the VC Simulator.
                            </p>
                            <div className="flex flex-col gap-3">
                                <button 
                                    onClick={() => {
                                        setShowWarningModal(false);
                                        setShowPivotModal(true);
                                    }}
                                    className="w-full h-12 bg-white/5 border border-white/10 hover:bg-white/10 text-white text-[10px] font-black rounded-xl transition-all uppercase tracking-[0.2em] font-data"
                                >
                                    Initiate Pivot
                                </button>
                                <button 
                                    onClick={() => {
                                        setShowWarningModal(false);
                                        if (onRunVC) onRunVC();
                                    }}
                                    className="w-full h-14 bg-amber-600 hover:bg-amber-500 border border-amber-400/50 text-white text-[10px] font-black rounded-xl transition-all shadow-[0_0_20px_rgba(217,119,6,0.2)] active:scale-[0.98] uppercase tracking-[0.2em] font-data"
                                >
                                    Proceed Despite Risk
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Strategic Pivot Confirmation Modal — Only in DOM pre-lock */}
            {!isIdeaLocked && showPivotModal && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 font-sans">
                    <div 
                        className="absolute inset-0 bg-black/80 backdrop-blur-xl animate-in fade-in duration-500"
                        onClick={() => setShowPivotModal(false)}
                    />
                    <div className="bg-[#030303] border border-amber-500/20 rounded-3xl shadow-[0_0_50px_rgba(168,85,247,0.1)] max-w-md w-full relative z-10 animate-in zoom-in-95 duration-300 p-1">
                        <div className="bg-gradient-to-b from-amber-500/[0.05] to-transparent rounded-[22px] p-8 text-center">
                            <div className="flex justify-center mb-8">
                                <div className="size-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shadow-[0_0_25px_rgba(245,158,11,0.2)]">
                                    <RefreshCw className="size-8 animate-spin-slow" />
                                </div>
                            </div>
                            <h3 className="text-2xl font-display font-black text-white mb-2 uppercase tracking-tight">Strategic Pivot</h3>
                            <p className="text-[10px] text-amber-500 font-data font-black uppercase tracking-[0.3em] mb-6">Security Override: State Reset</p>
                            
                            <p className="text-white/50 text-xs leading-relaxed mb-10 font-sans px-4">
                                This protocol will <span className="text-white font-bold">reset the core idea lock</span>. Previous phases will be re-opened for modification while preserving research integrity.
                            </p>
                            
                            <div className="flex gap-4">
                                <button 
                                    onClick={() => setShowPivotModal(false)}
                                    className="flex-1 h-12 bg-white/5 border border-white/10 hover:bg-white/10 text-white text-[10px] font-black rounded-xl transition-all uppercase tracking-[0.2em] font-data"
                                >
                                    Abort
                                </button>
                                <button 
                                    onClick={() => {
                                        setShowPivotModal(false);
                                        onStrategicPivot?.();
                                    }}
                                    className="flex-1 h-12 bg-amber-600 hover:bg-amber-500 border border-amber-400/50 text-white text-[10px] font-black rounded-xl transition-all shadow-[0_0_20px_rgba(217,119,6,0.3)] active:scale-[0.98] uppercase tracking-[0.2em] font-data"
                                >
                                    Confirm
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
