interface Workstream {
    name: string;
    icon: string;
    iconColor: string;
    status: string;
    statusColor: string;
    progress: number;
    detail: React.ReactNode;
}

const workstreams: Workstream[] = [
    {
        name: "Backend API",
        icon: "code",
        iconColor: "text-blue-400",
        status: "In Progress",
        statusColor: "text-blue-400 bg-blue-400/10",
        progress: 85,
        detail: (
            <div className="flex items-center gap-2 text-[10px] text-slate-500">
                <div className="size-4 rounded-full bg-blue-400/20 text-blue-400 flex items-center justify-center">
                    T
                </div>
                <span>Generating auth_middleware.ts...</span>
            </div>
        ),
    },
    {
        name: "Competitor Analysis",
        icon: "query_stats",
        iconColor: "text-pink-400",
        status: "Done",
        statusColor: "text-green-400 bg-green-400/10",
        progress: 100,
        detail: (
            <div className="flex items-center justify-between text-[10px]">
                <span className="text-slate-500">14 Competitors scanned</span>
                <a className="text-primary hover:underline" href="#">
                    View Report
                </a>
            </div>
        ),
    },
    {
        name: "Business Plan v1",
        icon: "description",
        iconColor: "text-amber-400",
        status: "Review",
        statusColor: "text-amber-400 bg-amber-400/10",
        progress: 45,
        detail: (
            <div className="flex items-center gap-2 text-[10px] text-slate-500">
                <span className="material-symbols-outlined text-[12px] text-red-400">
                    error
                </span>
                <span>Waiting for User Feedback</span>
            </div>
        ),
    },
];

interface GeneratedAsset {
    name: string;
    size: string;
    time: string;
    icon: string;
    iconBg: string;
    iconColor: string;
}

const assets: GeneratedAsset[] = [
    {
        name: "backend-repo-v0.4.zip",
        size: "24MB",
        time: "Just now",
        icon: "folder_zip",
        iconBg: "bg-blue-500/20",
        iconColor: "text-blue-400",
    },
    {
        name: "GTM_Strategy_Q3.pdf",
        size: "2.1MB",
        time: "10m ago",
        icon: "picture_as_pdf",
        iconBg: "bg-pink-500/20",
        iconColor: "text-pink-400",
    },
];

interface MilestoneDay {
    label: string;
    day: number;
    isActive: boolean;
    isPast: boolean;
}

const days: MilestoneDay[] = [
    { label: "MON", day: 12, isActive: false, isPast: true },
    { label: "TUE", day: 13, isActive: true, isPast: false },
    { label: "WED", day: 14, isActive: false, isPast: false },
    { label: "THU", day: 15, isActive: false, isPast: false },
];

function ProgressBar({
    progress,
    colorClass,
}: {
    progress: number;
    colorClass: string;
}) {
    return (
        <div className="w-full bg-surface-dark h-1.5 rounded-full overflow-hidden mb-2">
            <div
                className={`${colorClass} h-full rounded-full`}
                style={{ width: `${progress}%` }}
            />
        </div>
    );
}

export default function DeliverablesSidebar() {
    return (
        <aside className="w-80 bg-surface-dark border-l border-border-dark flex flex-col shrink-0">
            {/* Header */}
            <div className="p-5 border-b border-border-dark flex justify-between items-center">
                <h2 className="text-white text-sm font-bold uppercase tracking-wider">
                    Deliverables
                </h2>
                <button className="text-slate-400 hover:text-white">
                    <span className="material-symbols-outlined text-[20px]">
                        more_vert
                    </span>
                </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
                {/* Overall Progress */}
                <div className="space-y-2">
                    <div className="flex justify-between items-end">
                        <span className="text-slate-400 text-xs font-medium">
                            Sprint Completion
                        </span>
                        <span className="text-white text-sm font-bold">68%</span>
                    </div>
                    <div className="h-2 w-full bg-background-dark rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-accent-cyan via-primary to-accent-purple w-[68%] rounded-full shadow-[0_0_10px_rgba(139,92,246,0.3)]"
                        />
                    </div>
                    <p className="text-[10px] text-slate-500 text-right">
                        Target: Friday, 5:00 PM
                    </p>
                </div>

                {/* Active Workstreams */}
                <div className="space-y-4">
                    <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-3">
                        Active Workstreams
                    </h3>

                    {workstreams.map((ws) => {
                        const barColor =
                            ws.progress === 100
                                ? "bg-green-500"
                                : ws.status === "Review"
                                    ? "bg-amber-500"
                                    : "bg-blue-500";

                        return (
                            <div
                                key={ws.name}
                                className="bg-background-dark rounded-lg p-3 border border-border-dark group hover:border-primary/30 transition-all"
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`material-symbols-outlined ${ws.iconColor} text-[18px]`}
                                        >
                                            {ws.icon}
                                        </span>
                                        <span className="text-slate-200 text-sm font-medium">
                                            {ws.name}
                                        </span>
                                    </div>
                                    <span
                                        className={`text-xs ${ws.statusColor} px-1.5 py-0.5 rounded`}
                                    >
                                        {ws.status}
                                    </span>
                                </div>
                                <ProgressBar progress={ws.progress} colorClass={barColor} />
                                {ws.detail}
                            </div>
                        );
                    })}
                </div>

                {/* Generated Assets */}
                <div className="pt-2">
                    <h3 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-3">
                        Generated Assets
                    </h3>
                    <div className="flex flex-col gap-2">
                        {assets.map((asset) => (
                            <div
                                key={asset.name}
                                className="flex items-center gap-3 p-2 hover:bg-white/5 rounded-lg cursor-pointer transition-colors"
                            >
                                <div
                                    className={`size-8 rounded ${asset.iconBg} ${asset.iconColor} flex items-center justify-center shrink-0`}
                                >
                                    <span className="material-symbols-outlined text-[18px]">
                                        {asset.icon}
                                    </span>
                                </div>
                                <div className="overflow-hidden">
                                    <p className="text-slate-200 text-xs font-medium truncate">
                                        {asset.name}
                                    </p>
                                    <p className="text-slate-500 text-[10px]">
                                        {asset.size} • {asset.time}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Mini Calendar / Timeline */}
            <div className="p-4 border-t border-border-dark bg-background-dark/30">
                <div className="flex justify-between items-center mb-3">
                    <h3 className="text-slate-400 text-xs font-bold">
                        Upcoming Milestones
                    </h3>
                    <span className="text-primary text-xs cursor-pointer">View All</span>
                </div>
                <div className="flex gap-2 text-center text-xs">
                    {days.map((day) => (
                        <div
                            key={day.label}
                            className={`flex-1 p-2 rounded border ${day.isActive
                                    ? "bg-primary text-white border-primary shadow-lg scale-110"
                                    : day.isPast
                                        ? "bg-surface-dark border-border-dark opacity-50"
                                        : "bg-surface-dark border-border-dark"
                                }`}
                        >
                            <div
                                className={`text-[10px] mb-1 ${day.isActive ? "text-white/80" : "text-slate-500"}`}
                            >
                                {day.label}
                            </div>
                            <div
                                className={`font-bold ${day.isActive ? "" : "text-slate-400"}`}
                            >
                                {day.day}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </aside>
    );
}
