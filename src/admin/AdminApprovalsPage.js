import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

// Simple helper for auth header
function getAuthHeaders() {
    const token = window.localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
}

export default function AdminApprovalsPage() {
    const navigate = useNavigate();
    const [pendingProjects, setPendingProjects] = useState([]);
    const [managers, setManagers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [managersLoading, setManagersLoading] = useState(true);
    const [managersError, setManagersError] = useState(null);
    const [approvalNotes, setApprovalNotes] = useState({}); // projectId -> note
    const [approvalManagers, setApprovalManagers] = useState({}); // projectId -> managerId
    const [updatingProjectId, setUpdatingProjectId] = useState(null);

    useEffect(() => {
        const headers = getAuthHeaders();
        if (!headers.Authorization) {
            navigate("/login");
            return;
        }

        // Load pending projects
        fetch("http://localhost:5000/api/projects", { headers })
            .then(async (res) => {
                if (!res.ok) {
                    const text = await res.text();
                    throw new Error(text || "Failed to load projects");
                }
                return res.json();
            })
            .then((data) => {
                const pending = (data || []).filter((p) => p.status === "Pending");
                setPendingProjects(pending);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error loading pending projects:", err);
                setError(err.message || "Error loading pending projects");
                setLoading(false);
            });

        // Load managers
        fetch("http://localhost:5000/api/admin/managers", { headers })
            .then(async (res) => {
                if (!res.ok) {
                    const text = await res.text();
                    throw new Error(text || "Failed to load managers");
                }
                return res.json();
            })
            .then((rows) => {
                setManagers(rows || []);
                setManagersLoading(false);
            })
            .catch((err) => {
                console.error("Error loading managers:", err);
                setManagersError("Could not load managers list.");
                setManagersLoading(false);
            });
    }, [navigate]);

    const handleApprovalDecision = async (projectId, decision) => {
        const note = (approvalNotes[projectId] || "").trim();
        const selectedManagerId = approvalManagers[projectId] || null;
        const headers = {
            "Content-Type": "application/json",
            ...getAuthHeaders(),
        };

        if (!headers.Authorization) {
            navigate("/login");
            return;
        }

        const status = decision === "approve" ? "Approved" : "Review";

        // When approving and managers exist, require a manager selection
        if (decision === "approve" && managers.length > 0 && !selectedManagerId) {
            alert("Please select a project manager before approving this project.");
            return;
        }

        try {
            setUpdatingProjectId(projectId);
            const res = await fetch(
                `http://localhost:5000/api/admin/projects/${projectId}/status`,
                {
                    method: "PUT",
                    headers,
                    body: JSON.stringify({
                        status,
                        suggestion: note || undefined,
                        managerId: selectedManagerId || undefined,
                    }),
                }
            );

            if (!res.ok) {
                const text = await res.text();
                alert(text || "Failed to update project status");
                setUpdatingProjectId(null);
                return;
            }

            await res.json();

            // Refresh pending projects
            const headersReload = getAuthHeaders();
            if (headersReload.Authorization) {
                fetch("http://localhost:5000/api/projects", { headers: headersReload })
                    .then(async (res) => {
                        if (!res.ok) return;
                        return res.json();
                    })
                    .then((data) => {
                        if (!data) return;
                        const pending = (data || []).filter((p) => p.status === "Pending");
                        setPendingProjects(pending);
                    })
                    .catch((reloadErr) => {
                        console.error("Error reloading projects after approval:", reloadErr);
                    });
            }

            setApprovalNotes((prev) => ({ ...prev, [projectId]: "" }));
            setUpdatingProjectId(null);
        } catch (err) {
            console.error("Error updating project status:", err);
            alert("Could not update project. Please try again.");
            setUpdatingProjectId(null);
        }
    };

    if (loading) {
        return <p className="text-xs text-slate-500">Loading pending projects...</p>;
    }

    if (error) {
        return (
            <div className="rounded-2xl bg-white border border-red-200 shadow-sm p-4">
                <p className="text-sm font-semibold text-red-700">Projects could not be loaded.</p>
                <p className="text-xs text-red-600 mt-1">{error}</p>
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
                    <h1 className="text-xl md:text-2xl font-semibold text-slate-900">Pending Approvals</h1>
                    <p className="text-xs text-slate-500 mt-1">
                        Review projects submitted by clients and either approve them or request changes.
                    </p>
                </div>
                <div className="text-xs text-slate-600 text-right">
                    <p className="font-semibold">Project managers</p>
                    {managersLoading && <p className="text-[11px] text-slate-500">Loading managers...</p>}
                    {!managersLoading && managersError && (
                        <p className="text-[11px] text-red-600">{managersError}</p>
                    )}
                    {!managersLoading && !managersError && (
                        <p className="text-[11px] text-slate-500">{managers.length} manager(s) available</p>
                    )}
                </div>
            </motion.section>

            <motion.section
                className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 space-y-3"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.05 }}
            >
                <div className="flex items-center justify-between">
                    <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">
                        Pending project approvals
                    </h2>
                    <span className="text-[11px] uppercase tracking-[0.18em] text-slate-500">
                        {pendingProjects.length} pending
                    </span>
                </div>

                {pendingProjects.length === 0 && (
                    <p className="text-[11px] text-slate-500">
                        There are currently no projects waiting for approval.
                    </p>
                )}

                {pendingProjects.length > 0 && (
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-xs text-left text-slate-700">
                            <thead>
                                <tr className="border-b border-slate-200 text-[10px] uppercase tracking-[0.18em] text-slate-500">
                                    <th className="py-2 pr-4">Project</th>
                                    <th className="py-2 pr-4">Client</th>
                                    <th className="py-2 pr-4">Budget</th>
                                    <th className="py-2 pr-4">Due</th>
                                    <th className="py-2 pr-4">Assign manager</th>
                                    <th className="py-2 pr-4">Note to client</th>
                                    <th className="py-2 pr-4">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pendingProjects.map((p) => (
                                    <tr key={p.project_id} className="border-b border-slate-100 last:border-0 align-top">
                                        <td className="py-2 pr-4">
                                            <div className="font-semibold text-slate-900 line-clamp-2">
                                                {p.project_name}
                                            </div>
                                            {p.short_description && (
                                                <div className="text-[11px] text-slate-500 line-clamp-2">
                                                    {p.short_description}
                                                </div>
                                            )}
                                        </td>
                                        <td className="py-2 pr-4">
                                            <div>{p.client_name || "Unknown"}</div>
                                            <div className="text-[11px] text-slate-500">{p.client_email}</div>
                                        </td>
                                        <td className="py-2 pr-4">
                                            {p.payment_amount != null ? `$${p.payment_amount}` : "-"}
                                        </td>
                                        <td className="py-2 pr-4">
                                            {p.due_date || "-"}
                                        </td>
                                        <td className="py-2 pr-4 w-40">
                                            {managersLoading && (
                                                <p className="text-[11px] text-slate-500">Loading...</p>
                                            )}
                                            {!managersLoading && managersError && (
                                                <p className="text-[11px] text-red-600">{managersError}</p>
                                            )}
                                            {!managersLoading && !managersError && managers.length === 0 && (
                                                <p className="text-[11px] text-slate-500">No managers available</p>
                                            )}
                                            {!managersLoading && !managersError && managers.length > 0 && (
                                                <select
                                                    className="w-full rounded-md border border-slate-300 px-2 py-1 text-[11px] focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                    value={approvalManagers[p.project_id] || ""}
                                                    onChange={(e) =>
                                                        setApprovalManagers((prev) => ({
                                                            ...prev,
                                                            [p.project_id]: e.target.value,
                                                        }))
                                                    }
                                                >
                                                    <option value="">Select manager</option>
                                                    {managers.map((m) => (
                                                        <option key={m.id} value={m.id}>
                                                            {m.name || m.email}
                                                        </option>
                                                    ))}
                                                </select>
                                            )}
                                        </td>
                                        <td className="py-2 pr-4 w-64">
                                            <textarea
                                                rows={2}
                                                className="w-full rounded-md border border-slate-300 px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="Optional note that will be sent to the client"
                                                value={approvalNotes[p.project_id] || ""}
                                                onChange={(e) =>
                                                    setApprovalNotes((prev) => ({
                                                        ...prev,
                                                        [p.project_id]: e.target.value,
                                                    }))
                                                }
                                            />
                                        </td>
                                        <td className="py-2 pr-4 space-y-1">
                                            <button
                                                type="button"
                                                disabled={updatingProjectId === p.project_id}
                                                onClick={() => handleApprovalDecision(p.project_id, "approve")}
                                                className="block w-full rounded-full bg-emerald-500 px-3 py-1 text-[11px] font-semibold text-white hover:bg-emerald-600 disabled:opacity-60 disabled:cursor-not-allowed"
                                            >
                                                {updatingProjectId === p.project_id && "Approving..."}
                                                {updatingProjectId !== p.project_id && "Approve"}
                                            </button>
                                            <button
                                                type="button"
                                                disabled={updatingProjectId === p.project_id}
                                                onClick={() => handleApprovalDecision(p.project_id, "decline")}
                                                className="block w-full rounded-full bg-red-500 px-3 py-1 text-[11px] font-semibold text-white hover:bg-red-600 disabled:opacity-60 disabled:cursor-not-allowed"
                                            >
                                                {updatingProjectId === p.project_id && "Updating..."}
                                                {updatingProjectId !== p.project_id && "Request changes"}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </motion.section>
        </div>
    );
}
