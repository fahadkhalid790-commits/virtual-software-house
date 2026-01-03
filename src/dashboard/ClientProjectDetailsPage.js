import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";

export default function ClientProjectDetailsPage() {
    const { id } = useParams();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");

    useEffect(() => {
        const token = localStorage.getItem("token");
        fetch(`http://localhost:5000/api/projects/${id}/details`, {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => {
                setProject(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error:", err);
                setLoading(false);
            });
    }, [id]);

    if (loading) return <div className="p-8 text-center">Loading project details...</div>;
    if (!project) return <div className="p-8 text-center">Project not found.</div>;

    const milestones = project.milestones || [];
    const files = project.files || [];
    const invoices = project.invoices || [];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <Link to="/dashboard/projects" className="text-slate-400 hover:text-slate-600 text-sm">&larr; Back</Link>
                        <span className="text-slate-300">|</span>
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">{project.status}</span>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">{project.project_name}</h1>
                    <p className="text-sm text-slate-500">{project.short_description}</p>
                </div>
                <div className="text-right">
                    <div className="text-3xl font-bold text-slate-800">{project.overall_progress || 0}%</div>
                    <p className="text-xs text-slate-500 uppercase tracking-widest">Completion</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-slate-200 flex gap-6">
                {["overview", "files", "invoices"].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`pb-3 text-sm font-medium capitalize transition-colors border-b-2 ${activeTab === tab ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="min-h-[300px]">
                {activeTab === "overview" && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">

                        {/* Timeline / Milestones */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-6">
                            <h3 className="text-lg font-bold text-slate-800 mb-4">Milestones & Timeline</h3>
                            {milestones.length === 0 ? (
                                <p className="text-slate-500 text-sm">No milestones set yet.</p>
                            ) : (
                                <div className="relative border-l-2 border-slate-100 ml-3 space-y-8 py-2">
                                    {milestones.map((m, idx) => (
                                        <div key={m.milestone_id} className="relative pl-8">
                                            <span className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white ${m.status === 'Completed' ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h4 className="font-semibold text-slate-900">{m.title}</h4>
                                                    <p className="text-sm text-slate-500 mt-1">{m.description}</p>
                                                </div>
                                                <div className="text-right">
                                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${m.status === 'Completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>{m.status}</span>
                                                    <p className="text-xs text-slate-400 mt-1">{m.due_date ? new Date(m.due_date).toLocaleDateString() : "No Date"}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100">
                            <h3 className="text-sm font-bold text-blue-900 mb-2">Project Brief</h3>
                            <p className="text-sm text-blue-800/80 leading-relaxed">{project.description || project.full_description || "No specific details provided."}</p>
                        </div>
                    </motion.div>
                )}

                {activeTab === "files" && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                                <h3 className="font-bold text-slate-800">Project Files</h3>
                                <button className="text-xs bg-black text-white px-3 py-1.5 rounded-lg hover:bg-slate-800">Upload File</button>
                            </div>
                            {files.length === 0 ? (
                                <div className="p-8 text-center text-slate-500 text-sm">No files uploaded yet.</div>
                            ) : (
                                <table className="w-full text-sm text-left">
                                    <thead className="text-xs text-slate-500 uppercase bg-slate-50">
                                        <tr>
                                            <th className="px-6 py-3">File Name</th>
                                            <th className="px-6 py-3">Type</th>
                                            <th className="px-6 py-3">Uploaded</th>
                                            <th className="px-6 py-3 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {files.map(f => (
                                            <tr key={f.file_id} className="hover:bg-slate-50">
                                                <td className="px-6 py-3 font-medium text-slate-900">{f.file_name}</td>
                                                <td className="px-6 py-3 text-slate-500">{f.file_type || "Unknown"}</td>
                                                <td className="px-6 py-3 text-slate-500">{new Date(f.uploaded_at).toLocaleDateString()}</td>
                                                <td className="px-6 py-3 text-right">
                                                    <a href={f.file_path} download className="text-blue-600 hover:underline">Download</a>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </motion.div>
                )}

                {activeTab === "invoices" && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                                <h3 className="font-bold text-slate-800">Invoices</h3>
                            </div>
                            {invoices.length === 0 ? (
                                <div className="p-8 text-center text-slate-500 text-sm">No invoices for this project.</div>
                            ) : (
                                <div className="divide-y divide-slate-100">
                                    {invoices.map(inv => (
                                        <div key={inv.invoice_id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50">
                                            <div>
                                                <p className="font-bold text-slate-900">Invoice #{inv.invoice_id}</p>
                                                <p className="text-xs text-slate-500">Issued: {new Date(inv.issued_date).toLocaleDateString()}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-slate-900">${inv.amount}</p>
                                                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{inv.status}</span>
                                            </div>
                                            <div>
                                                <button className="text-sm bg-white border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg hover:border-slate-300">View PDF</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
