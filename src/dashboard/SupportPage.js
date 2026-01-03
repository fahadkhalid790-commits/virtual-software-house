import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function SupportPage() {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [showCreateModal, setShowCreateModal] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        fetchTickets();
    }, [filter]);

    const fetchTickets = async () => {
        try {
            const token = localStorage.getItem("token");
            let url = "http://localhost:5000/api/support/tickets?";
            if (filter !== "all") url += `status=${filter}&`;
            if (searchTerm) url += `search=${searchTerm}`;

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

    const getStatusColor = (status) => {
        const colors = {
            'Open': 'bg-green-100 text-green-800 border-green-200',
            'In Progress': 'bg-yellow-100 text-yellow-800 border-yellow-200',
            'Resolved': 'bg-blue-100 text-blue-800 border-blue-200',
            'Closed': 'bg-gray-100 text-gray-800 border-gray-200'
        };
        return colors[status] || 'bg-slate-100 text-slate-800';
    };

    const getPriorityColor = (priority) => {
        const colors = {
            'Urgent': 'bg-red-100 text-red-800',
            'High': 'bg-orange-100 text-orange-800',
            'Medium': 'bg-yellow-100 text-yellow-800',
            'Low': 'bg-blue-100 text-blue-800'
        };
        return colors[priority] || 'bg-slate-100';
    };

    if (loading) return <div className="p-8 text-center">Loading...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Support Tickets</h1>
                    <p className="text-sm text-slate-600 mt-1">Get help from our support team</p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="bg-slate-900 text-white px-4 py-2 rounded-xl font-bold hover:bg-slate-800"
                >
                    + Create Ticket
                </button>
            </div>

            {/* Filters */}
            <div className="flex gap-3 flex-wrap">
                {["all", "Open", "In Progress", "Resolved", "Closed"].map((stat) => (
                    <button
                        key={stat}
                        onClick={() => setFilter(stat)}
                        className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition ${filter === stat ? "bg-slate-900 text-white" : "bg-white text-slate-600 hover:bg-slate-100"
                            }`}
                    >
                        {stat}
                    </button>
                ))}
            </div>

            {/* Tickets List */}
            <div className="space-y-3">
                {tickets.length === 0 ? (
                    <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
                        <p className="text-slate-400">No tickets found. Create one to get started!</p>
                    </div>
                ) : (
                    tickets.map(ticket => (
                        <motion.div
                            key={ticket.ticket_id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            onClick={() => navigate(`/dashboard/support/${ticket.ticket_id}`)}
                            className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-lg transition cursor-pointer"
                        >
                            <div className="flex justify-between items-start">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className="text-xs font-mono text-slate-500">{ticket.ticket_number}</span>
                                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase border ${getStatusColor(ticket.status)}`}>
                                            {ticket.status}
                                        </span>
                                        <span className={`px-2 py-1 rounded-md text-[10px] font-bold ${getPriorityColor(ticket.priority)}`}>
                                            {ticket.priority}
                                        </span>
                                    </div>
                                    <h3 className="font-bold text-slate-900 mb-1">{ticket.subject}</h3>
                                    <p className="text-sm text-slate-600 line-clamp-2">{ticket.description}</p>
                                    <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
                                        <span>📅 {new Date(ticket.created_at).toLocaleDateString()}</span>
                                        <span>💬 {ticket.message_count} messages</span>
                                        {ticket.assigned_to_name && <span>👤 Assigned to: {ticket.assigned_to_name}</span>}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>

            {/* Create Ticket Modal */}
            <CreateTicketModal
                show={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                onSuccess={() => { setShowCreateModal(false); fetchTickets(); }}
            />
        </div>
    );
}

function CreateTicketModal({ show, onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        subject: "",
        description: "",
        category: "General",
        priority: "Medium"
    });
    const [attachment, setAttachment] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const token = localStorage.getItem("token");
            const formDataObj = new FormData();
            formDataObj.append("subject", formData.subject);
            formDataObj.append("description", formData.description);
            formDataObj.append("category", formData.category);
            formDataObj.append("priority", formData.priority);
            if (attachment) formDataObj.append("attachment", attachment);

            const res = await fetch("http://localhost:5000/api/support/tickets", {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
                body: formDataObj
            });

            if (res.ok) {
                alert("Ticket created successfully!");
                onSuccess();
                setFormData({ subject: "", description: "", category: "General", priority: "Medium" });
                setAttachment(null);
            } else {
                alert("Failed to create ticket");
            }
        } catch (err) {
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

    if (!show) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6"
            >
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold">Create Support Ticket</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">✕</button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Subject *</label>
                        <input
                            type="text"
                            required
                            value={formData.subject}
                            onChange={e => setFormData({ ...formData, subject: e.target.value })}
                            className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none"
                            placeholder="Brief description of your issue"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Category</label>
                            <select
                                value={formData.category}
                                onChange={e => setFormData({ ...formData, category: e.target.value })}
                                className="w-full p-3 border border-slate-200 rounded-lg"
                            >
                                <option>Technical</option>
                                <option>Billing</option>
                                <option>General</option>
                                <option>Other</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Priority</label>
                            <select
                                value={formData.priority}
                                onChange={e => setFormData({ ...formData, priority: e.target.value })}
                                className="w-full p-3 border border-slate-200 rounded-lg"
                            >
                                <option>Low</option>
                                <option>Medium</option>
                                <option>High</option>
                                <option>Urgent</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Description *</label>
                        <textarea
                            required
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            rows="5"
                            className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none"
                            placeholder="Please provide detailed information about your issue..."
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Attachment (Optional)</label>
                        <input
                            type="file"
                            onChange={e => setAttachment(e.target.files[0])}
                            accept="image/*,.pdf,.doc,.docx,.txt"
                            className="w-full p-3 border border-slate-200 rounded-lg"
                        />
                        <p className="text-xs text-slate-400 mt-1">Max 5MB. Images, PDFs, Documents only.</p>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 disabled:opacity-50"
                    >
                        {submitting ? "Creating..." : "Create Ticket"}
                    </button>
                </form>
            </motion.div>
        </div>
    );
}
