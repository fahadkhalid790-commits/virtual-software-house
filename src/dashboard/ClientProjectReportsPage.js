import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function ClientProjectReportsPage({ projectId }) {
    const [reports, setReports] = useState([]);
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReportsAndDocuments();
    }, [projectId]);

    const fetchReportsAndDocuments = async () => {
        try {
            const token = localStorage.getItem("token");

            // Fetch documents
            const docsRes = await fetch(`http://localhost:5000/api/projects/${projectId}/documents`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (docsRes.ok) {
                const docsData = await docsRes.json();
                setDocuments(docsData.documents || []);
            }
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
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

    const handleDownloadReport = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch(`http://localhost:5000/api/projects/${projectId}/report/pdf`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (res.ok) {
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `project-report-${projectId}.pdf`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            } else {
                alert("Report generation failed");
            }
        } catch (error) {
            console.error("Error downloading report:", error);
            alert("Error downloading report");
        }
    };

    if (loading) {
        return <p className="text-sm text-slate-500">Loading...</p>;
    }

    return (
        <div className="space-y-4">
            {/* Project Report Section */}
            <motion.div
                className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <h3 className="text-lg font-semibold text-slate-900 mb-3">Project Report</h3>
                <p className="text-sm text-slate-600 mb-4">
                    Download a comprehensive PDF report of your project including progress, milestones, and documents.
                </p>
                <button
                    onClick={handleDownloadReport}
                    className="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg text-sm font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg"
                >
                    📥 Download Project Report (PDF)
                </button>
            </motion.div>

            {/* Project Documents Section */}
            <motion.div
                className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Project Documents</h3>

                {documents.length === 0 ? (
                    <p className="text-sm text-slate-500 text-center py-8">
                        No documents available yet
                    </p>
                ) : (
                    <div className="space-y-2">
                        {documents.map((doc) => (
                            <div
                                key={doc.attachment_id}
                                className="flex items-center justify-between p-4 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
                            >
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-slate-900">{doc.file_name}</p>
                                    <p className="text-xs text-slate-500 mt-1">
                                        Uploaded by {doc.uploader_name || "Manager"} •
                                        {doc.uploaded_at ? ` ${new Date(doc.uploaded_at).toLocaleDateString()}` : ""}
                                    </p>
                                </div>
                                <button
                                    onClick={() => handleDownload(doc.attachment_id, doc.file_name)}
                                    className="ml-3 px-4 py-2 bg-black text-white rounded-lg text-xs font-semibold hover:bg-slate-900 transition-colors"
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
