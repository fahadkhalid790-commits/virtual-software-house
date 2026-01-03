import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function ManagerClientUpdatesPage() {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState(null);
    const [updates, setUpdates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showNewUpdate, setShowNewUpdate] = useState(false);

    const [newUpdate, setNewUpdate] = useState({
        title: "",
        message: "",
        progress_percentage: 0,
        update_type: "general",
    });

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch("http://localhost:5000/api/manager/projects", {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (res.ok) {
                const data = await res.json();
                setProjects(Array.isArray(data) ? data : []);
            }
        } catch (error) {
            console.error("Error fetching projects:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchProjectUpdates = async (projectId) => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch(`http://localhost:5000/api/projects/${projectId}/updates`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (res.ok) {
                const data = await res.json();
                setUpdates(data.updates || []);
            }
        } catch (error) {
            console.error("Error fetching updates:", error);
        }
    };

    const handleProjectSelect = (project) => {
        setSelectedProject(project);
        setNewUpdate({ ...newUpdate, progress_percentage: project.overall_progress || 0 });
        fetchProjectUpdates(project.project_id);
    };

    const handleSendUpdate = async (e) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem("token");
            const res = await fetch(`http://localhost:5000/api/projects/${selectedProject.project_id}/updates`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(newUpdate),
            });

            if (res.ok) {
                alert("Update sent successfully to client!");
                setNewUpdate({
                    title: "",
                    message: "",
                    progress_percentage: selectedProject.overall_progress || 0,
                    update_type: "general",
                });
                setShowNewUpdate(false);
                fetchProjectUpdates(selectedProject.project_id);
            } else {
                alert("Failed to send update");
            }
        } catch (error) {
            console.error("Error sending update:", error);
            alert("Error sending update");
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
            >
                <h1 className="text-2xl font-bold text-slate-900">Client Progress Updates</h1>
                <p className="text-sm text-slate-600 mt-1">
                    Send progress updates, milestone notifications, and status reports to clients
                </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-6">
                {/* Project Selection */}
                <motion.div
                    className="md:col-span-1"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                >
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
                        <h3 className="text-sm font-semibold text-slate-900 mb-3">Select Project</h3>
                        <div className="space-y-2 max-h-[500px] overflow-y-auto">
                            {projects.length === 0 ? (
                                <p className="text-xs text-slate-500 text-center py-4">No projects assigned</p>
                            ) : (
                                projects.map((project) => (
                                    <button
                                        key={project.project_id}
                                        onClick={() => handleProjectSelect(project)}
                                        className={`w-full text-left p-3 rounded-lg border transition-all ${selectedProject?.project_id === project.project_id
                                            ? "border-blue-500 bg-blue-50"
                                            : "border-slate-200 hover:border-blue-300 hover:bg-slate-50"
                                            }`}
                                    >
                                        <p className="text-sm font-semibold text-slate-900 truncate">
                                            {project.project_name}
                                        </p>
                                        <p className="text-xs text-slate-500 mt-1">
                                            {project.client_name || project.client_email}
                                        </p>
                                        <div className="flex items-center gap-2 mt-2">
                                            <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-blue-500"
                                                    style={{ width: `${project.overall_progress || 0}%` }}
                                                />
                                            </div>
                                            <span className="text-[10px] font-semibold text-slate-600">
                                                {project.overall_progress || 0}%
                                            </span>
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                </motion.div>

                {/* Update Form & History */}
                <motion.div
                    className="md:col-span-2"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.2 }}
                >
                    {!selectedProject ? (
                        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-12 text-center">
                            <p className="text-slate-500">Select a project to send updates</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {/* New Update Form */}
                            {showNewUpdate ? (
                                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                                    <h3 className="text-lg font-semibold text-slate-900 mb-4">
                                        Send Update to Client
                                    </h3>
                                    <form onSubmit={handleSendUpdate} className="space-y-4">
                                        <div>
                                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                                                Update Type
                                            </label>
                                            <select
                                                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                value={newUpdate.update_type}
                                                onChange={(e) =>
                                                    setNewUpdate({ ...newUpdate, update_type: e.target.value })
                                                }
                                            >
                                                <option value="general">General Update</option>
                                                <option value="milestone">Milestone Completed</option>
                                                <option value="status">Status Change</option>
                                                <option value="completion">Project Completion</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                                                Title *
                                            </label>
                                            <input
                                                type="text"
                                                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                value={newUpdate.title}
                                                onChange={(e) =>
                                                    setNewUpdate({ ...newUpdate, title: e.target.value })
                                                }
                                                placeholder="e.g., Milestone 1 Completed"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                                                Progress {newUpdate.progress_percentage}%
                                            </label>
                                            <input
                                                type="range"
                                                min="0"
                                                max="100"
                                                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                                value={newUpdate.progress_percentage}
                                                onChange={(e) =>
                                                    setNewUpdate({
                                                        ...newUpdate,
                                                        progress_percentage: parseInt(e.target.value),
                                                    })
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                                                Message *
                                            </label>
                                            <textarea
                                                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                rows="5"
                                                value={newUpdate.message}
                                                onChange={(e) =>
                                                    setNewUpdate({ ...newUpdate, message: e.target.value })
                                                }
                                                placeholder="Provide a detailed update for the client..."
                                                required
                                            />
                                        </div>

                                        <div className="flex gap-3">
                                            <button
                                                type="submit"
                                                className="px-6 py-2 bg-black text-white rounded-lg text-sm font-semibold hover:bg-slate-900 transition-colors"
                                            >
                                                Send Update
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setShowNewUpdate(false)}
                                                className="px-6 py-2 border border-slate-300 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            ) : (
                                <button
                                    onClick={() => setShowNewUpdate(true)}
                                    className="w-full p-4 rounded-2xl border-2 border-dashed border-slate-300 text-slate-600 hover:border-blue-400 hover:text-blue-600 text-sm font-semibold transition-colors"
                                >
                                    + Send New Update
                                </button>
                            )}

                            {/* Update History */}
                            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                                <h3 className="text-lg font-semibold text-slate-900 mb-4">Update History</h3>
                                <div className="space-y-3 max-h-[400px] overflow-y-auto">
                                    {updates.length === 0 ? (
                                        <p className="text-sm text-slate-500 text-center py-8">
                                            No updates sent yet
                                        </p>
                                    ) : (
                                        updates.map((update) => (
                                            <div
                                                key={update.update_id}
                                                className="p-4 rounded-lg border border-slate-200 hover:shadow-sm transition-shadow"
                                            >
                                                <div className="flex items-start justify-between gap-3 mb-2">
                                                    <h4 className="text-sm font-semibold text-slate-900">
                                                        {update.title}
                                                    </h4>
                                                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-semibold uppercase">
                                                        {update.update_type}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-slate-600 mb-2">{update.message}</p>
                                                <div className="flex items-center gap-3 text-xs text-slate-500">
                                                    <span>Progress: {update.progress_percentage}%</span>
                                                    <span>•</span>
                                                    <span>
                                                        {update.created_at
                                                            ? new Date(update.created_at).toLocaleString()
                                                            : "N/A"}
                                                    </span>
                                                    {update.is_read ? (
                                                        <>
                                                            <span>•</span>
                                                            <span className="text-green-600">✓ Read</span>
                                                        </>
                                                    ) : null}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
}
