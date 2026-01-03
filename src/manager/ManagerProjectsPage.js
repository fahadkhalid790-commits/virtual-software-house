import React, { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import ProjectDocumentsTab from "../components/ProjectDocumentsTab";

export default function ManagerProjectsPage() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("overview"); // overview, milestones, team, documents
    const [projects, setProjects] = useState([]);
    const [projectsLoading, setProjectsLoading] = useState(true);
    const [selectedProjectId, setSelectedProjectId] = useState(null);
    const [editProgress, setEditProgress] = useState(0);
    const [savingProject, setSavingProject] = useState(false);
    const [filterStatus, setFilterStatus] = useState("all");
    const [projectStatus, setProjectStatus] = useState("");
    const [savingStatus, setSavingStatus] = useState(false);
    const [showClientUpdate, setShowClientUpdate] = useState(false);
    const [clientUpdateMsg, setClientUpdateMsg] = useState("");

    // Developers
    const [allDevelopers, setAllDevelopers] = useState([]);
    const [developersLoading, setDevelopersLoading] = useState(false);
    const [assignedDeveloperIds, setAssignedDeveloperIds] = useState([]);
    const [savingDevelopers, setSavingDevelopers] = useState(false);

    // Milestones
    const [milestones, setMilestones] = useState([]);
    const [milestonesLoading, setMilestonesLoading] = useState(false);
    const [newMilestoneTitle, setNewMilestoneTitle] = useState("");
    const [newMilestoneDueDate, setNewMilestoneDueDate] = useState("");
    const [newMilestoneStatus, setNewMilestoneStatus] = useState("Not Started");
    const [newMilestoneProgress, setNewMilestoneProgress] = useState("0");
    const [newMilestoneDescription, setNewMilestoneDescription] = useState("");
    const [savingMilestone, setSavingMilestone] = useState(false);

    const selectedProject = useMemo(() => {
        return projects.find((p) => p.project_id === selectedProjectId) || null;
    }, [projects, selectedProjectId]);

    const filteredProjects = useMemo(() => {
        if (filterStatus === "all") return projects;
        return projects.filter(p => p.status === filterStatus);
    }, [projects, filterStatus]);

    // Load projects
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
                if (!res.ok) throw new Error("Failed to load projects");
                return res.json();
            })
            .then((data) => {
                const projectsData = Array.isArray(data) ? data : [];
                setProjects(projectsData);
                if (projectsData.length > 0) {
                    setSelectedProjectId(data[0].project_id);
                    setEditProgress(data[0].overall_progress || 0);
                }
                setProjectsLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setProjectsLoading(false);
            });
    }, [navigate]);

    // Load developers
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) return;

        setDevelopersLoading(true);
        fetch("http://localhost:5000/api/manager/developers", {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(async (res) => {
                if (!res.ok) return [];
                return res.json();
            })
            .then((data) => {
                setAllDevelopers(data || []);
                setDevelopersLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setDevelopersLoading(false);
            });
    }, []);

    // Load assigned developers and milestones for selected project
    useEffect(() => {
        if (!selectedProjectId) return;

        const token = localStorage.getItem("token");
        if (!token) return;

        // Load assigned developers
        fetch(`http://localhost:5000/api/projects/${selectedProjectId}/developers`, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(async (res) => {
                if (!res.ok) return [];
                return res.json();
            })
            .then((data) => {
                const ids = (data || []).map((d) => d.developer_id);
                setAssignedDeveloperIds(ids);
            })
            .catch((err) => console.error(err));

        // Load milestones
        setMilestonesLoading(true);
        fetch(`http://localhost:5000/api/milestones?projectId=${selectedProjectId}`, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(async (res) => {
                if (!res.ok) return [];
                return res.json();
            })
            .then((data) => {
                setMilestones(data || []);
                setMilestonesLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setMilestonesLoading(false);
            });
    }, [selectedProjectId]);

    useEffect(() => {
        if (selectedProject) {
            setEditProgress(selectedProject.overall_progress || 0);
            setProjectStatus(selectedProject.status || "Pending");
        }
    }, [selectedProject]);

    const handleSaveProject = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("token");
        if (!token || !selectedProject) return;

        setSavingProject(true);
        try {
            const res = await fetch(`http://localhost:5000/api/manager/projects/${selectedProject.project_id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ overallProgress: Number(editProgress) }),
            });

            if (!res.ok) {
                const errorText = await res.text();
                throw new Error(errorText || "Failed to update project");
            }

            setProjects((prev) =>
                prev.map((p) =>
                    p.project_id === selectedProject.project_id ? { ...p, overall_progress: Number(editProgress) } : p
                )
            );
            alert("Project progress updated successfully!");
        } catch (err) {
            alert(err.message || "Could not update project");
        } finally {
            setSavingProject(false);
        }
    };

    const handleStatusChange = async () => {
        const token = localStorage.getItem("token");
        if (!token || !selectedProject) return;

        setSavingStatus(true);
        try {
            const res = await fetch(`http://localhost:5000/api/manager/projects/${selectedProject.project_id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ status: projectStatus }),
            });

            if (!res.ok) {
                const errorText = await res.text();
                throw new Error(errorText || "Failed to update status");
            }

            setProjects((prev) =>
                prev.map((p) =>
                    p.project_id === selectedProject.project_id ? { ...p, status: projectStatus } : p
                )
            );
            alert(`Project status changed to ${projectStatus}!`);
        } catch (err) {
            alert(err.message || "Could not update status");
        } finally {
            setSavingStatus(false);
        }
    };

    const handleSendQuickUpdate = async () => {
        const token = localStorage.getItem("token");
        if (!token || !selectedProject || !clientUpdateMsg.trim()) return;

        try {
            const res = await fetch(`http://localhost:5000/api/projects/${selectedProject.project_id}/updates`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    title: `Project Update: ${selectedProject.project_name}`,
                    message: clientUpdateMsg,
                    progress_percentage: selectedProject.overall_progress || 0,
                    update_type: "status",
                }),
            });

            if (!res.ok) throw new Error("Failed to send update");

            alert("Update sent to client successfully!");
            setClientUpdateMsg("");
            setShowClientUpdate(false);
        } catch (err) {
            alert(err.message || "Could not send update");
        }
    };

    const handleToggleDeveloper = (devId) => {
        setAssignedDeveloperIds((prev) =>
            prev.includes(devId) ? prev.filter((id) => id !== devId) : [...prev, devId]
        );
    };

    const handleSaveDevelopers = async () => {
        const token = localStorage.getItem("token");
        if (!token || !selectedProject) return;

        setSavingDevelopers(true);
        try {
            const res = await fetch(`http://localhost:5000/api/manager/projects/${selectedProject.project_id}/developers`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ developerIds: assignedDeveloperIds }),
            });

            if (!res.ok) throw new Error("Failed to assign developers");
            alert("Developers assigned successfully!");
        } catch (err) {
            alert(err.message || "Could not assign developers");
        } finally {
            setSavingDevelopers(false);
        }
    };

    const handleCreateMilestone = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("token");
        if (!token || !selectedProject || !newMilestoneTitle.trim()) return;

        setSavingMilestone(true);
        try {
            const res = await fetch("http://localhost:5000/api/milestones", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    projectId: selectedProject.project_id,
                    title: newMilestoneTitle,
                    dueDate: newMilestoneDueDate || null,
                    status: newMilestoneStatus,
                    progress: Number(newMilestoneProgress),
                    description: newMilestoneDescription || null,
                }),
            });

            if (!res.ok) throw new Error("Failed to create milestone");

            const data = await res.json();
            setMilestones((prev) => [...prev, data.milestone]);
            setNewMilestoneTitle("");
            setNewMilestoneDueDate("");
            setNewMilestoneStatus("Not Started");
            setNewMilestoneProgress("0");
            setNewMilestoneDescription("");
            alert("Milestone created successfully!");
        } catch (err) {
            alert(err.message || "Could not create milestone");
        } finally {
            setSavingMilestone(false);
        }
    };

    return (
        <div className="space-y-4">
            <motion.section
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <div>
                    <h1 className="text-xl md:text-2xl font-semibold text-slate-900">Project Management</h1>
                    <p className="text-xs text-slate-500 mt-1">
                        Manage projects, assign team members, and track progress with milestones.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">All Status</option>
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                    </select>
                </div>
            </motion.section>

            <motion.section
                className="grid gap-4 lg:grid-cols-[380px,1fr]"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.05 }}
            >
                {/* Project list sidebar */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
                    <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">Projects</p>
                        <span className="text-[10px] uppercase tracking-[0.18em] text-slate-400">
                            {filteredProjects.length} of {projects.length}
                        </span>
                    </div>

                    {projectsLoading && <p className="text-[11px] text-slate-500">Loading...</p>}
                    {!projectsLoading && filteredProjects.length === 0 && (
                        <p className="text-[11px] text-slate-500">No projects found.</p>
                    )}

                    {!projectsLoading && filteredProjects.length > 0 && (
                        <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
                            {filteredProjects.map((p) => {
                                const active = p.project_id === selectedProjectId;
                                return (
                                    <button
                                        key={p.project_id}
                                        type="button"
                                        onClick={() => {
                                            setSelectedProjectId(p.project_id);
                                        }}
                                        className={`w-full text-left rounded-xl border px-3 py-3 text-xs transition-all hover:shadow-md
                      ${active ? "border-black bg-black text-white shadow-md" : "border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300"}`}
                                    >
                                        <div className="space-y-2">
                                            <div>
                                                <p className={`font-semibold text-sm ${active ? "text-white" : "text-slate-900"}`}>
                                                    {p.project_name}
                                                </p>
                                                <p className={`text-[11px] mt-0.5 ${active ? "text-slate-200" : "text-slate-500"}`}>
                                                    {p.client_name || p.client_email}
                                                </p>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em]
                          ${active ? "bg-white/20 border-white/30 text-white" : "bg-slate-100 border-slate-300 text-slate-700"}`}>
                                                    {p.status}
                                                </span>
                                                <span className={`text-[10px] font-semibold ${active ? "text-white" : "text-slate-600"}`}>
                                                    {p.overall_progress || 0}%
                                                </span>
                                            </div>
                                            <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                                                <div
                                                    className={`h-full transition-all ${active ? "bg-emerald-400" : "bg-blue-500"}`}
                                                    style={{ width: `${p.overall_progress || 0}%` }}
                                                />
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Project details panel */}
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm">
                    {!selectedProject ? (
                        <div className="p-8 text-center">
                            <p className="text-sm text-slate-500">Select a project to view details</p>
                        </div>
                    ) : (
                        <>
                            {/* Project header */}
                            <div className="border-b border-slate-200 p-5">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <h2 className="text-lg font-bold text-slate-900">{selectedProject.project_name}</h2>
                                        <p className="text-xs text-slate-500 mt-1">
                                            Client: {selectedProject.client_name || selectedProject.client_email}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <span className={`inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]
                      ${selectedProject.status === "Completed" ? "bg-emerald-50 border-emerald-300 text-emerald-700" :
                                                selectedProject.status === "In Progress" ? "bg-blue-50 border-blue-300 text-blue-700" :
                                                    "bg-slate-50 border-slate-300 text-slate-700"}`}>
                                            {selectedProject.status}
                                        </span>
                                        <p className="text-xs text-slate-500 mt-2">
                                            Due: {selectedProject.due_date || "Not set"}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 grid grid-cols-4 gap-3">
                                    <div className="rounded-lg bg-slate-50 px-3 py-2">
                                        <p className="text-[10px] text-slate-500">Progress</p>
                                        <p className="text-lg font-bold text-slate-900 mt-0.5">{selectedProject.overall_progress || 0}%</p>
                                    </div>
                                    <div className="rounded-lg bg-slate-50 px-3 py-2">
                                        <p className="text-[10px] text-slate-500">Budget</p>
                                        <p className="text-lg font-bold text-slate-900 mt-0.5">
                                            ${selectedProject.payment_amount || "0"}
                                        </p>
                                    </div>
                                    <div className="rounded-lg bg-slate-50 px-3 py-2">
                                        <p className="text-[10px] text-slate-500">Type</p>
                                        <p className="text-sm font-semibold text-slate-900 mt-0.5 truncate">
                                            {selectedProject.project_type || "N/A"}
                                        </p>
                                    </div>
                                    <div className="rounded-lg bg-slate-50 px-3 py-2">
                                        <p className="text-[10px] text-slate-500">Team Size</p>
                                        <p className="text-lg font-bold text-slate-900 mt-0.5">
                                            {assignedDeveloperIds.length}/{selectedProject.developers_required || "?"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Tabs */}
                            <div className="border-b border-slate-200 px-5">
                                <div className="flex gap-1">
                                    <button
                                        onClick={() => setActiveTab("overview")}
                                        className={`px-4 py-3 text-xs font-semibold transition-colors border-b-2 ${activeTab === "overview"
                                            ? "border-black text-slate-900"
                                            : "border-transparent text-slate-500 hover:text-slate-700"
                                            }`}
                                    >
                                        Overview
                                    </button>
                                    <button
                                        onClick={() => setActiveTab("team")}
                                        className={`px-4 py-3 text-xs font-semibold transition-colors border-b-2 ${activeTab === "team"
                                            ? "border-black text-slate-900"
                                            : "border-transparent text-slate-500 hover:text-slate-700"
                                            }`}
                                    >
                                        Team ({assignedDeveloperIds.length})
                                    </button>
                                    <button
                                        onClick={() => setActiveTab("milestones")}
                                        className={`px-4 py-3 text-xs font-semibold transition-colors border-b-2 ${activeTab === "milestones"
                                            ? "border-black text-slate-900"
                                            : "border-transparent text-slate-500 hover:text-slate-700"
                                            }`}
                                    >
                                        Milestones ({milestones.length})
                                    </button>
                                    <button
                                        onClick={() => setActiveTab("documents")}
                                        className={`px-4 py-3 text-xs font-semibold transition-colors border-b-2 ${activeTab === "documents"
                                            ? "border-black text-slate-900"
                                            : "border-transparent text-slate-500 hover:text-slate-700"
                                            }`}
                                    >
                                        Documents
                                    </button>
                                </div>
                            </div>

                            {/* Tab content */}
                            <div className="p-5 max-h-[500px] overflow-y-auto">
                                {activeTab === "overview" && (
                                    <div className="space-y-4">
                                        <div>
                                            <h3 className="text-sm font-semibold text-slate-900 mb-3">Update Progress</h3>
                                            <form onSubmit={handleSaveProject} className="space-y-3">
                                                <div>
                                                    <label className="block mb-2 font-semibold text-slate-700 text-xs">
                                                        Overall Progress: {editProgress}%
                                                    </label>
                                                    <input
                                                        type="range"
                                                        min="0"
                                                        max="100"
                                                        value={editProgress}
                                                        onChange={(e) => setEditProgress(e.target.value)}
                                                        className="w-full h-2 rounded-full"
                                                    />
                                                    <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                                                        <span>0%</span>
                                                        <span>50%</span>
                                                        <span>100%</span>
                                                    </div>
                                                </div>
                                                <button
                                                    type="submit"
                                                    disabled={savingProject}
                                                    className="rounded-full bg-black px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-900 disabled:opacity-60 transition-colors"
                                                >
                                                    {savingProject ? "Saving..." : "Update Progress"}
                                                </button>
                                            </form>
                                        </div>

                                        {/* Project Status Management */}
                                        <div className="border-t border-slate-200 pt-4">
                                            <h3 className="text-sm font-semibold text-slate-900 mb-3">Update Project Status</h3>
                                            <div className="flex gap-3">
                                                <select
                                                    value={projectStatus}
                                                    onChange={(e) => setProjectStatus(e.target.value)}
                                                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                >
                                                    <option value="Pending">Pending</option>
                                                    <option value="Approved">Approved</option>
                                                    <option value="In Progress">In Progress</option>
                                                    <option value="Review">Under Review</option>
                                                    <option value="Completed">Completed</option>
                                                </select>
                                                <button
                                                    type="button"
                                                    onClick={handleStatusChange}
                                                    disabled={savingStatus || projectStatus === selectedProject.status}
                                                    className="rounded-full bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
                                                >
                                                    {savingStatus ? "Saving..." : "Update Status"}
                                                </button>
                                            </div>
                                        </div>

                                        {/* Quick Client Notification */}
                                        <div className="border-t border-slate-200 pt-4">
                                            <h3 className="text-sm font-semibold text-slate-900 mb-3">Notify Client</h3>
                                            {!showClientUpdate ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setShowClientUpdate(true)}
                                                    className="w-full p-3 rounded-lg border-2 border-dashed border-slate-300 text-slate-600 hover:border-blue-400 hover:text-blue-600 text-sm font-semibold transition-colors"
                                                >
                                                    + Send Update to Client
                                                </button>
                                            ) : (
                                                <div className="space-y-3">
                                                    <textarea
                                                        rows={3}
                                                        value={clientUpdateMsg}
                                                        onChange={(e) => setClientUpdateMsg(e.target.value)}
                                                        placeholder="Enter update message for the client..."
                                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                    />
                                                    <div className="flex gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={handleSendQuickUpdate}
                                                            disabled={!clientUpdateMsg.trim()}
                                                            className="px-4 py-2 bg-black text-white rounded-lg text-xs font-semibold hover:bg-slate-900 disabled:opacity-50 transition-colors"
                                                        >
                                                            Send Update
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setShowClientUpdate(false);
                                                                setClientUpdateMsg("");
                                                            }}
                                                            className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {selectedProject.short_description && (
                                            <div className="border-t border-slate-200 pt-4">
                                                <h3 className="text-sm font-semibold text-slate-900 mb-2">Description</h3>
                                                <p className="text-xs text-slate-600 leading-relaxed">
                                                    {selectedProject.short_description}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeTab === "team" && (
                                    <div className="space-y-4">
                                        <div>
                                            <h3 className="text-sm font-semibold text-slate-900 mb-3">Assign Developers</h3>
                                            {developersLoading && <p className="text-xs text-slate-500">Loading developers...</p>}
                                            {!developersLoading && allDevelopers.length === 0 && (
                                                <p className="text-xs text-slate-500">No developers available.</p>
                                            )}
                                            {!developersLoading && allDevelopers.length > 0 && (
                                                <div className="space-y-2 max-h-80 overflow-y-auto">
                                                    {allDevelopers.map((dev) => {
                                                        const checked = assignedDeveloperIds.includes(dev.id);
                                                        return (
                                                            <label
                                                                key={dev.id}
                                                                className={`flex items-center gap-3 rounded-lg border px-4 py-3 cursor-pointer transition-all
                                  ${checked ? "border-black bg-black text-white" : "border-slate-200 hover:bg-slate-50"}`}
                                                            >
                                                                <input
                                                                    type="checkbox"
                                                                    className="h-4 w-4"
                                                                    checked={checked}
                                                                    onChange={() => handleToggleDeveloper(dev.id)}
                                                                />
                                                                <div className="flex-1">
                                                                    <p className={`font-semibold text-sm ${checked ? "text-white" : "text-slate-900"}`}>
                                                                        {dev.name || dev.email}
                                                                    </p>
                                                                    <p className={`text-xs ${checked ? "text-slate-200" : "text-slate-500"}`}>
                                                                        {dev.email}
                                                                    </p>
                                                                </div>
                                                            </label>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                            <p className="text-[10px] text-slate-500 mt-3">
                                                Required: {selectedProject.developers_required || "Any"} developer(s)
                                            </p>
                                            <button
                                                type="button"
                                                disabled={savingDevelopers}
                                                onClick={handleSaveDevelopers}
                                                className="mt-4 rounded-full bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
                                            >
                                                {savingDevelopers ? "Saving..." : "Save Team Assignment"}
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {activeTab === "milestones" && (
                                    <div className="space-y-4">
                                        <div>
                                            <h3 className="text-sm font-semibold text-slate-900 mb-3">Project Milestones</h3>
                                            {milestonesLoading && <p className="text-xs text-slate-500">Loading...</p>}
                                            {!milestonesLoading && milestones.length === 0 && (
                                                <p className="text-xs text-slate-500">No milestones yet. Create one below.</p>
                                            )}
                                            {!milestonesLoading && milestones.length > 0 && (
                                                <div className="space-y-3 mb-6">
                                                    {milestones.map((m) => (
                                                        <div key={m.milestone_id} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                                                            <div className="flex items-start justify-between mb-2">
                                                                <div className="flex-1">
                                                                    <p className="font-semibold text-sm text-slate-900">{m.title}</p>
                                                                    {m.description && (
                                                                        <p className="text-xs text-slate-600 mt-1">{m.description}</p>
                                                                    )}
                                                                </div>
                                                                <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.16em]
                                  ${m.status === "Completed" ? "bg-emerald-50 border-emerald-300 text-emerald-700" :
                                                                        m.status === "In Progress" ? "bg-blue-50 border-blue-300 text-blue-700" :
                                                                            "bg-slate-100 border-slate-300 text-slate-600"}`}>
                                                                    {m.status}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-3 mt-3">
                                                                <div className="flex-1 h-2 rounded-full bg-white overflow-hidden">
                                                                    <div
                                                                        className="h-full bg-gradient-to-r from-blue-500 to-emerald-500"
                                                                        style={{ width: `${m.progress || 0}%` }}
                                                                    />
                                                                </div>
                                                                <span className="text-xs font-semibold text-slate-700 w-12 text-right">
                                                                    {m.progress || 0}%
                                                                </span>
                                                            </div>
                                                            {m.due_date && (
                                                                <p className="text-[10px] text-slate-500 mt-2">Due: {m.due_date}</p>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="border-t border-slate-200 pt-4">
                                            <h3 className="text-sm font-semibold text-slate-900 mb-3">Add New Milestone</h3>
                                            <form onSubmit={handleCreateMilestone} className="space-y-3">
                                                <input
                                                    type="text"
                                                    value={newMilestoneTitle}
                                                    onChange={(e) => setNewMilestoneTitle(e.target.value)}
                                                    placeholder="Milestone title"
                                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                                <div className="grid grid-cols-2 gap-3">
                                                    <input
                                                        type="date"
                                                        value={newMilestoneDueDate}
                                                        onChange={(e) => setNewMilestoneDueDate(e.target.value)}
                                                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                    />
                                                    <select
                                                        value={newMilestoneStatus}
                                                        onChange={(e) => setNewMilestoneStatus(e.target.value)}
                                                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                    >
                                                        <option value="Not Started">Not Started</option>
                                                        <option value="In Progress">In Progress</option>
                                                        <option value="Completed">Completed</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block mb-1 text-xs font-semibold text-slate-600">
                                                        Progress: {newMilestoneProgress}%
                                                    </label>
                                                    <input
                                                        type="range"
                                                        min="0"
                                                        max="100"
                                                        value={newMilestoneProgress}
                                                        onChange={(e) => setNewMilestoneProgress(e.target.value)}
                                                        className="w-full"
                                                    />
                                                </div>
                                                <textarea
                                                    rows={2}
                                                    value={newMilestoneDescription}
                                                    onChange={(e) => setNewMilestoneDescription(e.target.value)}
                                                    placeholder="Description (optional)"
                                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                />
                                                <button
                                                    type="submit"
                                                    disabled={savingMilestone}
                                                    className="rounded-full bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
                                                >
                                                    {savingMilestone ? "Creating..." : "Create Milestone"}
                                                </button>
                                            </form>
                                        </div>
                                    </div>
                                )}

                                {activeTab === "documents" && (
                                    <ProjectDocumentsTab projectId={selectedProjectId} userRole="manager" />
                                )}
                            </div>
                        </>
                    )}
                </div>
            </motion.section >
        </div >
    );
}
