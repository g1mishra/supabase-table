"use client";

import { LayoutGrid } from "lucide-react";

export default function DashboardPage() {
    return (
        <div className="h-full flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
            <div className="w-16 h-16 bg-surface-hover rounded-2xl flex items-center justify-center mb-6 border border-border">
                <LayoutGrid className="w-8 h-8 text-text-secondary" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Select a Table</h1>
            <p className="text-text-secondary max-w-sm">
                Choose a table from the sidebar to view its records, perform CRUD operations, and manage your data.
            </p>
        </div>
    );
}
