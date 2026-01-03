import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { HiChartBar, HiRocketLaunch, HiCheckCircle, HiClipboardDocumentList, HiLightBulb } from "react-icons/hi2";

export default function ManagerOverview() {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }

        fetch("http://localhost:5000/api/manager/projects", {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(async (res) => {
                if (!res.ok) {
                    const errorData = await res.json().catch(() => ({}));
                    console.error("API error response:", errorData);
                    return [];
                }
                return res.json();
            })
            .then((data) => {
                setProjects(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error loading projects:", err);
                setLoading(false);
            });
    }, [navigate]);

    const totalProjects = projects.length;
    const activeProjects = projects.filter(p => p.status === "In Progress" || p.status === "Approved").length;
    const completedProjects = projects.filter(p => p.status === "Completed").length;

    return (
        <div className="space-y-4">
            <motion.section
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <div>
                    <h1 className="text-xl md:text-2xl font-semibold text-slate-900">Manager Dashboard</h1>
                    <p className="text-xs text-slate-500 mt-1 max-w-xl">
                        View and control the details of approved projects. Changes you make here are visible to
                        clients in their project dashboards.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] text-slate-600">
                    <div className="px-3 py-2 rounded-xl border border-slate-200 bg-white">
                        <p className="font-semibold">Projects</p>
                        <p className="mt-0.5 text-slate-900">{totalProjects}</p>
                    </div>
                    <div className="px-3 py-2 rounded-xl border border-slate-200 bg-white">
                        <p className="font-semibold">Active</p>
                        <p className="mt-0.5 text-slate-900">{activeProjects}</p>
                    </div>
                    <div className="px-3 py-2 rounded-xl border border-slate-200 bg-white">
                        <p className="font-semibold">Completed</p>
                        <p className="mt-0.5 text-slate-900">{completedProjects}</p>
                    </div>
                </div>
            </motion.section>

            <motion.section
                className="grid gap-4 md:grid-cols-3"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.05 }}
            >
                <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-600">Total Projects</p>
                            <p className="text-3xl font-bold text-slate-900 mt-2">{totalProjects}</p>
                        </div>
                        <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center">
                            <HiChartBar className="text-2xl text-slate-600" />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-600">Active Projects</p>
                            <p className="text-3xl font-bold text-blue-600 mt-2">{activeProjects}</p>
                        </div>
                        <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                            <HiRocketLaunch className="text-2xl text-blue-600" />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-600">Completed</p>
                            <p className="text-3xl font-bold text-emerald-600 mt-2">{completedProjects}</p>
                        </div>
                        <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center">
                            <HiCheckCircle className="text-2xl text-emerald-600" />
                        </div>
                    </div>
                </div>
            </motion.section>

            <motion.section
                className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
            >
                <h2 className="text-sm font-semibold text-slate-900 mb-4">Recent Projects</h2>
                {loading && <p className="text-xs text-slate-500">Loading projects...</p>}
                {!loading && projects.length === 0 && (
                    <p className="text-xs text-slate-500">No projects available yet.</p>
                )}
                {!loading && projects.length > 0 && (
                    <div className="space-y-3">
                        {projects.slice(0, 5).map((project) => (
                            <div
                                key={project.project_id}
                                className="flex items-center justify-between border border-slate-200 rounded-lg px-4 py-3 hover:shadow-sm transition-shadow"
                            >
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-slate-900">{project.project_name}</p>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        {project.client_name || project.client_email}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="text-right">
                                        <p className="text-xs font-semibold text-slate-900">{project.overall_progress || 0}%</p>
                                        <p className="text-[10px] text-slate-500">Progress</p>
                                    </div>
                                    <span
                                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em]
                      ${project.status === "Completed" ? "bg-emerald-50 border-emerald-300 text-emerald-700" :
                                                project.status === "In Progress" ? "bg-blue-50 border-blue-300 text-blue-700" :
                                                    "bg-slate-50 border-slate-300 text-slate-700"}`}
                                    >
                                        {project.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </motion.section>

            <motion.section
                className="grid gap-4 md:grid-cols-2"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.15 }}
            >
                <div className="rounded-xl bg-blue-50 border border-blue-200 p-4">
                    <p className="text-sm font-semibold text-blue-900 mb-2 flex items-center gap-2">
                        <HiClipboardDocumentList className="text-lg" /> Quick Actions
                    </p>
                    <div className="space-y-2">
                        <button
                            onClick={() => navigate("/manager")}
                            className="w-full text-left rounded-lg bg-white border border-blue-200 px-3 py-2 text-xs text-blue-900 hover:bg-blue-100 transition-colors"
                        >
                            → Manage Projects
                        </button>
                        <button
                            onClick={() => navigate("/manager/team")}
                            className="w-full text-left rounded-lg bg-white border border-blue-200 px-3 py-2 text-xs text-blue-900 hover:bg-blue-100 transition-colors"
                        >
                            → View Team Members
                        </button>
                        <button
                            onClick={() => navigate("/manager/reports")}
                            className="w-full text-left rounded-lg bg-white border border-blue-200 px-3 py-2 text-xs text-blue-900 hover:bg-blue-100 transition-colors"
                        >
                            → Generate Reports
                        </button>
                    </div>
                </div>

                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                    <p className="text-sm font-semibold text-emerald-900 mb-2 flex items-center gap-2">
                        <HiLightBulb className="text-lg" /> Manager Tips
                    </p>
                    <ul className="text-xs text-emerald-700 space-y-1">
                        <li>• Assign developers based on project requirements</li>
                        <li>• Update project progress regularly</li>
                        <li>• Communicate milestones to your team</li>
                        <li>• Review team workload distribution</li>
                    </ul>
                </div>
            </motion.section>
        </div>
    );
}
