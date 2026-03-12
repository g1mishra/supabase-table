"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";

interface RowModalProps {
    isOpen: boolean;
    onClose: () => void;
    tableName: string;
    columns: string[];
    initialData?: Record<string, unknown>;
    onSuccess: () => void;
}

const systemColumns = ["id", "created_at", "updated_at", "uuid"];

export default function RowModal({
    isOpen,
    onClose,
    tableName,
    columns,
    initialData,
    onSuccess
}: RowModalProps) {
    const [formData, setFormData] = useState<Record<string, unknown>>({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const isEdit = !!initialData;

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setFormData({ ...initialData });
            } else {
                // Initialize empty strings for all columns
                const initial: Record<string, string> = {};
                columns.forEach(col => { initial[col] = ""; });
                setFormData(initial);
            }
            setError("");
        }
    }, [isOpen, initialData, columns]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        const url = sessionStorage.getItem("supabaseUrl");

        if (!url) return;

        try {
            // Clean up empty strings to undefined to let Supabase defaults handle it
            const cleanData: Record<string, unknown> = {};
            for (const [k, v] of Object.entries(formData)) {
                if (v !== "" || isEdit) {
                    cleanData[k] = v;
                }
            }

            let res;
            if (isEdit) {
                // Assuming 'id' is the primary key. If not, it might fail.
                // A more advanced app would detect the PK, but for this simple viewer we assume 'id'
                const pk = "id";

                if (!initialData[pk]) {
                    throw new Error(`Cannot edit: primary key '${pk}' not found in record.`);
                }

                res = await fetch(`/api/tables/${tableName}/${initialData[pk]}?pk=${pk}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        "x-supabase-url": url,
                    },
                    body: JSON.stringify(cleanData)
                });
            } else {
                res = await fetch(`/api/tables/${tableName}`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "x-supabase-url": url,
                    },
                    body: JSON.stringify(cleanData)
                });
            }

            if (!res.ok) {
                const json = await res.json();
                throw new Error(json.error || "Operation failed");
            }

            onSuccess();
            onClose();
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "An error occurred");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (col: string, value: string) => {
        // Coerce true/false strings to boolean handles simple boolean fields
        let coercedValue: string | boolean = value;
        if (value.toLowerCase() === "true") coercedValue = true;
        if (value.toLowerCase() === "false") coercedValue = false;

        setFormData(prev => ({ ...prev, [col]: coercedValue }));
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-lg glass bg-base rounded-2xl shadow-xl flex flex-col max-h-[90vh]">
                <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                    <h2 className="text-xl font-semibold text-white">
                        {isEdit ? "Edit Record" : "Add Record"}
                    </h2>
                    <button onClick={onClose} className="btn-icon">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto flex-1">
                    {error && (
                        <div className="mb-4 p-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm">
                            {error}
                        </div>
                    )}

                    <form id="row-form" onSubmit={handleSubmit} className="space-y-4">
                        {columns.map(col => {
                            if (systemColumns.includes(col)) return null;
                            return (
                                <div key={col}>
                                    <label className="block text-sm font-medium text-text-secondary mb-1">
                                        {col}
                                    </label>
                                    <input
                                        type="text"
                                        value={
                                            formData[col] === null ? "null" :
                                                typeof formData[col] === 'object' ? JSON.stringify(formData[col]) :
                                                    String(formData[col] ?? "")
                                        }
                                        onChange={(e) => handleChange(col, e.target.value)}
                                        className="input-field"
                                        disabled={isEdit && col === "id"} // Disable editing the ID assuming it's the PK
                                    />
                                </div>
                            )
                        })}
                    </form>
                </div>

                <div className="px-6 py-4 border-t border-border flex justify-end gap-3 bg-surface rounded-b-2xl">
                    <button type="button" onClick={onClose} className="btn-secondary">
                        Cancel
                    </button>
                    <button type="submit" form="row-form" disabled={loading} className="btn-primary">
                        {loading ? "Saving..." : "Save"}
                    </button>
                </div>
            </div>
        </div>
    );
}
