import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

// Simple helper for auth header
function getAuthHeaders() {
    const token = window.localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } : {};
}

export default function AdminTeamPage() {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [activeTab, setActiveTab] = useState("all"); // all, client, manager, developer, admin
    const [showDeleteModal, setShowDeleteModal] = useState(null); // stores user object to delete
    const [actionLoading, setActionLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    const fetchUsers = () => {
        setLoading(true);
        const headers = getAuthHeaders();
        if (!headers.Authorization) {
            navigate("/login");
            return;
        }

        fetch("http://localhost:5000/api/admin/users", { headers })
            .then(async (res) => {
                if (!res.ok) {
                    const text = await res.text();
                    throw new Error(text || "Failed to load users");
                }
                return res.json();
            })
            .then((data) => {
                setUsers(data || []);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error loading users:", err);
                setError("Could not load users.");
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchUsers();
    }, [navigate]);

    const handleDeleteUser = async () => {
        if (!showDeleteModal) return;
        setActionLoading(true);
        try {
            const res = await fetch(`http://localhost:5000/api/admin/users/${showDeleteModal.id}`, {
                method: "DELETE",
                headers: getAuthHeaders(),
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || "Failed to delete user");
            }

            setSuccessMessage("User deleted successfully");
            setUsers(users.filter(u => u.id !== showDeleteModal.id));
            setShowDeleteModal(null);
            setTimeout(() => setSuccessMessage(""), 3000);
        } catch (err) {
            alert(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleToggleBlock = async (user) => {
        const newBlockedStatus = !user.blocked;
        try {
            const res = await fetch(`http://localhost:5000/api/admin/users/${user.id}/block`, {
                method: "PATCH",
                headers: getAuthHeaders(),
                body: JSON.stringify({ blocked: newBlockedStatus }),
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || "Failed to update user status");
            }

            setUsers(users.map(u =>
                u.id === user.id ? { ...u, blocked: newBlockedStatus } : u
            ));
            setSuccessMessage(`User ${newBlockedStatus ? "blocked" : "unblocked"} successfully`);
            setTimeout(() => setSuccessMessage(""), 3000);
        } catch (err) {
            alert(err.message);
        }
    };

    const filteredUsers = users.filter(user => {
        const matchesSearch =
            user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesTab = activeTab === "all" || user.role === activeTab;

        return matchesSearch && matchesTab;
    });

    const getRoleBadgeColor = (role) => {
        switch (role) {
            case "client": return "bg-emerald-50 text-emerald-700 border-emerald-200";
            case "manager": return "bg-blue-50 text-blue-700 border-blue-200";
            case "developer": return "bg-purple-50 text-purple-700 border-purple-200";
            case "admin": return "bg-rose-50 text-rose-700 border-rose-200";
            default: return "bg-slate-50 text-slate-700 border-slate-200";
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <motion.section
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">User Management</h1>
                    <p className="text-sm text-slate-500 mt-1">
                        View, manage, and moderate all accounts registered on the platform.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="bg-white border border-slate-200 rounded-xl px-4 py-2 shadow-sm">
                        <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Total Users</p>
                        <p className="text-lg font-bold text-slate-900">{users.length}</p>
                    </div>
                </div>
            </motion.section>

            <AnimatePresence>
                {successMessage && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm font-medium flex items-center shadow-sm"
                    >
                        <span className="mr-2">✅</span> {successMessage}
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                {/* Search and Filters */}
                <div className="p-4 border-b border-slate-100 space-y-4">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 pl-11 text-sm focus:ring-2 focus:ring-black transition-all"
                        />
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                            🔍
                        </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {["all", "client", "manager", "developer", "admin"].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-4 py-2 rounded-lg text-xs font-semibold capitalize transition-all ${activeTab === tab
                                        ? "bg-black text-white shadow-md shadow-black/10"
                                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                                    }`}
                            >
                                {tab}s
                            </button>
                        ))}
                    </div>
                </div>

                {/* Users List */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 text-slate-500 text-[10px] uppercase tracking-[0.1em] font-bold">
                                <th className="px-6 py-4">User Details</th>
                                <th className="px-6 py-4">Role</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Registered</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-slate-400 text-sm italic">
                                        No users found matching your filters.
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user) => (
                                    <motion.tr
                                        key={user.id}
                                        layout
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="hover:bg-slate-50/50 transition-colors group"
                                    >
                                        <td className="px-6 py-4">
                                            <div>
                                                <p className="font-bold text-slate-900 text-sm">{user.name}</p>
                                                <p className="text-xs text-slate-500">{user.email}</p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getRoleBadgeColor(user.role)}`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {user.blocked ? (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100">
                                                    <span className="h-1.5 w-1.5 rounded-full bg-rose-600 animate-pulse" />
                                                    Blocked
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                                                    Active
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-xs text-slate-500">
                                                {new Date(user.created_at).toLocaleDateString(undefined, {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric'
                                                })}
                                            </p>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleToggleBlock(user)}
                                                    className={`p-2 rounded-lg transition-all ${user.blocked
                                                            ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                                                            : "bg-amber-50 text-amber-600 hover:bg-amber-100"
                                                        }`}
                                                    title={user.blocked ? "Unblock user" : "Block user"}
                                                >
                                                    {user.blocked ? "🔓" : "🚫"}
                                                </button>
                                                <button
                                                    onClick={() => setShowDeleteModal(user)}
                                                    className="p-2 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100 transition-all shadow-sm shadow-rose-100"
                                                    title="Delete user"
                                                    disabled={user.role === 'admin'}
                                                >
                                                    🗑️
                                                </button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Confirmation Modal */}
            <AnimatePresence>
                {showDeleteModal && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowDeleteModal(null)}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="relative bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl border border-slate-100"
                        >
                            <div className="text-center">
                                <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
                                    ⚠️
                                </div>
                                <h3 className="text-xl font-bold text-slate-900">Delete Account?</h3>
                                <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                                    Are you sure you want to delete <span className="font-bold text-slate-900">{showDeleteModal.name}</span>?
                                    This action cannot be undone and all their data will be lost.
                                </p>
                            </div>

                            <div className="flex gap-3 mt-8">
                                <button
                                    onClick={() => setShowDeleteModal(null)}
                                    className="flex-1 px-4 py-3 rounded-xl bg-slate-50 text-slate-600 text-sm font-bold hover:bg-slate-100 transition-all"
                                    disabled={actionLoading}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDeleteUser}
                                    className="flex-1 px-4 py-3 rounded-xl bg-rose-500 text-white text-sm font-bold hover:bg-rose-600 transition-all shadow-lg shadow-rose-200 flex items-center justify-center gap-2"
                                    disabled={actionLoading}
                                >
                                    {actionLoading ? (
                                        <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        "Delete Now"
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
