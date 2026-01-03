import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import ProjectDocumentsTab from "../components/ProjectDocumentsTab";

export default function ManagerProjectDetailPage() {
    const navigate = useNavigate();
    const { projectId } = useParams();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeSection, setActiveSection] = useState("overview");

    // State for editing
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState("");
    const [saving, setSaving] = useState(false);

    // Milestones
    const [milestones, setMilestones] = useState([]);
    const [developers, setDevelopers] = useState([]);
    const [assignedDevs, setAssignedDevs] = useState([]);

    useEffect(() => {
        fetchProjectDetails();
        fetchMilestones();
        fetchDevelopers();
    }, [projectId]);

    const fetchProjectDetails = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch(`http://localhost:5000/api/projects/${projectId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (res.ok) {
                const data = await res.json();
                setProject(data);
                setProgress(data.overall_progress || 0);
                setStatus(data.status || "Pending");
            }
        } catch (error) {
            console.error("Error fetching project:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMilestones = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch(`http://localhost:5000/api/milestones?projectId=${projectId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setMilestones(data || []);
            }
        } catch (error) {
            console.error("Error fetching milestones:", error);
        }
    };

    const fetchDevelopers = async () => {
        try {
            const token = localStorage.getItem("token");
            // Fetch all available developers
            const res = await fetch("http://localhost:5000/api/manager/developers", {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setDevelopers(data || []);
            }

            // Fetch assigned developers for THIS project
            const assignedRes = await fetch(`http://localhost:5000/api/manager/projects/${projectId}/developers`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (assignedRes.ok) {
                const assignedData = await assignedRes.json();
                console.log("[Manager] Assigned developers:", assignedData);
                setAssignedDevs(assignedData.developers || []);
            }
        } catch (error) {
            console.error("Error fetching developers:", error);
        }
    };

    const updateProjectStatus = async () => {
        setSaving(true);
        try {
            const token = localStorage.getItem("token");
            console.log(`[Manager] Updating project ${projectId}: progress=${progress}, status=${status}`);

            const res = await fetch(`http://localhost:5000/api/manager/projects/${projectId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    overallProgress: parseInt(progress),
                    status: status
                }),
            });

            if (res.ok) {
                alert("Project updated successfully!");
                fetchProjectDetails();
            } else {
                const errorText = await res.text();
                console.error("[Manager] Update failed:", errorText);
                alert(`Failed to update project: ${errorText}`);
            }
        } catch (error) {
            console.error("Error updating project:", error);
            alert("Failed to update project");
        } finally {
            setSaving(false);
        }
    };

    const handleAssignDevelopers = async (developerIds) => {
        try {
            const token = localStorage.getItem("token");
            console.log(`[Manager] Assigning developers to project ${projectId}:`, developerIds);

            const res = await fetch(`http://localhost:5000/api/manager/projects/${projectId}/developers`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ developerIds }),
            });

            if (res.ok) {
                alert("Developers assigned successfully!");
                fetchDevelopers(); // Reload to show updated assignments
            } else {
                const errorText = await res.text();
                console.error("[Manager] Developers assignment failed:", errorText);
                alert(`Failed to assign developers: ${errorText}`);
            }
        } catch (error) {
            console.error("Error assigning developers:", error);
            alert("Failed to assign developers");
        }
    };

    const generateProjectReport = async () => {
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
                a.download = `${project?.project_name || 'project'}-report.pdf`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            }
        } catch (error) {
            console.error("Error generating report:", error);
            alert("Failed to generate report");
        }
    };

    if (loading) {
        return <p className="text-sm text-slate-500">Loading project...</p>;
    }

    if (!project) {
        return (
            <div className="text-center py-12">
                <p className="text-sm text-slate-500">Project not found</p>
                <button
                    onClick={() => navigate("/manager/projects")}
                    className="mt-4 px-4 py-2 bg-black text-white rounded-lg text-sm"
                >
                    Back to Projects
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs text-slate-500">
                <button onClick={() => navigate("/manager/projects")} className="hover:text-slate-900">
                    Projects
                </button>
                <span>/</span>
                <span className="text-slate-900 font-semibold">{project.project_name}</span>
            </div>

            {/* Project Header */}
            <motion.section
                className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-700 p-6 text-white shadow-lg"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">{project.project_name}</h1>
                        <p className="text-sm text-slate-300 mt-1">
                            Client: {project.client_name || project.client_email}
                        </p>
                    </div>
                    <div className="text-right">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${status === "Completed" ? "bg-emerald-500" :
                            status === "In Progress" ? "bg-blue-500" :
                                "bg-slate-500"
                            }`}>
                            {status}
                        </span>
                        <p className="text-sm mt-2">Due: {project.due_date || "Not set"}</p>
                    </div>
                </div>

                <div className="grid grid-cols-4 gap-4 mt-6">
                    <div className="bg-white/10 rounded-lg p-3">
                        <p className="text-xs text-slate-300">Progress</p>
                        <p className="text-2xl font-bold mt-1">{progress}%</p>
                    </div>
                    <div className="bg-white/10 rounded-lg p-3">
                        <p className="text-xs text-slate-300">Budget</p>
                        <p className="text-xl font-bold mt-1">${project.payment_amount || 0}</p>
                    </div>
                    <div className="bg-white/10 rounded-lg p-3">
                        <p className="text-xs text-slate-300">Milestones</p>
                        <p className="text-2xl font-bold mt-1">{milestones.length}</p>
                    </div>
                    <div className="bg-white/10 rounded-lg p-3">
                        <p className="text-xs text-slate-300">Team</p>
                        <p className="text-2xl font-bold mt-1">{assignedDevs.length}</p>
                    </div>
                </div>
            </motion.section>

            {/* Action Buttons */}
            <div className="flex gap-3">
                <button
                    onClick={() => setActiveSection("overview")}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${activeSection === "overview" ? "bg-black text-white" : "bg-white border border-slate-200"
                        }`}
                >
                    Overview
                </button>
                <button
                    onClick={() => setActiveSection("documents")}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${activeSection === "documents" ? "bg-black text-white" : "bg-white border border-slate-200"
                        }`}
                >
                    Documents
                </button>
                <button
                    onClick={() => setActiveSection("reports")}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${activeSection === "reports" ? "bg-black text-white" : "bg-white border border-slate-200"
                        }`}
                >
                    Reports
                </button>
                <button
                    onClick={() => setActiveSection("team")}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${activeSection === "team" ? "bg-black text-white" : "bg-white border border-slate-200"
                        }`}
                >
                    Team
                </button>
            </div>

            {/* Content Sections */}
            {activeSection === "overview" && (
                <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">Project Management</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">
                                    Progress: {progress}%
                                </label>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={progress}
                                    onChange={(e) => setProgress(e.target.value)}
                                    className="w-full"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">
                                    Status
                                </label>
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="Approved">Approved</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Review">Under Review</option>
                                    <option value="Completed">Completed</option>
                                </select>
                            </div>

                            <button
                                onClick={updateProjectStatus}
                                disabled={saving}
                                className="px-6 py-2.5 bg-black text-white rounded-lg text-sm font-semibold hover:bg-slate-900 disabled:opacity-50"
                            >
                                {saving ? "Saving..." : "Update Project"}
                            </button>
                        </div>
                    </div>

                    {project.short_description && (
                        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                            <h3 className="text-sm font-semibold text-slate-900 mb-2">Description</h3>
                            <p className="text-sm text-slate-600">{project.short_description}</p>
                        </div>
                    )}
                </motion.div>
            )}

            {activeSection === "documents" && (
                <ProjectDocumentsTab projectId={projectId} userRole="manager" />
            )}

            {activeSection === "reports" && (
                <motion.div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">Project Reports</h3>

                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="border border-slate-200 rounded-lg p-4">
                                <p className="text-xs text-slate-500">Current Progress</p>
                                <p className="text-3xl font-bold text-slate-900 mt-1">{progress}%</p>
                            </div>
                            <div className="border border-slate-200 rounded-lg p-4">
                                <p className="text-xs text-slate-500">Milestones Completed</p>
                                <p className="text-3xl font-bold text-slate-900 mt-1">
                                    {milestones.filter(m => m.status === "Completed").length}/{milestones.length}
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={generateProjectReport}
                            className="w-full py-3 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700"
                        >
                            Generate PDF Report for Client
                        </button>

                        <p className="text-xs text-slate-500 text-center">
                            This report will be available for client download
                        </p>
                    </div>
                </motion.div>
            )}

            {activeSection === "team" && (
                <motion.div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">Team Management</h3>

                    {/* Assigned Developers */}
                    <div className="mb-6">
                        <h4 className="text-sm font-semibold text-slate-700 mb-3">Assigned Developers ({assignedDevs.length})</h4>
                        {assignedDevs.length === 0 ? (
                            <p className="text-sm text-slate-500 italic">No developers assigned yet</p>
                        ) : (
                            <div className="grid grid-cols-2 gap-3">
                                {assignedDevs.map((dev) => (
                                    <div key={dev.developer_id || dev.id} className="flex items-center gap-3 p-3 rounded-lg border border-emerald-200 bg-emerald-50">
                                        <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold">
                                            {dev.name?.[0]?.toUpperCase()}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-slate-900 truncate">{dev.name}</p>
                                            <p className="text-xs text-slate-500 truncate">{dev.email}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Available Developers */}
                    <div>
                        <h4 className="text-sm font-semibold text-slate-700 mb-3">Available Developers</h4>
                        <div className="grid grid-cols-2 gap-3 mb-4">
                            {developers.filter(d => !assignedDevs.find(a => (a.developer_id || a.id) === d.id)).map((dev) => (
                                <button
                                    key={dev.id}
                                    onClick={() => {
                                        const newAssigned = [...assignedDevs, dev];
                                        handleAssignDevelopers(newAssigned.map(d => d.developer_id || d.id));
                                    }}
                                    className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:border-blue-500 hover:bg-blue-50 transition-all text-left"
                                >
                                    <div className="w-10 h-10 rounded-full bg-slate-600 flex items-center justify-center text-white font-bold">
                                        {dev.name?.[0]?.toUpperCase()}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-slate-900 truncate">{dev.name}</p>
                                        <p className="text-xs text-slate-500 truncate">{dev.email}</p>
                                    </div>
                                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                </button>
                            ))}
                        </div>

                        {assignedDevs.length > 0 && (
                            <button
                                onClick={() => handleAssignDevelopers([])}
                                className="w-full py-2 border border-red-300 text-red-700 rounded-lg text-sm font-semibold hover:bg-red-50"
                            >
                                Remove All Developers
                            </button>
                        )}
                    </div>
                </motion.div>
            )}
        </div>
    );
}
