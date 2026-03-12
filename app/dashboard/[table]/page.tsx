"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Loader2, Plus, RefreshCw, Database } from "lucide-react";
import RowModal from "../../components/RowModal";
import DeleteConfirmModal from "../../components/DeleteConfirmModal";

export default function TablePage() {
    const params = useParams();
    const tableName = params.table as string;

    const [data, setData] = useState<Record<string, unknown>[]>([]);
    const [columns, setColumns] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [count, setCount] = useState(0);

    // Pagination states
    const [page, setPage] = useState(1);
    const pageSize = 50;

    // Modals state
    const [modalOpen, setModalOpen] = useState(false);
    const [modalData, setModalData] = useState<Record<string, unknown> | null>(null); // null means create

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<Record<string, unknown> | null>(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError("");
        const url = sessionStorage.getItem("supabaseUrl");

        if (!url) return;

        try {
            // Fetch schema and data in parallel
            const [schemaRes, dataRes] = await Promise.all([
                fetch("/api/tables", {
                    headers: { "x-supabase-url": url }
                }),
                fetch(`/api/tables/${tableName}?page=${page}&pageSize=${pageSize}`, {
                    headers: { "x-supabase-url": url }
                })
            ]);

            if (!schemaRes.ok) throw new Error("Failed to load table schema");
            if (!dataRes.ok) throw new Error("Failed to load table data");

            const schemaJson = await schemaRes.json();
            const dataJson = await dataRes.json();

            // Find the specific table schema to accurately set columns
            const tableSchema = schemaJson.tables?.find((t: any) => t.name === tableName);
            if (tableSchema && tableSchema.columns) {
                setColumns(tableSchema.columns.map((c: any) => c.name));
            } else if (dataJson.data && dataJson.data.length > 0) {
                // Fallback to deriving from data if schema is missing
                setColumns(Object.keys(dataJson.data[0]));
            }

            setData(dataJson.data || []);
            setCount(dataJson.count || 0);

        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setLoading(false);
        }
    }, [tableName, page]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleAdd = () => {
        setModalData(null);
        setModalOpen(true);
    };

    const handleEdit = (row: Record<string, unknown>) => {
        setModalData(row);
        setModalOpen(true);
    };

    const handleDeleteClick = (row: Record<string, unknown>) => {
        setItemToDelete(row);
        setDeleteModalOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!itemToDelete) return;

        const url = sessionStorage.getItem("supabaseUrl");
        if (!url) return;

        const pk = "id"; // simplifying assumption for this demo

        const res = await fetch(`/api/tables/${tableName}/${itemToDelete[pk]}?pk=${pk}`, {
            method: "DELETE",
            headers: {
                "x-supabase-url": url,
            },
        });

        if (!res.ok) {
            const json = await res.json();
            throw new Error(json.error || "Failed to delete");
        }

        // Refresh data
        fetchData();
    };

    return (
        <div className="flex flex-col h-full animate-in fade-in duration-300">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-base">
                <div>
                    <h1 className="text-xl font-bold text-white mb-1">{tableName}</h1>
                    <p className="text-xs text-text-secondary">{count} total records</p>
                </div>

                <div className="flex items-center gap-3">
                    <button onClick={fetchData} className="btn-icon" title="Refresh">
                        <RefreshCw className="w-4 h-4" />
                    </button>
                    <button onClick={handleAdd} className="btn-primary py-2 text-sm">
                        <Plus className="w-4 h-4" />
                        Add Record
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto bg-base p-6">
                {loading && data.length === 0 ? (
                    <div className="flex h-full items-center justify-center">
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                ) : error ? (
                    <div className="p-4 rounded-lg bg-danger/10 border border-danger/20 text-danger">
                        {error}
                    </div>
                ) : data.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-text-secondary">
                        <Database className="w-12 h-12 mb-4 opacity-20" />
                        <p className="text-lg font-medium text-white mb-2">No data found</p>
                        <p className="text-sm">This table is currently empty.</p>
                    </div>
                ) : (
                    <div className="border border-border rounded-xl overflow-hidden glass">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-surface border-b border-border text-text-secondary">
                                    <tr>
                                        {columns.map((col) => (
                                            <th key={col} className="px-4 py-3 font-medium whitespace-nowrap">
                                                {col}
                                            </th>
                                        ))}
                                        <th className="px-4 py-3 text-right w-20">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/50">
                                    {data.map((row, idx) => (
                                        <tr key={idx} className="hover:bg-surface-hover/50 transition-colors">
                                            {columns.map((col) => (
                                                <td key={col} className="px-4 py-3 text-text-primary whitespace-nowrap max-w-[200px] truncate">
                                                    {row[col] === null ? (
                                                        <span className="text-text-secondary italic">null</span>
                                                    ) : typeof row[col] === 'object' ? (
                                                        JSON.stringify(row[col])
                                                    ) : String(row[col])}
                                                </td>
                                            ))}
                                            <td className="px-4 py-3 text-right">
                                                <button
                                                    onClick={() => handleEdit(row)}
                                                    className="text-primary hover:text-primary-hover mr-3 font-medium"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteClick(row)}
                                                    className="text-danger hover:text-danger-hover font-medium"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="flex items-center justify-between px-4 py-3 bg-surface border-t border-border">
                            <span className="text-sm text-text-secondary">
                                Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, count)} of {count}
                            </span>
                            <div className="flex gap-2">
                                <button
                                    disabled={page === 1}
                                    onClick={() => setPage(p => p - 1)}
                                    className="btn-secondary py-1 px-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Previous
                                </button>
                                <button
                                    disabled={page * pageSize >= count}
                                    onClick={() => setPage(p => p + 1)}
                                    className="btn-secondary py-1 px-3 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <RowModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                tableName={tableName}
                columns={columns}
                initialData={modalData || undefined}
                onSuccess={fetchData}
            />

            <DeleteConfirmModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                itemName={itemToDelete ? `record ${itemToDelete.id || 'selected'}` : 'this record'}
                onConfirm={handleDeleteConfirm}
            />
        </div>
    );
}
