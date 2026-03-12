"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";

interface DeleteConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => Promise<void>;
    itemName: string;
}

export default function DeleteConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    itemName
}: DeleteConfirmModalProps) {
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleConfirm = async () => {
        setLoading(true);
        try {
            await onConfirm();
            onClose();
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-sm glass bg-base rounded-2xl shadow-xl flex flex-col p-6">
                <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-danger/10 flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-6 h-6 text-danger" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-white">Confirm Deletion</h2>
                        <p className="text-sm text-text-secondary mt-1">
                            Are you sure you want to delete {itemName}? This action cannot be undone.
                        </p>
                    </div>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                    <button type="button" onClick={onClose} className="btn-secondary py-2 px-4 text-sm" disabled={loading}>
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleConfirm}
                        className="btn-danger py-2 px-4 text-sm"
                        disabled={loading}
                    >
                        {loading ? "Deleting..." : "Delete"}
                    </button>
                </div>
            </div>
        </div>
    );
}
