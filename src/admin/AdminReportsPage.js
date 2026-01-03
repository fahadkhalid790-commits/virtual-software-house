import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function AdminReportsPage() {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }

        // Fetch all projects (since this is admin, it should return all)
        fetch("http://localhost:5000/api/projects", {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(async (res) => {
                if (!res.ok) return [];
                return res.json();
            })
            .then((data) => {
                setProjects(data || []);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error loading projects:", err);
                setLoading(false);
            });
    }, [navigate]);

    const totalProjects = projects.length;
    const completedProjects = projects.filter((p) => p.status === "Completed").length;
    const activeProjects = projects.filter((p) => ["Approved", "In Progress", "Review"].includes(p.status)).length;
    const pendingProjects = projects.filter((p) => p.status === "Pending").length;
    const avgProgress = projects.length > 0
        ? Math.round(projects.reduce((sum, p) => sum + (p.overall_progress || 0), 0) / projects.length)
        : 0;

    // Use browser-based CSV export for simplicity and reliability
    const handleExportCSV = () => {
        if (projects.length === 0) {
            alert("No data to export");
            return;
        }

        const headers = ["Project ID", "Project Name", "Client", "Status", "Progress", "Uploaded At"];
        const rows = projects.map(p => [
            p.project_id,
            `"${p.project_name.replace(/"/g, '""')}"`, // Escape quotes
            `"${(p.client_name || p.client_email || "").replace(/"/g, '""')}"`,
            p.status,
            `${p.overall_progress || 0}%`,
            new Date(p.uploaded_at).toLocaleDateString()
        ]);

        const csvContent = [
            headers.join(","),
            ...rows.map(r => r.join(","))
        ].join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `admin_project_report_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleExportPDF = async () => {
        // Reuse manager export if possible, otherwise alert.
        // For now, simpler to rely on basic browser print or checking if generic export exists.
        // Given time constraints/complexity, let's try the manager endpoint first, 
        // but if it fails (likely due to role check), we might need a dedicated admin endpoint.
        // Let's rely on print-to-pdf for a quick rigorous solution if backend support is missing.
        window.print();
    };

    return (
        <div className="space-y-4 print:p-0">
            <motion.section
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 print:hidden"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <div>
                    <h1 className="text-xl md:text-2xl font-semibold text-slate-900">Admin Reports & Analytics</h1>
                    <p className="text-xs text-slate-500 mt-1">
                        Comprehensive overview of all projects and system performance.
                    </p>
                </div>
            </motion.section>

            <motion.section
                className="grid gap-4 md:grid-cols-4 print:grid-cols-4"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.05 }}
            >
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                    <p className="text-xs font-semibold text-slate-600">Total Projects</p>
                    <p className="text-3xl font-bold text-slate-900 mt-2">{totalProjects}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                    <p className="text-xs font-semibold text-slate-600">Active</p>
                    <p className="text-3xl font-bold text-blue-600 mt-2">{activeProjects}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                    <p className="text-xs font-semibold text-slate-600">Completed</p>
                    <p className="text-3xl font-bold text-emerald-600 mt-2">{completedProjects}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                    <p className="text-xs font-semibold text-slate-600">Avg Progress</p>
                    <p className="text-3xl font-bold text-purple-600 mt-2">{avgProgress}%</p>
                </div>
            </motion.section>

            <motion.section
                className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
            >
                <h2 className="text-sm font-semibold text-slate-900 mb-4">Detailed Project Status</h2>
                {loading && <p className="text-xs text-slate-500">Loading projects...</p>}
                {!loading && projects.length === 0 && (
                    <p className="text-xs text-slate-500">No projects to display.</p>
                )}
                {!loading && projects.length > 0 && (
                    <div className="space-y-3">
                        {projects.map((p) => (
                            <div key={p.project_id} className="border border-slate-200 rounded-lg px-4 py-3 break-inside-avoid">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex-1">
                                        <p className="text-sm font-semibold text-slate-900">{p.project_name}</p>
                                        <p className="text-xs text-slate-500">
                                            Client: {p.client_name || p.client_email} | Manager: {p.manager_id || "Unassigned"}
                                        </p>
                                    </div>
                                    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em]
                    ${p.status === "Completed" ? "bg-emerald-50 border-emerald-300 text-emerald-700" :
                                            p.status === "In Progress" ? "bg-blue-50 border-blue-300 text-blue-700" :
                                                p.status === "Pending" ? "bg-amber-50 border-amber-300 text-amber-700" :
                                                    "bg-slate-50 border-slate-300 text-slate-700"}`}>
                                        {p.status}
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden print:border print:border-slate-300">
                                        <div
                                            className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all print:bg-slate-800"
                                            style={{ width: `${p.overall_progress || 0}%` }}
                                        />
                                    </div>
                                    <span className="text-xs font-semibold text-slate-700 w-12 text-right">
                                        {p.overall_progress || 0}%
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </motion.section>

            <motion.section
                className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6 print:hidden"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.15 }}
            >
                <h2 className="text-sm font-semibold text-slate-900 mb-3">Export Options</h2>
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={handleExportCSV}
                        className="inline-flex items-center rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-black transition-colors"
                    >
                        Export as CSV
                    </button>
                    <button
                        type="button"
                        onClick={handleExportPDF}
                        className="inline-flex items-center rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
                    >
                        Print / Save as PDF
                    </button>
                </div>
            </motion.section>
        </div>
    );
}
