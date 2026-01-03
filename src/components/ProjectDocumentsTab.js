import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function ProjectDocumentsTab({ projectId, userRole }) {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);

    useEffect(() => {
        fetchDocuments();
    }, [projectId]);

    const fetchDocuments = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch(`http://localhost:5000/api/projects/${projectId}/documents`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (res.ok) {
                const data = await res.json();
                setDocuments(data.documents || []);
            }
        } catch (error) {
            console.error("Error fetching documents:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (e) => {
        e.preventDefault();
        if (!selectedFile) return;

        const formData = new FormData();
        formData.append("file", selectedFile);
        formData.append("projectId", projectId);

        setUploading(true);
        try {
            const token = localStorage.getItem("token");
            const res = await fetch("http://localhost:5000/api/projects/upload-document", {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
                body: formData,
            });

            if (res.ok) {
                alert("Document uploaded successfully!");
                setSelectedFile(null);
                fetchDocuments();
            } else {
                alert("Failed to upload document");
            }
        } catch (error) {
            console.error("Error uploading:", error);
            alert("Error uploading document");
        } finally {
            setUploading(false);
        }
    };

    const handleDownload = async (docId, filename) => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch(`http://localhost:5000/api/projects/documents/${docId}/download`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (res.ok) {
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            } else {
                alert("Download failed");
            }
        } catch (error) {
            console.error("Error downloading:", error);
            alert("Error downloading document");
        }
    };

    const canUpload = userRole === "manager" || userRole === "developer";

    return (
        <div className="space-y-4">
            {canUpload && (
                <motion.div
                    className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h3 className="text-sm font-semibold text-slate-900 mb-3">Upload Document</h3>
                    <form onSubmit={handleFileUpload} className="space-y-3">
                        <div>
                            <input
                                type="file"
                                onChange={(e) => setSelectedFile(e.target.files[0])}
                                className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-black file:text-white hover:file:bg-slate-900"
                                accept=".pdf,.doc,.docx,.xls,.xlsx,.zip"
                            />
                            <p className="text-xs text-slate-500 mt-1">
                                Accepted: PDF, Word, Excel, ZIP (Max 10MB)
                            </p>
                        </div>
                        <button
                            type="submit"
                            disabled={!selectedFile || uploading}
                            className="px-4 py-2 bg-black text-white rounded-lg text-sm font-semibold hover:bg-slate-900 disabled:opacity-50 transition-colors"
                        >
                            {uploading ? "Uploading..." : "Upload Document"}
                        </button>
                    </form>
                </motion.div>
            )}

            <motion.div
                className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <h3 className="text-sm font-semibold text-slate-900 mb-4">Project Documents</h3>

                {loading && <p className="text-xs text-slate-500">Loading documents...</p>}

                {!loading && documents.length === 0 && (
                    <p className="text-xs text-slate-500 text-center py-8">
                        No documents uploaded yet
                    </p>
                )}

                {!loading && documents.length > 0 && (
                    <div className="space-y-2">
                        {documents.map((doc) => (
                            <div
                                key={doc.attachment_id}
                                className="flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                            >
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-slate-900">{doc.file_name}</p>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        Uploaded by {doc.uploader_name || "Unknown"} • {doc.file_size ? `${(doc.file_size / 1024).toFixed(2)} KB` : "N/A"} • {doc.uploaded_at ? new Date(doc.uploaded_at).toLocaleDateString() : "N/A"}
                                    </p>
                                </div>
                                <button
                                    onClick={() => handleDownload(doc.attachment_id, doc.file_name)}
                                    className="ml-3 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors"
                                >
                                    Download
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </motion.div>
        </div>
    );
}
