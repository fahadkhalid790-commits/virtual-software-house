import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function ManagerTeamPage() {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState(null);
    const [teamMembers, setTeamMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingTeam, setLoadingTeam] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchManagerProjects();
    }, []);

    const fetchManagerProjects = async () => {
        try {
            const token = localStorage.getItem("token");
            console.log("[ManagerTeam] Fetching projects...");
            const res = await fetch("http://localhost:5000/api/manager/projects", {
                headers: { Authorization: `Bearer ${token}` },
            });

            console.log("[ManagerTeam] Response status:", res.status);
            if (res.ok) {
                const data = await res.json();
                console.log("[ManagerTeam] Received data:", data);
                setProjects(Array.isArray(data) ? data : []);
            } else {
                const errorText = await res.text();
                console.error("[ManagerTeam] API error:", res.status, errorText);
                setError("Failed to load projects");
            }
        } catch (error) {
            console.error("[ManagerTeam] Fetch error:", error);
            setError("Could not load projects");
        } finally {
            setLoading(false);
        }
    };

    const fetchProjectTeam = async (projectId) => {
        setLoadingTeam(true);
        try {
            const token = localStorage.getItem("token");

            // Fetch project details and developers
            const [projectRes, devsRes] = await Promise.all([
                fetch(`http://localhost:5000/api/manager/projects`, {
                    headers: { Authorization: `Bearer ${token}` },
                }),
                fetch(`http://localhost:5000/api/manager/projects/${projectId}/developers`, {
                    headers: { Authorization: `Bearer ${token}` },
                })
            ]);

            const projectData = await projectRes.json();
            const devsData = await devsRes.json();

            console.log("📋 Project Data:", projectData);
            console.log("👥 Developers Data:", devsData);

            // Find the selected project - projectData is already an array
            const selectedProj = Array.isArray(projectData)
                ? projectData.find(p => p.project_id === projectId)
                : null;

            console.log("🎯 Selected Project:", selectedProj);

            // Build team array with client, manager, and developers
            const team = [];

            // Add client
            if (selectedProj?.client_id) {
                team.push({
                    id: selectedProj.client_id,
                    name: selectedProj.client_name || "Client",
                    email: selectedProj.client_email || "",
                    role: "Client"
                });
            }

            // Add manager (current user)
            const userStr = localStorage.getItem("user");
            const user = userStr ? JSON.parse(userStr) : null;
            if (user) {
                team.push({
                    id: user.id,
                    name: user.name || "Manager",
                    email: user.email || "",
                    role: "Manager"
                });
            }

            // Add developers - devsData is directly an array
            if (Array.isArray(devsData) && devsData.length > 0) {
                devsData.forEach(dev => {
                    team.push({
                        id: dev.developer_id || dev.id,
                        name: dev.name || "Developer",
                        email: dev.email || "",
                        role: "Developer"
                    });
                });
            }

            console.log("✅ Final team members:", team);
            setTeamMembers(team);
        } catch (error) {
            console.error("❌ Error fetching project team:", error);
        } finally {
            setLoadingTeam(false);
        }
    };

    const handleProjectSelect = (project) => {
        setSelectedProject(project);
        fetchProjectTeam(project.project_id);
    };

    const getRoleColor = (role) => {
        const colors = {
            "Client": "bg-blue-100 text-blue-700 border-blue-300",
            "Manager": "bg-purple-100 text-purple-700 border-purple-300",
            "Developer": "bg-green-100 text-green-700 border-green-300"
        };
        return colors[role] || "bg-gray-100 text-gray-700 border-gray-300";
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="animate-spin h-10 w-10 border-4 border-black border-t-transparent rounded-full" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-2xl bg-red-50 border-2 border-red-200 shadow-lg p-6">
                <p className="text-sm font-semibold text-red-700">{error}</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
                <h1 className="text-3xl font-bold text-gray-900">Project Teams</h1>
                <p className="text-sm text-gray-600 mt-2">View team members for each project you manage</p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-6">
                {/* Projects List */}
                <motion.div className="md:col-span-1" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
                    <div className="rounded-2xl bg-white border-2 border-gray-200 shadow-lg p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                            </svg>
                            Your Projects
                        </h3>
                        <div className="space-y-3 max-h-[550px] overflow-y-auto">
                            {projects.length === 0 ? (
                                <p className="text-sm text-gray-500 text-center py-8">No projects assigned</p>
                            ) : (
                                projects.map((project) => (
                                    <button
                                        key={project.project_id}
                                        onClick={() => handleProjectSelect(project)}
                                        className={`w-full text-left p-4 rounded-xl border-2 transition-all ${selectedProject?.project_id === project.project_id
                                            ? "border-black bg-black text-white shadow-xl scale-105"
                                            : "border-gray-200 hover:border-black hover:shadow-lg bg-white"
                                            }`}
                                    >
                                        <p className={`text-sm font-bold ${selectedProject?.project_id === project.project_id ? "text-white" : "text-gray-900"} truncate`}>
                                            {project.project_name}
                                        </p>
                                        <p className={`text-xs mt-1 ${selectedProject?.project_id === project.project_id ? "text-white/80" : "text-gray-500"}`}>
                                            {project.client_name || project.client_email}
                                        </p>
                                        <div className="flex items-center gap-2 mt-3">
                                            <div className={`flex-1 h-2 ${selectedProject?.project_id === project.project_id ? "bg-white/30" : "bg-gray-200"} rounded-full overflow-hidden`}>
                                                <div className={`h-full ${selectedProject?.project_id === project.project_id ? "bg-white" : "bg-black"}`} style={{ width: `${project.overall_progress || 0}%` }} />
                                            </div>
                                            <span className={`text-xs font-bold ${selectedProject?.project_id === project.project_id ? "text-white" : "text-gray-600"}`}>
                                                {project.overall_progress || 0}%
                                            </span>
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                </motion.div>

                {/* Team Members */}
                <motion.div className="md:col-span-2" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}>
                    {!selectedProject ? (
                        <div className="rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-dashed border-gray-300 p-16 text-center">
                            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gray-200 flex items-center justify-center">
                                <svg className="w-12 h-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-gray-700 mb-2">Select a Project</h3>
                            <p className="text-sm text-gray-500">Choose a project to view its team members</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {/* Project Header */}
                            <div className="rounded-2xl bg-gradient-to-br from-black to-gray-900 text-white p-6 shadow-2xl">
                                <h2 className="text-2xl font-bold mb-2">{selectedProject.project_name}</h2>
                                <div className="flex items-center justify-between">
                                    <span className="text-sm opacity-90">Team: {teamMembers.length} members</span>
                                    <span className="px-4 py-1.5 bg-white/20 backdrop-blur rounded-full text-xs font-bold">{selectedProject.overall_progress || 0}% Complete</span>
                                </div>
                            </div>

                            {/* Team Members Grid */}
                            <div className="rounded-2xl bg-white border-2 border-gray-200 shadow-lg p-6">
                                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                    </svg>
                                    Team Members
                                </h3>
                                {loadingTeam ? (
                                    <div className="flex justify-center py-12">
                                        <div className="animate-spin h-8 w-8 border-4 border-black border-t-transparent rounded-full" />
                                    </div>
                                ) : teamMembers.length === 0 ? (
                                    <p className="text-sm text-gray-500 text-center py-12">No team members assigned</p>
                                ) : (
                                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {teamMembers.map((member, idx) => (
                                            <motion.div
                                                key={`${member.id}-${member.role}-${idx}`}
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                transition={{ delay: idx * 0.05 }}
                                                className="rounded-xl border-2 border-gray-200 bg-gradient-to-br from-white to-gray-50 p-4 hover:shadow-xl hover:scale-105 transition-all"
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                                                        {member.name[0]?.toUpperCase()}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="font-bold text-sm text-gray-900 truncate">{member.name}</p>
                                                        <p className="text-xs text-gray-500 truncate mt-0.5">{member.email}</p>
                                                        <span className={`inline-block mt-2 px-3 py-1 rounded-full border-2 text-xs font-bold uppercase tracking-wide ${getRoleColor(member.role)}`}>
                                                            {member.role}
                                                        </span>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </motion.div>
            </div>
        </div>
    );
}
