import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function AdminTicketsPage() {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState({ status: "", priority: "", search: "" });
    const navigate = useNavigate();

    useEffect(() => {
        fetchTickets();
    }, [filter]);

    const fetchTickets = async () => {
        try {
            const token = localStorage.getItem("token");
            let url = "http://localhost:5000/api/admin/support/tickets?";
            if (filter.status) url += `status=${filter.status}&`;
            if (filter.priority) url += `priority=${filter.priority}&`;
            if (filter.search) url += `search=${filter.search}`;

            const res = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setTickets(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (ticketId, newStatus) => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch(`http://localhost:5000/api/admin/support/tickets/${ticketId}/status`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });

            if (res.ok) {
                fetchTickets();
            }
        } catch (err) {
            console.error(err);
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            'Open': 'bg-green-100 text-green-800',
            'In Progress': 'bg-yellow-100 text-yellow-800',
            'Resolved': 'bg-blue-100 text-blue-800',
            'Closed': 'bg-gray-100 text-gray-800'
        };
        return colors[status] || 'bg-slate-100';
    };

    if (loading) return <div className="p-8 text-center">Loading tickets...</div>;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Support Tickets Management</h1>
                <p className="text-sm text-slate-600 mt-1">Manage and respond to customer support requests</p>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-2">Status</label>
                        <select
                            value={filter.status}
                            onChange={e => setFilter({ ...filter, status: e.target.value })}
                            className="w-full p-2 border border-slate-200 rounded-lg text-sm"
                        >
                            <option value="">All Status</option>
                            <option value="Open">Open</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Closed">Closed</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-2">Priority</label>
                        <select
                            value={filter.priority}
                            onChange={e => setFilter({ ...filter, priority: e.target.value })}
                            className="w-full p-2 border border-slate-200 rounded-lg text-sm"
                        >
                            <option value="">All Priorities</option>
                            <option value="Urgent">Urgent</option>
                            <option value="High">High</option>
                            <option value="Medium">Medium</option>
                            <option value="Low">Low</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-700 mb-2">Search</label>
                        <input
                            type="text"
                            value={filter.search}
                            onChange={e => setFilter({ ...filter, search: e.target.value })}
                            placeholder="Ticket # or client name..."
                            className="w-full p-2 border border-slate-200 rounded-lg text-sm"
                        />
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4">
                <StatCard label="Total" count={tickets.length} />
                <StatCard label="Open" count={tickets.filter(t => t.status === 'Open').length} color="text-green-600" />
                <StatCard label="In Progress" count={tickets.filter(t => t.status === 'In Progress').length} color="text-yellow-600" />
                <StatCard label="Resolved" count={tickets.filter(t => t.status === 'Resolved').length} color="text-blue-600" />
            </div>

            {/* Tickets Table */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr className="text-left">
                            <th className="px-4 py-3 font-bold text-slate-600 uppercase text-xs">Ticket</th>
                            <th className="px-4 py-3 font-bold text-slate-600 uppercase text-xs">Client</th>
                            <th className="px-4 py-3 font-bold text-slate-600 uppercase text-xs">Subject</th>
                            <th className="px-4 py-3 font-bold text-slate-600 uppercase text-xs">Priority</th>
                            <th className="px-4 py-3 font-bold text-slate-600 uppercase text-xs">Status</th>
                            <th className="px-4 py-3 font-bold text-slate-600 uppercase text-xs">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {tickets.map(ticket => (
                            <tr key={ticket.ticket_id} className="hover:bg-slate-50">
                                <td className="px-4 py-3">
                                    <span className="font-mono text-xs">{ticket.ticket_number}</span>
                                    <p className="text-[10px] text-slate-400">{new Date(ticket.created_at).toLocaleDateString()}</p>
                                </td>
                                <td className="px-4 py-3">
                                    <p className="font-semibold">{ticket.client_name}</p>
                                    <p className="text-xs text-slate-400">{ticket.client_email}</p>
                                </td>
                                <td className="px-4 py-3 max-w-xs">
                                    <p className="font-medium truncate">{ticket.subject}</p>
                                    <p className="text-xs text-slate-400">💬 {ticket.message_count} messages</p>
                                </td>
                                <td className="px-4 py-3">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${ticket.priority === 'Urgent' ? 'bg-red-100 text-red-800' :
                                            ticket.priority === 'High' ? 'bg-orange-100 text-orange-800' :
                                                ticket.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                                                    'bg-blue-100 text-blue-800'
                                        }`}>
                                        {ticket.priority}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    <select
                                        value={ticket.status}
                                        onChange={e => handleStatusChange(ticket.ticket_id, e.target.value)}
                                        className={`px-2 py-1 rounded text-xs font-bold border ${getStatusColor(ticket.status)}`}
                                    >
                                        <option>Open</option>
                                        <option>In Progress</option>
                                        <option>Resolved</option>
                                        <option>Closed</option>
                                    </select>
                                </td>
                                <td className="px-4 py-3">
                                    <button
                                        onClick={() => window.open(`/admin/support/${ticket.ticket_id}`, '_blank')}
                                        className="text-blue-600 hover:underline text-xs font-bold"
                                    >
                                        View →
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function StatCard({ label, count, color = "text-slate-900" }) {
    return (
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
            <p className="text-xs uppercase font-bold text-slate-400 mb-1">{label}</p>
            <p className={`text-3xl font-bold ${color}`}>{count}</p>
        </div>
    );
}
