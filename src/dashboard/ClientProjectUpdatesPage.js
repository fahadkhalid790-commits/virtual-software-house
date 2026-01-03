import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function ClientProjectUpdatesPage() {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState(null);
    const [updates, setUpdates] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch("http://localhost:5000/api/projects", {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (res.ok) {
                const data = await res.json();
                const userStr = localStorage.getItem("user");
                const user = userStr ? JSON.parse(userStr) : null;
                const clientProjects = data.projects || data;
                const filtered = Array.isArray(clientProjects)
                    ? clientProjects.filter(p => p.client_id === user?.id)
                    : [];
                setProjects(filtered);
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
        fetchProjectUpdates(project.project_id || project.id);
    };

    const markAsRead = async (updateId) => {
        try {
            const token = localStorage.getItem("token");
            await fetch(`http://localhost:5000/api/projects/${selectedProject.project_id}/updates/${updateId}/read`, {
                method: "PUT",
                headers: { Authorization: `Bearer ${token}` },
            });
            fetchProjectUpdates(selectedProject.project_id);
        } catch (error) {
            console.error("Error marking as read:", error);
        }
    };

    const getUpdateTypeLabel = (type) => {
        const types = {
            general: { label: "General", color: "bg-blue-100 text-blue-700" },
            milestone: { label: "Milestone", color: "bg-purple-100 text-purple-700" },
            status: { label: "Status", color: "bg-yellow-100 text-yellow-700" },
            completion: { label: "Completion", color: "bg-green-100 text-green-700" },
        };
        return types[type] || types.general;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin h-10 w-10 border-4 border-black border-t-transparent rounded-full" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
                <h1 className="text-3xl font-bold text-gray-900">Project Updates</h1>
                <p className="text-sm text-gray-600 mt-2">View progress updates and notifications from your project manager</p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-6">
                {/* Project Selection */}
                <motion.div className="md:col-span-1" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
                    <div className="rounded-2xl bg-white border-2 border-gray-200 shadow-lg p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                            </svg>
                            Your Projects
                        </h3>
                        <div className="space-y-3 max-h-[550px] overflow-y-auto">
                            {projects.length === 0 ? (
                                <p className="text-sm text-gray-500 text-center py-8">No projects yet</p>
                            ) : (
                                projects.map((project) => (
                                    <button
                                        key={project.project_id || project.id}
                                        onClick={() => handleProjectSelect(project)}
                                        className={`w-full text-left p-4 rounded-xl border-2 transition-all ${selectedProject?.project_id === project.project_id || selectedProject?.id === project.id
                                                ? "border-black bg-black text-white shadow-xl scale-105"
                                                : "border-gray-200 hover:border-black hover:shadow-lg bg-white"
                                            }`}
                                    >
                                        <p className={`text-sm font-bold ${selectedProject?.project_id === project.project_id || selectedProject?.id === project.id ? "text-white" : "text-gray-900"} truncate`}>
                                            {project.project_name}
                                        </p>
                                        <div className="flex items-center gap-2 mt-3">
                                            <div className={`flex-1 h-2 ${selectedProject?.project_id === project.project_id || selectedProject?.id === project.id ? "bg-white/30" : "bg-gray-200"} rounded-full overflow-hidden`}>
                                                <div className={`h-full ${selectedProject?.project_id === project.project_id || selectedProject?.id === project.id ? "bg-white" : "bg-black"}`} style={{ width: `${project.overall_progress || 0}%` }} />
                                            </div>
                                            <span className={`text-xs font-bold ${selectedProject?.project_id === project.project_id || selectedProject?.id === project.id ? "text-white" : "text-gray-600"}`}>
                                                {project.overall_progress || 0}%
                                            </span>
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                </motion.div>

                {/* Updates Feed */}
                <motion.div className="md:col-span-2" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
                    {!selectedProject ? (
                        <div className="rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-dashed border-gray-300 p-16 text-center">
                            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gray-200 flex items-center justify-center">
                                <svg className="w-12 h-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-gray-700 mb-2">Select a Project</h3>
                            <p className="text-sm text-gray-500">Choose a project from the left to view updates</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {/* Project Header */}
                            <div className="rounded-2xl bg-gradient-to-br from-black to-gray-900 text-white p-6 shadow-2xl">
                                <h2 className="text-2xl font-bold mb-2">{selectedProject.project_name}</h2>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm opacity-90">Manager: {selectedProject.manager_name || "Not assigned"}</span>
                                    <span className="px-4 py-1.5 bg-white/20 backdrop-blur rounded-full text-xs font-bold">{selectedProject.overall_progress || 0}% Complete</span>
                                </div>
                            </div>

                            {/* Updates List */}
                            <div className="rounded-2xl bg-white border-2 border-gray-200 shadow-lg p-6">
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                    </svg>
                                    Updates & Notifications
                                </h3>
                                <div className="space-y-4 max-h-[500px] overflow-y-auto">
                                    {updates.length === 0 ? (
                                        <p className="text-sm text-gray-500 text-center py-12">No updates yet for this project</p>
                                    ) : (
                                        updates.map((update) => {
                                            const typeInfo = getUpdateTypeLabel(update.update_type);
                                            return (
                                                <motion.div key={update.update_id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} whileHover={{ scale: 1.02 }} className={`p-5 rounded-xl border-2 transition-all shadow-md ${update.is_read ? "border-gray-200 bg-gray-50" : "border-black bg-white shadow-xl"}`}>
                                                    <div className="flex items-start justify-between gap-4 mb-3">
                                                        <h4 className="text-md font-bold text-gray-900 flex-1">{update.title}</h4>
                                                        <div className="flex items-center gap-2">
                                                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${typeInfo.color}`}>{typeInfo.label}</span>
                                                            {!update.is_read && (
                                                                <button onClick={() => markAsRead(update.update_id)} className="px-3 py-1 bg-black text-white rounded-full text-xs font-bold hover:bg-gray-800 transition">
                                                                    Mark Read
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <p className="text-sm text-gray-700 mb-3 leading-relaxed">{update.message}</p>
                                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                                        <span className="flex items-center gap-1">
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                                            </svg>
                                                            {update.manager_name}
                                                        </span>
                                                        <span>•</span>
                                                        <span>Progress: {update.progress_percentage}%</span>
                                                        <span>•</span>
                                                        <span>{new Date(update.created_at).toLocaleString()}</span>
                                                        {update.is_read && (
                                                            <>
                                                                <span>•</span>
                                                                <span className="text-green-600 font-semibold">✓ Read</span>
                                                            </>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            );
                                        })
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
