import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function DeveloperProjectsPage() {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }

        fetch("http://localhost:5000/api/projects", {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(async (res) => {
                if (!res.ok) {
                    const text = await res.text();
                    throw new Error(text || "Failed to load projects");
                }
                return res.json();
            })
            .then((data) => {
                setProjects(data || []);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error loading projects:", err);
                setError("Could not load projects.");
                setLoading(false);
            });
    }, [navigate]);

    if (loading) {
        return <p className="text-xs text-slate-500">Loading projects...</p>;
    }

    if (error) {
        return (
            <div className="rounded-2xl bg-white border border-red-200 shadow-sm p-4">
                <p className="text-sm font-semibold text-red-700">Projects could not be loaded.</p>
                <p className="text-xs text-red-600 mt-1">{error}</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <motion.section
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <div>
                    <h1 className="text-xl md:text-2xl font-semibold text-slate-900">Active Projects</h1>
                    <p className="text-xs text-slate-500 mt-1">
                        Projects you're currently working on and their details.
                    </p>
                </div>
                <div className="px-3 py-2 rounded-xl border border-slate-200 bg-white">
                    <p className="text-xs font-semibold text-slate-600">Total Projects</p>
                    <p className="mt-0.5 text-lg font-bold text-slate-900">{projects.length}</p>
                </div>
            </motion.section>

            <motion.section
                className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.05 }}
            >
                <h2 className="text-sm font-semibold text-slate-900 mb-4">Your Assigned Projects</h2>

                {projects.length === 0 && (
                    <p className="text-xs text-slate-500">No projects assigned yet.</p>
                )}

                {projects.length > 0 && (
                    <div className="space-y-3">
                        {projects.map((project) => (
                            <div
                                key={project.project_id}
                                className="border border-slate-200 rounded-xl px-4 py-3 hover:shadow-sm transition-shadow"
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex-1">
                                        <h3 className="text-sm font-semibold text-slate-900">{project.project_name}</h3>
                                        <p className="text-xs text-slate-500 mt-0.5">
                                            Client: {project.client_name || project.client_email || `Client ${project.client_id}`}
                                        </p>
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

                                <div className="grid grid-cols-2 gap-3 mb-3 text-xs">
                                    <div>
                                        <p className="text-slate-500">Project Type</p>
                                        <p className="font-semibold text-slate-900">{project.project_type || "N/A"}</p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500">Due Date</p>
                                        <p className="font-semibold text-slate-900">{project.due_date || "Not set"}</p>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-1">
                                        <p className="text-xs font-semibold text-slate-600">Progress</p>
                                        <p className="text-xs font-semibold text-slate-900">{project.overall_progress || 0}%</p>
                                    </div>
                                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all"
                                            style={{ width: `${project.overall_progress || 0}%` }}
                                        />
                                    </div>
                                </div>

                                {project.short_description && (
                                    <p className="text-xs text-slate-600 mt-3 line-clamp-2">
                                        {project.short_description}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </motion.section>

            <motion.section
                className="rounded-xl bg-blue-50 border border-blue-200 p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
            >
                <p className="text-xs font-semibold text-blue-900 mb-1">💡 Developer Tips</p>
                <ul className="text-xs text-blue-700 space-y-1">
                    <li>• Update your timesheet daily for accurate tracking</li>
                    <li>• Check the Messages page for team updates</li>
                    <li>• Mark tasks as complete when finished</li>
                    <li>• Communicate blockers to your project manager</li>
                </ul>
            </motion.section>
        </div>
    );
}
