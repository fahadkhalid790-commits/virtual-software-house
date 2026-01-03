import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { pageTransition, listContainer, listItem, buttonTap, cardHover } from "../utils/animations";

export default function ClientProjectsPage() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) return navigate("/login");

        fetch("http://localhost:5000/api/projects", {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => {
                setProjects(data || []);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error fetching projects:", err);
                setLoading(false);
            });
    }, [navigate]);

    if (loading) {
        return (
            <div className="space-y-4">
                {[1, 2, 3].map(i => (
                    <div key={i} className="bg-white rounded-2xl p-6 border border-slate-200 animate-pulse">
                        <div className="h-6 bg-slate-200 rounded w-1/3 mb-4"></div>
                        <div className="h-4 bg-slate-100 rounded w-2/3"></div>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <motion.div {...pageTransition} className="space-y-6">
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="flex justify-between items-center"
            >
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">My Projects</h1>
                    <p className="text-slate-500 text-sm">Track progress, view files, and manage invoices.</p>
                </div>
                <motion.div {...buttonTap}>
                    <Link
                        to="/dashboard/submit"
                        className="px-4 py-2 bg-gradient-to-r from-black to-slate-800 text-white text-sm font-semibold rounded-xl hover:shadow-lg transition-all shadow-sm"
                    >
                        + New Project
                    </Link>
                </motion.div>
            </motion.div>

            <AnimatePresence mode="wait">
                {projects.length === 0 ? (
                    <motion.div
                        key="empty"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="text-center py-20 bg-white rounded-2xl border border-slate-200 border-dashed"
                    >
                        <svg className="w-16 h-16 mx-auto text-slate-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                        </svg>
                        <p className="text-slate-400 mb-2">No projects found.</p>
                        <Link to="/dashboard/submit" className="text-blue-600 font-medium text-sm hover:underline">Start a new project</Link>
                    </motion.div>
                ) : (
                    <motion.div
                        key="list"
                        variants={listContainer}
                        initial="hidden"
                        animate="show"
                        className="grid gap-4"
                    >
                        {projects.map((project, index) => (
                            <motion.div
                                key={project.project_id || project.id}
                                variants={listItem}
                                initial="rest"
                                whileHover="hover"
                                whileTap="tap"
                                custom={index}
                                className="group bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-lg hover:border-blue-300 transition-all cursor-pointer overflow-hidden relative"
                                onClick={() => navigate(`/dashboard/projects/${project.project_id || project.id}`)}
                            >
                                {/* Subtle gradient overlay on hover */}
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-50/0 to-purple-50/0 group-hover:from-blue-50/50 group-hover:to-purple-50/50 transition-all duration-500"></div>

                                <div className="flex justify-between items-start relative z-10">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors duration-200">
                                            {project.project_name || project.name}
                                        </h3>
                                        <p className="text-sm text-slate-500 mt-1 line-clamp-2">{project.short_description || "No description"}</p>

                                        <div className="flex gap-4 mt-4 text-xs font-medium text-slate-500">
                                            <span className="flex items-center gap-1.5">
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                                Due: {project.due_date || "TBD"}
                                            </span>
                                            <span className="flex items-center gap-1.5">
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                Budget: ${project.payment_amount || "0"}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="text-right ml-6">
                                        <motion.span
                                            whileHover={{ scale: 1.05 }}
                                            className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider 
                      ${project.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                                                    project.status === 'In Progress' ? 'bg-blue-100 text-blue-700' :
                                                        project.status === 'Approved' ? 'bg-indigo-100 text-indigo-700' :
                                                            'bg-amber-100 text-amber-700'}`}
                                        >
                                            {project.status || "Pending"}
                                        </motion.span>
                                        <div className="mt-3 w-32">
                                            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${project.overall_progress || 0}%` }}
                                                    transition={{ duration: 1, delay: index * 0.1 }}
                                                    className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
                                                ></motion.div>
                                            </div>
                                            <p className="text-[10px] text-slate-400 mt-1.5 font-medium">{project.overall_progress || 0}% Complete</p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
