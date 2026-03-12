"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Database, Table, LogOut, Loader2, FolderOpen } from "lucide-react";
import Link from "next/link";

interface TableMeta {
    name: string;
    description: string;
}

export default function Sidebar() {
    const router = useRouter();
    const pathname = usePathname();
    const [tables, setTables] = useState<TableMeta[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [projectName, setProjectName] = useState("");

    useEffect(() => {
        const url = sessionStorage.getItem("supabaseUrl");

        if (!url) {
            if (pathname !== "/dashboard/projects") {
                router.push("/dashboard/projects");
            }
            setLoading(false);
            return;
        }

        setProjectName(sessionStorage.getItem("projectName") || "");
        setLoading(true); // reset loading before fetching

        const fetchTables = async () => {
            try {
                const res = await fetch("/api/tables", {
                    headers: {
                        "x-supabase-url": url,
                    },
                });

                if (!res.ok) {
                    throw new Error("Failed to load tables");
                }

                const data = await res.json();
                setTables(data.tables || []);
            } catch (err: unknown) {
                setError(err instanceof Error ? err.message : "Failed to load tables");
            } finally {
                setLoading(false);
            }
        };

        fetchTables();
    }, [pathname, router]);

    const handleLogout = () => {
        sessionStorage.removeItem("supabaseUrl");
        sessionStorage.removeItem("projectName");
        window.location.href = "/api/auth/logout";
    };

    return (
        <div className="w-64 h-screen border-r border-border bg-base flex flex-col pt-6 pb-4">
            <div className="px-6 mb-8">
                <div className="flex items-center gap-3 mb-1">
                    <Database className="w-6 h-6 text-primary" />
                    <h2 className="font-bold text-lg text-white">Table Viewer</h2>
                </div>
                {projectName && (
                    <div className="flex items-center gap-1.5 text-xs text-text-secondary pl-9">
                        <FolderOpen className="w-3 h-3" />
                        <span className="truncate">{projectName}</span>
                    </div>
                )}
            </div>

            <div className="flex-1 overflow-y-auto px-3">
                <h3 className="px-3 text-xs uppercase tracking-wider text-text-secondary font-semibold mb-3">
                    Public Tables
                </h3>

                {loading && (
                    <div className="flex items-center justify-center p-4">
                        <Loader2 className="w-5 h-5 animate-spin text-text-secondary" />
                    </div>
                )}

                {error && (
                    <div className="px-3 py-2 text-sm text-danger bg-danger/10 rounded-md">
                        {error}
                    </div>
                )}

                {!loading && !error && tables.length === 0 && (
                    <div className="px-3 py-2 text-sm text-text-secondary">
                        No tables found.
                    </div>
                )}

                <div className="space-y-1">
                    {tables.map((table) => {
                        const isActive = pathname === `/dashboard/${table.name}`;
                        return (
                            <Link
                                key={table.name}
                                href={`/dashboard/${table.name}`}
                                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors duration-200 ${isActive
                                    ? "bg-primary/20 text-primary font-medium"
                                    : "text-text-secondary hover:bg-surface-hover hover:text-white"
                                    }`}
                            >
                                <Table className="w-4 h-4" />
                                <span className="truncate">{table.name}</span>
                            </Link>
                        );
                    })}
                </div>
            </div>

            <div className="px-3 mt-auto space-y-1">
                <Link
                    href="/dashboard/projects"
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-text-secondary hover:bg-surface-hover hover:text-white transition-colors duration-200"
                >
                    <FolderOpen className="w-4 h-4" />
                    <span>Switch Project</span>
                </Link>
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-text-secondary hover:bg-danger/10 hover:text-danger transition-colors duration-200"
                >
                    <LogOut className="w-4 h-4" />
                    <span>Disconnect</span>
                </button>
            </div>
        </div>
    );
}
