import Sidebar from "../components/Sidebar";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen bg-surface">
            <Sidebar />
            <main className="flex-1 h-screen overflow-hidden bg-surface relative">
                {children}
            </main>
        </div>
    );
}
