import React, { useState } from "react";
import { motion } from "framer-motion";

export default function DeveloperTimesheetPage() {
    const [timeLogs, setTimeLogs] = useState([
        { id: 1, date: "2025-01-01", project: "E-commerce Platform", hours: 8, task: "Frontend development", status: "Approved" },
        { id: 2, date: "2025-01-02", project: "Mobile App", hours: 6, task: "Bug fixes", status: "Pending" },
        { id: 3, date: "2025-01-03", project: "E-commerce Platform", hours: 7.5, task: "API integration", status: "Approved" },
    ]);

    const [newLog, setNewLog] = useState({ date: new Date().toISOString().split('T')[0], project: "", hours: "", task: "" });
    const [showAddForm, setShowAddForm] = useState(false);

    const handleAddLog = (e) => {
        e.preventDefault();
        if (!newLog.project || !newLog.hours || !newLog.task) {
            alert("Please fill all required fields");
            return;
        }

        const log = {
            id: Math.max(...timeLogs.map(l => l.id)) + 1,
            ...newLog,
            hours: parseFloat(newLog.hours),
            status: "Pending"
        };
        setTimeLogs([log, ...timeLogs]);
        setNewLog({ date: new Date().toISOString().split('T')[0], project: "", hours: "", task: "" });
        setShowAddForm(false);
    };

    const totalHours = timeLogs.reduce((sum, log) => sum + log.hours, 0);
    const thisWeekHours = timeLogs
        .filter(log => {
            const logDate = new Date(log.date);
            const today = new Date();
            const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
            return logDate >= weekStart;
        })
        .reduce((sum, log) => sum + log.hours, 0);

    return (
        <div className="space-y-4">
            <motion.section
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <div>
                    <h1 className="text-xl md:text-2xl font-semibold text-slate-900">Timesheet</h1>
                    <p className="text-xs text-slate-500 mt-1">
                        Log your work hours and track time spent on projects.
                    </p>
                </div>
                <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="rounded-full bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-slate-900 transition-colors"
                >
                    {showAddForm ? "Cancel" : "+ Log Time"}
                </button>
            </motion.section>

            <motion.section
                className="grid gap-4 md:grid-cols-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.05 }}
            >
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                    <p className="text-xs font-semibold text-slate-600">Total Hours</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{totalHours.toFixed(1)}h</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                    <p className="text-xs font-semibold text-slate-600">This Week</p>
                    <p className="text-2xl font-bold text-blue-600 mt-1">{thisWeekHours.toFixed(1)}h</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                    <p className="text-xs font-semibold text-slate-600">Pending Approval</p>
                    <p className="text-2xl font-bold text-orange-600 mt-1">
                        {timeLogs.filter(l => l.status === "Pending").length}
                    </p>
                </div>
            </motion.section>

            {showAddForm && (
                <motion.section
                    className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <h2 className="text-sm font-semibold text-slate-900 mb-3">Log Work Hours</h2>
                    <form onSubmit={handleAddLog} className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Date *</label>
                                <input
                                    type="date"
                                    value={newLog.date}
                                    onChange={(e) => setNewLog({ ...newLog, date: e.target.value })}
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Hours *</label>
                                <input
                                    type="number"
                                    step="0.5"
                                    min="0"
                                    max="24"
                                    value={newLog.hours}
                                    onChange={(e) => setNewLog({ ...newLog, hours: e.target.value })}
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="8"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Project *</label>
                            <input
                                type="text"
                                value={newLog.project}
                                onChange={(e) => setNewLog({ ...newLog, project: e.target.value })}
                                required
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="e.g., E-commerce Platform"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Task Description *</label>
                            <textarea
                                rows={2}
                                value={newLog.task}
                                onChange={(e) => setNewLog({ ...newLog, task: e.target.value })}
                                required
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Describe what you worked on..."
                            />
                        </div>
                        <button
                            type="submit"
                            className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600 transition-colors"
                        >
                            Log Hours
                        </button>
                    </form>
                </motion.section>
            )}

            <motion.section
                className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.1 }}
            >
                <h2 className="text-sm font-semibold text-slate-900 mb-4">Time Logs</h2>

                {timeLogs.length === 0 && (
                    <p className="text-xs text-slate-500">No time logs yet. Start logging your hours!</p>
                )}

                {timeLogs.length > 0 && (
                    <div className="space-y-2">
                        {timeLogs.map((log) => (
                            <div key={log.id} className="flex items-center justify-between border border-slate-200 rounded-lg px-4 py-3">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3">
                                        <p className="text-sm font-semibold text-slate-900">{log.project}</p>
                                        <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em]
                      ${log.status === "Approved" ? "bg-emerald-50 border-emerald-300 text-emerald-700" : "bg-orange-50 border-orange-300 text-orange-700"}`}>
                                            {log.status}
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-600 mt-1">{log.task}</p>
                                </div>
                                <div className="text-right ml-4">
                                    <p className="text-sm font-bold text-slate-900">{log.hours}h</p>
                                    <p className="text-xs text-slate-500">{log.date}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </motion.section>

            <motion.section
                className="rounded-xl bg-green-50 border border-green-200 p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
            >
                <p className="text-xs font-semibold text-green-900 mb-1">⏰ Timesheet Tips</p>
                <ul className="text-xs text-green-700 space-y-1">
                    <li>• Log your hours daily for accurate tracking</li>
                    <li>• Include detailed task descriptions for better reporting</li>
                    <li>• Submitted logs will be reviewed by your manager</li>
                    <li>• Round to nearest 0.5 hour increments</li>
                </ul>
            </motion.section>
        </div>
    );
}
