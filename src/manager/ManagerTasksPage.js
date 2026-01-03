import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { FiPlus, FiEdit2, FiUsers, FiFolder } from "react-icons/fi";

export default function ManagerTasksPage() {
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [developers, setDevelopers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);

    const [newTask, setNewTask] = useState({
        developer_id: "",
        title: "",
        description: "",
        priority: "Medium",
        due_date: ""
    });

    useEffect(() => {
        fetchProjects();
    }, []);

    useEffect(() => {
        if (selectedProject) {
            fetchProjectTasks(selectedProject.project_id);
            fetchProjectDevelopers(selectedProject.project_id);
        }
    }, [selectedProject]);

    const fetchProjects = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem("token");
            const [projectsRes, allTasksRes] = await Promise.all([
                axios.get("http://localhost:5000/api/manager/projects", {
                    headers: { Authorization: `Bearer ${token}` }
                }),
                axios.get("http://localhost:5000/api/tasks", {
                    headers: { Authorization: `Bearer ${token}` }
                })
            ]);

            const projectsData = projectsRes.data || [];
            const tasksData = allTasksRes.data || [];

            console.log("🔍 Manager Projects Loaded:", projectsData.length, projectsData);
            console.log("🔍 Manager Tasks Loaded:", tasksData.length, tasksData);

            // Count tasks per project
            const projectsWithCounts = projectsData.map(proj => ({
                ...proj,
                taskCount: tasksData.filter(t => t.project_id === proj.project_id).length,
                pendingCount: tasksData.filter(t => t.project_id === proj.project_id && t.status === 'Pending').length,
                inProgressCount: tasksData.filter(t => t.project_id === proj.project_id && t.status === 'In Progress').length,
                blockedCount: tasksData.filter(t => t.project_id === proj.project_id && t.status === 'Blocked').length,
            }));

            console.log("📊 Projects with task counts:", projectsWithCounts);

            setProjects(projectsWithCounts);
            if (projectsWithCounts.length > 0) {
                setSelectedProject(projectsWithCounts[0]);
            } else {
                console.warn("⚠️ No projects found for this manager");
            }
        } catch (err) {
            console.error("❌ Error fetching projects:", err);
            console.error("Error details:", err.response?.data);
            setError("Failed to load projects");
        } finally {
            setLoading(false);
        }
    };

    const fetchProjectTasks = async (projectId) => {
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get(`http://localhost:5000/api/projects/${projectId}/tasks`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTasks(response.data || []);
        } catch (err) {
            console.error("Error fetching tasks:", err);
        }
    };

    const fetchProjectDevelopers = async (projectId) => {
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get(`http://localhost:5000/api/manager/projects/${projectId}/developers`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setDevelopers(response.data || []);
        } catch (err) {
            console.error("Error fetching developers:", err);
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        if (!newTask.developer_id || !newTask.title) {
            alert("Please fill in all required fields");
            return;
        }

        try {
            const token = localStorage.getItem("token");
            await axios.post(
                "http://localhost:5000/api/tasks",
                {
                    ...newTask,
                    project_id: selectedProject.project_id
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setShowCreateModal(false);
            setNewTask({ developer_id: "", title: "", description: "", priority: "Medium", due_date: "" });
            fetchProjectTasks(selectedProject.project_id);
            fetchProjects(); // Refresh counts
        } catch (err) {
            console.error("Error creating task:", err);
            alert("Failed to create task: " + (err.response?.data || err.message));
        }
    };

    const handleUpdateTask = async (e) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem("token");
            await axios.put(
                `http://localhost:5000/api/tasks/${selectedTask.task_id}`,
                selectedTask,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setShowEditModal(false);
            setSelectedTask(null);
            fetchProjectTasks(selectedProject.project_id);
            fetchProjects(); // Refresh counts
        } catch (err) {
            console.error("Error updating task:", err);
            alert("Failed to update task: " + (err.response?.data || err.message));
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

    // Group tasks by developer
    const tasksByDeveloper = tasks.reduce((acc, task) => {
        const devKey = task.developer_name || "Unassigned";
        if (!acc[devKey]) {
            acc[devKey] = [];
        }
        acc[devKey].push(task);
        return acc;
    }, {});

    // Stats for selected project
    const taskStats = {
        total: tasks.length,
        pending: tasks.filter(t => t.status === "Pending").length,
        inProgress: tasks.filter(t => t.status === "In Progress").length,
        blocked: tasks.filter(t => t.status === "Blocked").length,
        completed: tasks.filter(t => t.status === "Completed").length
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <p className="text-slate-600">Loading...</p>
            </div>
        );
    }

    return (
        <div className="flex gap-4 h-[calc(100vh-180px)]">
            {/* Left Sidebar - Project List */}
            <div className="w-80 flex-shrink-0">
                <motion.div
                    className="rounded-2xl bg-white border border-slate-200 shadow-sm h-full flex flex-col"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <div className="p-4 border-b border-slate-200">
                        <div className="flex items-center justify-between mb-2">
                            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                                <FiFolder className="w-4 h-4" />
                                Your Projects
                            </h2>
                            <span className="text-xs text-slate-500">{projects.length} total</span>
                        </div>
                        <p className="text-xs text-slate-600">Select a project to manage tasks</p>
                    </div>

                    <div className="flex-1 overflow-y-auto p-2">
                        {projects.length === 0 ? (
                            <div className="text-center py-8 px-4">
                                <p className="text-sm text-slate-500">No projects assigned</p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {projects.map((project) => (
                                    <button
                                        key={project.project_id}
                                        onClick={() => setSelectedProject(project)}
                                        className={`w-full text-left rounded-xl p-3 transition-all ${selectedProject?.project_id === project.project_id
                                            ? "bg-indigo-50 border-2 border-indigo-300 shadow-sm"
                                            : "bg-slate-50 border-2 border-transparent hover:border-slate-200 hover:bg-white"
                                            }`}
                                    >
                                        <h3 className="text-sm font-semibold text-slate-900 mb-2 line-clamp-1">
                                            {project.project_name}
                                        </h3>
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-slate-600">{project.taskCount} tasks</span>
                                            <div className="flex gap-1">
                                                {project.blockedCount > 0 && (
                                                    <span className="px-1.5 py-0.5 bg-red-100 text-red-700 rounded font-semibold">
                                                        {project.blockedCount} ⚠️
                                                    </span>
                                                )}
                                                {project.inProgressCount > 0 && (
                                                    <span className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded font-semibold">
                                                        {project.inProgressCount}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>

            {/* Right Panel - Task Management */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {selectedProject ? (
                    <>
                        {/* Header */}
                        <motion.div
                            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4"
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <div>
                                <h1 className="text-xl font-semibold text-slate-900">{selectedProject.project_name}</h1>
                                <p className="text-xs text-slate-500 mt-1">
                                    Manage tasks for this project
                                </p>
                            </div>
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="rounded-full bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-slate-900 transition-colors flex items-center gap-2"
                            >
                                <FiPlus /> Create Task
                            </button>
                        </motion.div>

                        {/* Task Statistics */}
                        <motion.div
                            className="grid gap-3 md:grid-cols-5 mb-4"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        >
                            <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                                <p className="text-xs font-semibold text-slate-600">Total</p>
                                <p className="text-xl font-bold text-slate-900">{taskStats.total}</p>
                            </div>
                            <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                                <p className="text-xs font-semibold text-slate-600">Pending</p>
                                <p className="text-xl font-bold text-slate-700">{taskStats.pending}</p>
                            </div>
                            <div className="rounded-xl border border-blue-200 bg-blue-50 px-3 py-2">
                                <p className="text-xs font-semibold text-blue-600">In Progress</p>
                                <p className="text-xl font-bold text-blue-600">{taskStats.inProgress}</p>
                            </div>
                            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2">
                                <p className="text-xs font-semibold text-red-600">Blocked</p>
                                <p className="text-xl font-bold text-red-600">{taskStats.blocked}</p>
                            </div>
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2">
                                <p className="text-xs font-semibold text-emerald-600">Completed</p>
                                <p className="text-xl font-bold text-emerald-600">{taskStats.completed}</p>
                            </div>
                        </motion.div>

                        {/* Developer Workload */}
                        {developers.length > 0 && (
                            <motion.div
                                className="rounded-xl bg-white border border-slate-200 shadow-sm p-4 mb-4"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                            >
                                <h3 className="text-xs font-semibold text-slate-900 mb-3 flex items-center gap-2">
                                    <FiUsers className="w-3 h-3" /> Team Workload
                                </h3>
                                <div className="grid gap-2 md:grid-cols-4">
                                    {developers.map((dev) => (
                                        <div key={dev.id} className="border border-slate-200 rounded-lg px-2 py-1.5">
                                            <p className="text-xs font-semibold text-slate-900 truncate">{dev.name}</p>
                                            <p className="text-[10px] text-slate-600">
                                                {dev.task_count || 0} active tasks
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {/* Tasks List */}
                        <div className="flex-1 overflow-y-auto">
                            {tasks.length === 0 ? (
                                <div className="text-center py-12 rounded-2xl bg-white border border-slate-200">
                                    <p className="text-slate-600 mb-4">No tasks created for this project yet.</p>
                                    <button
                                        onClick={() => setShowCreateModal(true)}
                                        className="rounded-full bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-slate-900"
                                    >
                                        Create First Task
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {Object.entries(tasksByDeveloper).map(([devName, devTasks], idx) => (
                                        <motion.div
                                            key={devName}
                                            className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4"
                                            initial={{ opacity: 0, y: 12 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.05 * idx }}
                                        >
                                            <div className="flex items-center justify-between mb-3">
                                                <h3 className="text-sm font-semibold text-slate-900">{devName}</h3>
                                                <span className="text-xs text-slate-500">{devTasks.length} tasks</span>
                                            </div>

                                            <div className="space-y-2">
                                                {devTasks.map((task) => (
                                                    <div key={task.task_id} className="border border-slate-200 rounded-lg px-3 py-2">
                                                        <div className="flex items-start justify-between mb-1">
                                                            <div className="flex-1 min-w-0">
                                                                <h4 className="text-sm font-semibold text-slate-900 truncate">{task.title}</h4>
                                                                {task.description && (
                                                                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{task.description}</p>
                                                                )}
                                                                {task.blocked_reason && (
                                                                    <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded">
                                                                        <p className="text-[10px] font-semibold text-red-700">Blocked:</p>
                                                                        <p className="text-xs text-red-600">{task.blocked_reason}</p>
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="flex items-center gap-2 ml-2">
                                                                <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] ${getPriorityColor(task.priority)}`}>
                                                                    {task.priority}
                                                                </span>
                                                                <button
                                                                    onClick={() => {
                                                                        setSelectedTask(task);
                                                                        setShowEditModal(true);
                                                                    }}
                                                                    className="p-1 hover:bg-slate-100 rounded"
                                                                >
                                                                    <FiEdit2 className="w-3 h-3 text-slate-600" />
                                                                </button>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center gap-3 mt-2 text-xs">
                                                            <div>
                                                                <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] ${getStatusColor(task.status)}`}>
                                                                    {task.status}
                                                                </span>
                                                            </div>
                                                            {task.due_date && (
                                                                <div className="text-[10px] text-slate-500">
                                                                    Due: {new Date(task.due_date).toLocaleDateString()}
                                                                </div>
                                                            )}
                                                        </div>

                                                        {task.progress_notes && (
                                                            <div className="mt-2 pt-2 border-t border-slate-200">
                                                                <p className="text-[10px] font-semibold text-slate-700 mb-1">Progress:</p>
                                                                <pre className="text-[10px] text-slate-600 whitespace-pre-wrap font-sans max-h-20 overflow-y-auto">
                                                                    {task.progress_notes}
                                                                </pre>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-slate-500">Select a project from the list to view tasks</p>
                    </div>
                )}
            </div>

            {/* Create Task Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">Create New Task</h3>
                        <form onSubmit={handleCreateTask} className="space-y-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Assign to Developer *</label>
                                <select
                                    value={newTask.developer_id}
                                    onChange={(e) => setNewTask({ ...newTask, developer_id: e.target.value })}
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Select Developer</option>
                                    {developers.map((dev) => (
                                        <option key={dev.id} value={dev.id}>
                                            {dev.name} ({dev.task_count || 0} tasks)
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Task Title *</label>
                                <input
                                    type="text"
                                    value={newTask.title}
                                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                                    required
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="e.g., Implement authentication"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
                                <textarea
                                    rows={3}
                                    value={newTask.description}
                                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Task details..."
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Priority</label>
                                    <select
                                        value={newTask.priority}
                                        onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                        <option value="Critical">Critical</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Due Date</label>
                                    <input
                                        type="date"
                                        value={newTask.due_date}
                                        onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                            <div className="flex gap-2 mt-4">
                                <button
                                    type="submit"
                                    className="flex-1 rounded-full bg-blue-500 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
                                >
                                    Create Task
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowCreateModal(false);
                                        setNewTask({ developer_id: "", title: "", description: "", priority: "Medium", due_date: "" });
                                    }}
                                    className="flex-1 rounded-full bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-300"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Task Modal */}
            {showEditModal && selectedTask && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">Edit Task</h3>
                        <form onSubmit={handleUpdateTask} className="space-y-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Reassign to Developer</label>
                                <select
                                    value={selectedTask.developer_id}
                                    onChange={(e) => setSelectedTask({ ...selectedTask, developer_id: parseInt(e.target.value) })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    {developers.map((dev) => (
                                        <option key={dev.id} value={dev.id}>
                                            {dev.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Task Title</label>
                                <input
                                    type="text"
                                    value={selectedTask.title}
                                    onChange={(e) => setSelectedTask({ ...selectedTask, title: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
                                <textarea
                                    rows={3}
                                    value={selectedTask.description || ""}
                                    onChange={(e) => setSelectedTask({ ...selectedTask, description: e.target.value })}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Priority</label>
                                    <select
                                        value={selectedTask.priority}
                                        onChange={(e) => setSelectedTask({ ...selectedTask, priority: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                        <option value="Critical">Critical</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Due Date</label>
                                    <input
                                        type="date"
                                        value={selectedTask.due_date || ""}
                                        onChange={(e) => setSelectedTask({ ...selectedTask, due_date: e.target.value })}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                            <div className="flex gap-2 mt-4">
                                <button
                                    type="submit"
                                    className="flex-1 rounded-full bg-blue-500 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
                                >
                                    Update Task
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowEditModal(false);
                                        setSelectedTask(null);
                                    }}
                                    className="flex-1 rounded-full bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-300"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
