import Header from "@/components/dashboard/Header";
import AgentSidebar from "@/components/dashboard/AgentSidebar";
import WarRoom from "@/components/dashboard/WarRoom";
import DeliverablesSidebar from "@/components/dashboard/DeliverablesSidebar";

export default function WorkspacePage() {
    return (
        <div className="flex flex-col h-screen overflow-hidden dark">
            <Header />
            <div className="flex flex-1 overflow-hidden">
                <AgentSidebar />
                <WarRoom />
                <DeliverablesSidebar />
            </div>
        </div>
    );
}
