import Header from "@/components/Header";
import AgentSidebar from "@/components/AgentSidebar";
import WarRoom from "@/components/WarRoom";
import DeliverablesSidebar from "@/components/DeliverablesSidebar";

export default function Home() {
    return (
        <>
            <Header />
            <div className="flex flex-1 overflow-hidden">
                <AgentSidebar />
                <WarRoom />
                <DeliverablesSidebar />
            </div>
        </>
    );
}
