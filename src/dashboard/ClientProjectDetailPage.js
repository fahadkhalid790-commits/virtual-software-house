import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

export default function ClientProjectDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        loadProjectDetails();
    }, [id]);

    const loadProjectDetails = () => {
        const token = localStorage.getItem("token");
        fetch(`http://localhost:5000/api/projects/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(async res => {
                if (!res.ok) {
                    const text = await res.text();
                    if (res.status === 403) {
                        throw new Error("You don't have permission to view this project.");
                    } else if (res.status === 404) {
                        throw new Error("Project not found.");
                    } else {
                        throw new Error(text || "Failed to load project details");
                    }
                }
                return res.json();
            })
            .then(data => {
                setProject(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error:", err);
                setProject(null);
                setLoading(false);
            });
    };

    const handleDeleteProject = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }

        setIsDeleting(true);

        try {
            const res = await fetch(`http://localhost:5000/api/projects/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || "Failed to delete project");
            }

            alert("Project deleted successfully!");
            navigate("/dashboard/projects");
        } catch (err) {
            console.error("Error deleting project:", err);
            alert(err.message || "Could not delete project. Please try again.");
        } finally {
            setIsDeleting(false);
            setShowDeleteModal(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading project details...</div>;
    if (!project) return (
        <div className="p-8 text-center">
            <p className="text-lg font-semibold text-red-600 mb-2">Unable to Load Project</p>
            <p className="text-sm text-slate-600 mb-4">
                This project may not exist or you may not have permission to view it.
            </p>
            <Link
                to="/dashboard/projects"
                className="inline-block text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline"
            >
                ← Back to Projects
            </Link>
        </div>
    );

    const milestones = project.milestones || [];
    const files = project.files || [];
    const canDelete = project.status === "Pending" || project.status === "Approved";

    return (
        <div className="space-y-4">
            {/* Header */}
            <motion.section
                className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                        <Link
                            to="/dashboard/projects"
                            className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1"
                        >
                            ← Back to Projects
                        </Link>
                    </div>
                    <h1 className="text-xl md:text-2xl font-semibold text-slate-900">{project.project_name}</h1>
                    <p className="text-xs text-slate-500 mt-1">{project.short_description}</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="text-right">
                        <div className="text-2xl font-bold text-slate-800">{project.overall_progress || 0}%</div>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">Progress</p>
                    </div>
                    <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full ${project.status === "Completed" ? "bg-emerald-100 text-emerald-700" :
                        project.status === "In Progress" ? "bg-blue-100 text-blue-700" :
                            project.status === "Pending" ? "bg-amber-100 text-amber-700" :
                                "bg-slate-100 text-slate-700"
                        }`}>
                        {project.status}
                    </span>
                </div>
            </motion.section>

            {/* Tabs */}
            <motion.section
                className="border-b border-slate-200"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
            >
                <div className="flex gap-6">
                    {["overview", "files", "milestones"].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`pb-3 text-sm font-medium capitalize transition-colors border-b-2 ${activeTab === tab
                                ? "border-blue-600 text-blue-600"
                                : "border-transparent text-slate-500 hover:text-slate-700"
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </motion.section>

            {/* Content */}
            <div className="min-h-[400px]">
                <AnimatePresence mode="wait">
                    {activeTab === "overview" && (
                        <motion.div
                            key="overview"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-4"
                        >
                            {/* Project Info */}
                            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6 space-y-4">
                                <h3 className="text-sm font-semibold text-slate-900">Project Information</h3>
                                <div className="grid md:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-xs font-semibold text-slate-600">Client</p>
                                        <p className="text-slate-900 mt-0.5">{project.client_name || "N/A"}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-slate-600">Project Type</p>
                                        <p className="text-slate-900 mt-0.5">{project.project_type || "N/A"}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-slate-600">Budget</p>
                                        <p className="text-slate-900 mt-0.5">${project.payment_amount || "0.00"}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-slate-600">Due Date</p>
                                        <p className="text-slate-900 mt-0.5">
                                            {project.due_date ? new Date(project.due_date).toLocaleDateString() : "Not set"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Description */}
                            <div className="rounded-2xl bg-blue-50/50 border border-blue-100 p-6">
                                <h3 className="text-sm font-semibold text-blue-900 mb-2">Project Description</h3>
                                <p className="text-sm text-blue-800/80 leading-relaxed">
                                    {project.description || project.full_description || "No description provided."}
                                </p>
                            </div>

                            {/* Delete Button */}
                            {canDelete && (
                                <div className="rounded-2xl bg-red-50/50 border border-red-200 p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="text-sm font-semibold text-red-900">Delete Project</h3>
                                            <p className="text-xs text-red-700 mt-0.5">
                                                Permanently delete this project. This action cannot be undone.
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => setShowDeleteModal(true)}
                                            className="rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 transition-colors"
                                        >
                                            Delete Project
                                        </button>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}

                    {activeTab === "files" && (
                        <motion.div
                            key="files"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                        >
                            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                                    <h3 className="text-sm font-semibold text-slate-900">Project Files</h3>
                                </div>
                                {files.length === 0 ? (
                                    <div className="p-8 text-center text-slate-500 text-sm">
                                        No files uploaded yet.
                                    </div>
                                ) : (
                                    <div className="divide-y divide-slate-100">
                                        {files.map(f => (
                                            <div key={f.file_id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50">
                                                <div>
                                                    <p className="text-sm font-medium text-slate-900">{f.file_name}</p>
                                                    <p className="text-xs text-slate-500">
                                                        Uploaded {new Date(f.uploaded_at).toLocaleDateString()}
                                                    </p>
                                                </div>
                                                <a
                                                    href={f.file_path}
                                                    download
                                                    className="text-xs bg-black text-white px-3 py-1.5 rounded-lg hover:bg-slate-800"
                                                >
                                                    Download
                                                </a>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}

                    {activeTab === "milestones" && (
                        <motion.div
                            key="milestones"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                        >
                            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                                <h3 className="text-sm font-semibold text-slate-900 mb-4">Milestones & Timeline</h3>
                                {milestones.length === 0 ? (
                                    <p className="text-slate-500 text-sm">No milestones set yet.</p>
                                ) : (
                                    <div className="relative border-l-2 border-slate-100 ml-3 space-y-6 py-2">
                                        {milestones.map((m, idx) => (
                                            <div key={m.milestone_id} className="relative pl-8">
                                                <span className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white ${m.status === 'Completed' ? 'bg-emerald-500' :
                                                    m.status === 'In Progress' ? 'bg-blue-500' :
                                                        'bg-slate-300'
                                                    }`}></span>
                                                <div>
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div className="flex-1">
                                                            <h4 className="font-semibold text-slate-900 text-sm">{m.title}</h4>
                                                            <p className="text-xs text-slate-500 mt-1">{m.description}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${m.status === 'Completed' ? 'bg-emerald-50 text-emerald-600' :
                                                                m.status === 'In Progress' ? 'bg-blue-50 text-blue-600' :
                                                                    'bg-slate-100 text-slate-500'
                                                                }`}>
                                                                {m.status}
                                                            </span>
                                                            <p className="text-[10px] text-slate-400 mt-1">
                                                                {m.due_date ? new Date(m.due_date).toLocaleDateString() : "No Date"}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Delete Confirmation Modal */}
            <AnimatePresence>
                {showDeleteModal && (
                    <motion.div
                        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowDeleteModal(false)}
                    >
                        <motion.div
                            className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h3 className="text-lg font-bold text-slate-900 mb-2">Delete Project?</h3>
                            <p className="text-sm text-slate-600 mb-6">
                                Are you sure you want to delete "<strong>{project.project_name}</strong>"?
                                This action cannot be undone.
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={handleDeleteProject}
                                    disabled={isDeleting}
                                    className="flex-1 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                                >
                                    {isDeleting ? "Deleting..." : "Delete Project"}
                                </button>
                                <button
                                    onClick={() => setShowDeleteModal(false)}
                                    disabled={isDeleting}
                                    className="flex-1 rounded-full bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-300 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
