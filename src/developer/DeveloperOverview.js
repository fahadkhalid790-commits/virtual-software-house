import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { HiFolder, HiBolt, HiCheckCircle, HiFlag, HiClipboardDocumentList, HiLightBulb } from "react-icons/hi2";

export default function DeveloperOverview() {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const token = window.localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }

        fetch("http://localhost:5000/api/developer/overview", {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(async (res) => {
                if (!res.ok) {
                    if (res.status === 401 || res.status === 403) {
                        window.localStorage.removeItem("token");
                        navigate("/login");
                        throw new Error("Unauthorized");
                    }
                    throw new Error("Failed to load dashboard");
                }
                return res.json();
            })
            .then((data) => {
                setStats(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error loading developer overview:", err);
                setError("Failed to load dashboard data");
                setLoading(false);
            });
    }, [navigate]);

    if (loading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="text-center">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
                    <p className="mt-2 text-sm text-slate-600">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
                <p className="text-sm font-semibold text-red-900">{error}</p>
            </div>
        );
    }

    const {
        totalAssigned = 0,
        inProgress = 0,
        completed = 0,
        upcomingMilestones = 0,
    } = stats || {};

    return (
        <div className="space-y-4">
            <motion.section
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <div>
                    <h1 className="text-xl md:text-2xl font-semibold text-slate-900">Developer Dashboard</h1>
                    <p className="text-xs text-slate-500 mt-1">
                        Track your assigned projects and milestones all in one place.
                    </p>
                </div>
            </motion.section>

            <motion.section
                className="grid gap-4 md:grid-cols-4"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.05 }}
            >
                <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-600">Assigned Projects</p>
                            <p className="text-3xl font-bold text-slate-900 mt-2">{totalAssigned}</p>
                        </div>
                        <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center">
                            <HiFolder className="text-2xl text-slate-600" />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-600">In Progress</p>
                            <p className="text-3xl font-bold text-blue-600 mt-2">{inProgress}</p>
                        </div>
                        <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                            <HiBolt className="text-2xl text-blue-600" />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-600">Completed</p>
                            <p className="text-3xl font-bold text-emerald-600 mt-2">{completed}</p>
                        </div>
                        <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center">
                            <HiCheckCircle className="text-2xl text-emerald-600" />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-slate-600">Upcoming Milestones</p>
                            <p className="text-3xl font-bold text-amber-600 mt-2">{upcomingMilestones}</p>
                        </div>
                        <div className="h-12 w-12 rounded-full bg-amber-100 flex items-center justify-center">
                            <HiFlag className="text-2xl text-amber-600" />
                        </div>
                    </div>
                </div>
            </motion.section>

            <motion.section
                className="grid gap-4 md:grid-cols-2"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
            >
                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <h2 className="text-sm font-semibold text-slate-900 mb-4">Project Overview</h2>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-600">Assigned</span>
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-32 rounded-full bg-slate-100 overflow-hidden">
                                    <div className="h-full bg-slate-500" style={{ width: totalAssigned > 0 ? '100%' : '0%' }} />
                                </div>
                                <span className="text-xs font-semibold text-slate-900 w-8 text-right">{totalAssigned}</span>
                            </div>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-600">In Progress</span>
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-32 rounded-full bg-blue-100 overflow-hidden">
                                    <div className="h-full bg-blue-500" style={{ width: totalAssigned > 0 ? `${(inProgress / totalAssigned) * 100}%` : '0%' }} />
                                </div>
                                <span className="text-xs font-semibold text-blue-900 w-8 text-right">{inProgress}</span>
                            </div>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-600">Completed</span>
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-32 rounded-full bg-emerald-100 overflow-hidden">
                                    <div className="h-full bg-emerald-500" style={{ width: totalAssigned > 0 ? `${(completed / totalAssigned) * 100}%` : '0%' }} />
                                </div>
                                <span className="text-xs font-semibold text-emerald-900 w-8 text-right">{completed}</span>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={() => navigate("/developer/projects")}
                        className="w-full mt-4 rounded-full bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-slate-900 transition-colors"
                    >
                        View All Projects →
                    </button>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
                    <h2 className="text-sm font-semibold text-slate-900 mb-4">Upcoming Milestones</h2>
                    <div className="text-center py-4">
                        <p className="text-4xl font-bold text-amber-600">{upcomingMilestones}</p>
                        <p className="text-xs text-slate-500 mt-1">Due within the next 7 days</p>
                    </div>
                    <button
                        onClick={() => navigate("/developer/projects")}
                        className="w-full mt-4 rounded-full bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700 transition-colors"
                    >
                        View Projects →
                    </button>
                </div>
            </motion.section>

            <motion.section
                className="grid gap-4 md:grid-cols-2"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.15 }}
            >
                <div className="rounded-xl bg-purple-50 border border-purple-200 p-4">
                    <p className="text-sm font-semibold text-purple-900 mb-2 flex items-center gap-2">
                        <HiClipboardDocumentList className="text-lg" /> Quick Actions
                    </p>
                    <div className="space-y-2">
                        <button
                            onClick={() => navigate("/developer/tasks")}
                            className="w-full text-left rounded-lg bg-white border border-purple-200 px-3 py-2 text-xs text-purple-900 hover:bg-purple-100 transition-colors"
                        >
                            → Manage Tasks
                        </button>
                        <button
                            onClick={() => navigate("/developer/projects")}
                            className="w-full text-left rounded-lg bg-white border border-purple-200 px-3 py-2 text-xs text-purple-900 hover:bg-purple-100 transition-colors"
                        >
                            → View Projects
                        </button>
                        <button
                            onClick={() => navigate("/developer/messages")}
                            className="w-full text-left rounded-lg bg-white border border-purple-200 px-3 py-2 text-xs text-purple-900 hover:bg-purple-100 transition-colors"
                        >
                            → Check Messages
                        </button>
                    </div>
                </div>

                <div className="rounded-xl bg-blue-50 border border-blue-200 p-4">
                    <p className="text-sm font-semibold text-blue-900 mb-2 flex items-center gap-2">
                        <HiLightBulb className="text-lg" /> Developer Tips
                    </p>
                    <ul className="text-xs text-blue-700 space-y-1">
                        <li>• Update milestone progress as you work</li>
                        <li>• Keep project milestones on track</li>
                        <li>• Check messages for team updates</li>
                        <li>• Review project requirements regularly</li>
                    </ul>
                </div>
            </motion.section>
        </div>
    );
}
