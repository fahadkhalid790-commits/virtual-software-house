import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import axios from "axios";

export default function DeveloperTasksPage() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedTask, setSelectedTask] = useState(null);
    const [showNotesModal, setShowNotesModal] = useState(false);
    const [showBlockModal, setShowBlockModal] = useState(false);
    const [newNote, setNewNote] = useState("");
    const [blockReason, setBlockReason] = useState("");

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem("token");
            const response = await axios.get("http://localhost:5000/api/developer/tasks", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTasks(response.data || []);
            setError(null);
        } catch (err) {
            console.error("Error fetching tasks:", err);
            setError("Failed to load tasks. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (task, newStatus) => {
        // If changing to Blocked, show modal to get reason
        if (newStatus === 'Blocked') {
            setSelectedTask(task);
            setShowBlockModal(true);
            return;
        }

        try {
            const token = localStorage.getItem("token");
            await axios.put(
                `http://localhost:5000/api/developer/tasks/${task.task_id}/status`,
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            fetchTasks(); // Refresh tasks
        } catch (err) {
            console.error("Error updating status:", err);
            alert("Failed to update status: " + (err.response?.data || err.message));
        }
    };

    const handleBlockTask = async () => {
        if (!blockReason.trim()) {
            alert("Please provide a reason for blocking this task");
            return;
        }

        try {
            const token = localStorage.getItem("token");
            await axios.put(
                `http://localhost:5000/api/developer/tasks/${selectedTask.task_id}/status`,
                { status: 'Blocked', blocked_reason: blockReason },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setShowBlockModal(false);
            setBlockReason("");
            setSelectedTask(null);
            fetchTasks();
        } catch (err) {
            console.error("Error blocking task:", err);
            alert("Failed to block task: " + (err.response?.data || err.message));
        }
    };

    const handleAddNote = async () => {
        if (!newNote.trim()) return;

        try {
            const token = localStorage.getItem("token");
            await axios.post(
                `http://localhost:5000/api/developer/tasks/${selectedTask.task_id}/notes`,
                { note: newNote },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setNewNote("");
            setShowNotesModal(false);
            setSelectedTask(null);
            fetchTasks();
        } catch (err) {
            console.error("Error adding note:", err);
            alert("Failed to add note: " + (err.response?.data || err.message));
        }
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case "Critical": return "bg-red-50 border-red-300 text-red-700";
            case "High": return "bg-orange-50 border-orange-300 text-orange-700";
            case "Medium": return "bg-blue-50 border-blue-300 text-blue-700";
            case "Low": return "bg-slate-50 border-slate-300 text-slate-700";
            default: return "bg-slate-50 border-slate-300 text-slate-700";
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case "Completed": return "bg-emerald-50 border-emerald-300 text-emerald-700";
            case "In Progress": return "bg-blue-50 border-blue-300 text-blue-700";
            case "Blocked": return "bg-red-50 border-red-300 text-red-700";
            case "Pending": return "bg-slate-50 border-slate-300 text-slate-700";
            default: return "bg-slate-50 border-slate-300 text-slate-700";
        }
    };

    // Group tasks by project
    const tasksByProject = tasks.reduce((acc, task) => {
        const projectKey = task.project_name || "No Project";
        if (!acc[projectKey]) {
            acc[projectKey] = [];
        }
        acc[projectKey].push(task);
        return acc;
    }, {});

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <p className="text-slate-600">Loading tasks...</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <motion.section
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <div>
                    <h1 className="text-xl md:text-2xl font-semibold text-slate-900">My Tasks</h1>
                    <p className="text-xs text-slate-500 mt-1">
                        Tasks assigned to you by managers. Update status and add progress notes.
                    </p>
                </div>
                <button
                    onClick={fetchTasks}
                    className="rounded-full bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-slate-900 transition-colors"
                >
                    Refresh
                </button>
            </motion.section>

            {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Task Statistics */}
            <motion.section
                className="grid gap-4 md:grid-cols-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
            >
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                    <p className="text-xs font-semibold text-slate-600">Pending</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">
                        {tasks.filter(t => t.status === "Pending").length}
                    </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                    <p className="text-xs font-semibold text-slate-600">In Progress</p>
                    <p className="text-2xl font-bold text-blue-600 mt-1">
                        {tasks.filter(t => t.status === "In Progress").length}
                    </p>
                </div>
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                    <p className="text-xs font-semibold text-red-600">Blocked</p>
                    <p className="text-2xl font-bold text-red-600 mt-1">
                        {tasks.filter(t => t.status === "Blocked").length}
                    </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
                    <p className="text-xs font-semibold text-slate-600">Completed</p>
                    <p className="text-2xl font-bold text-emerald-600 mt-1">
                        {tasks.filter(t => t.status === "Completed").length}
                    </p>
                </div>
            </motion.section>

            {/* Tasks by Project */}
            {Object.entries(tasksByProject).map(([projectName, projectTasks], idx) => (
                <motion.section
                    key={projectName}
                    className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, delay: 0.05 * idx }}
                >
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm font-semibold text-slate-900">{projectName}</h2>
                        <span className="text-xs text-slate-500">{projectTasks.length} tasks</span>
                    </div>

                    <div className="space-y-3">
                        {projectTasks.map((task) => (
                            <div key={task.task_id} className="border border-slate-200 rounded-xl px-4 py-3">
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex-1">
                                        <h3 className="text-sm font-semibold text-slate-900">{task.title}</h3>
                                        {task.description && (
                                            <p className="text-xs text-slate-600 mt-1">{task.description}</p>
                                        )}
                                        {task.created_by_name && (
                                            <p className="text-xs text-slate-500 mt-1">
                                                Created by: {task.created_by_name}
                                            </p>
                                        )}
                                        {task.blocked_reason && (
                                            <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg">
                                                <p className="text-xs font-semibold text-red-700">Blocked:</p>
                                                <p className="text-xs text-red-600 mt-1">{task.blocked_reason}</p>
                                            </div>
                                        )}
                                    </div>
                                    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] ${getPriorityColor(task.priority)}`}>
                                        {task.priority}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between mt-3">
                                    <div className="flex items-center gap-3 text-xs">
                                        <div>
                                            <p className="text-slate-500">Status</p>
                                            <select
                                                value={task.status}
                                                onChange={(e) => handleStatusChange(task, e.target.value)}
                                                className={`mt-0.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] ${getStatusColor(task.status)} cursor-pointer`}
                                            >
                                                <option value="Pending">Pending</option>
                                                <option value="In Progress">In Progress</option>
                                                <option value="Blocked">Blocked</option>
                                                <option value="Completed">Completed</option>
                                            </select>
                                        </div>
                                        {task.due_date && (
                                            <div>
                                                <p className="text-slate-500">Due Date</p>
                                                <p className="font-semibold text-slate-900 mt-0.5">
                                                    {new Date(task.due_date).toLocaleDateString()}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => {
                                            setSelectedTask(task);
                                            setShowNotesModal(true);
                                        }}
                                        className="text-xs text-blue-600 hover:text-blue-700 font-semibold"
                                    >
                                        + Add Note
                                    </button>
                                </div>

                                {task.progress_notes && (
                                    <div className="mt-3 pt-3 border-t border-slate-200">
                                        <p className="text-xs font-semibold text-slate-700 mb-1">Progress Notes:</p>
                                        <pre className="text-xs text-slate-600 whitespace-pre-wrap font-sans">
                                            {task.progress_notes}
                                        </pre>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </motion.section>
            ))}

            {tasks.length === 0 && !error && (
                <div className="text-center py-12">
                    <p className="text-slate-600">No tasks assigned to you yet.</p>
                </div>
            )}

            {/* Add Note Modal */}
            {showNotesModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">Add Progress Note</h3>
                        <textarea
                            value={newNote}
                            onChange={(e) => setNewNote(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            rows={4}
                            placeholder="Describe your progress..."
                        />
                        <div className="flex gap-2 mt-4">
                            <button
                                onClick={handleAddNote}
                                className="flex-1 rounded-full bg-blue-500 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
                            >
                                Add Note
                            </button>
                            <button
                                onClick={() => {
                                    setShowNotesModal(false);
                                    setNewNote("");
                                    setSelectedTask(null);
                                }}
                                className="flex-1 rounded-full bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-300"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Block Task Modal */}
            {showBlockModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">Block Task</h3>
                        <p className="text-sm text-slate-600 mb-3">Please provide a reason for blocking this task:</p>
                        <textarea
                            value={blockReason}
                            onChange={(e) => setBlockReason(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                            rows={3}
                            placeholder="E.g., Waiting for API credentials, Missing requirements..."
                        />
                        <div className="flex gap-2 mt-4">
                            <button
                                onClick={handleBlockTask}
                                className="flex-1 rounded-full bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600"
                            >
                                Block Task
                            </button>
                            <button
                                onClick={() => {
                                    setShowBlockModal(false);
                                    setBlockReason("");
                                    setSelectedTask(null);
                                }}
                                className="flex-1 rounded-full bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-300"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
