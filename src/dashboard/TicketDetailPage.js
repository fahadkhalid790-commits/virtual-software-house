import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

export default function TicketDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [ticketData, setTicketData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [replyMessage, setReplyMessage] = useState("");
    const [attachment, setAttachment] = useState(null);
    const [sending, setSending] = useState(false);

    useEffect(() => {
        fetchTicketDetails();
    }, [id]);

    const fetchTicketDetails = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch(`http://localhost:5000/api/support/tickets/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setTicketData(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSendReply = async (e) => {
        e.preventDefault();
        if (!replyMessage.trim()) return;

        setSending(true);
        try {
            const token = localStorage.getItem("token");
            const formData = new FormData();
            formData.append("message", replyMessage);
            if (attachment) formData.append("attachment", attachment);

            const res = await fetch(`http://localhost:5000/api/support/tickets/${id}/reply`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
                body: formData
            });

            if (res.ok) {
                setReplyMessage("");
                setAttachment(null);
                fetchTicketDetails();
            }
        } catch (err) {
            console.error(err);
        } finally {
            setSending(false);
        }
    };

    const handleCloseTicket = async () => {
        if (!window.confirm("Are you sure you want to close this ticket?")) return;

        try {
            const token = localStorage.getItem("token");
            const res = await fetch(`http://localhost:5000/api/support/tickets/${id}/close`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.ok) {
                alert("Ticket closed successfully");
                navigate("/dashboard/support");
            }
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading ticket...</div>;
    if (!ticketData) return <div className="p-8 text-center">Ticket not found</div>;

    const { ticket, messages, activity } = ticketData;

    const getStatusColor = (status) => {
        const colors = {
            'Open': 'bg-green-100 text-green-800',
            'In Progress': 'bg-yellow-100 text-yellow-800',
            'Resolved': 'bg-blue-100 text-blue-800',
            'Closed': 'bg-gray-100 text-gray-800'
        };
        return colors[status] || 'bg-slate-100';
    };

    return (
        <div className="space-y-6">
            {/* Back Button */}
            <button onClick={() => navigate("/dashboard/support")} className="text-slate-600 hover:text-slate-900 flex items-center gap-2">
                ← Back to Tickets
            </button>

            {/* Ticket Header */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className="text-sm font-mono text-slate-500">{ticket.ticket_number}</span>
                            <span className={`px-3 py-1 rounded-lg text-xs font-bold uppercase ${getStatusColor(ticket.status)}`}>
                                {ticket.status}
                            </span>
                        </div>
                        <h1 className="text-2xl font-bold text-slate-900">{ticket.subject}</h1>
                    </div>
                    {ticket.status !== 'Closed' && (
                        <button
                            onClick={handleCloseTicket}
                            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-bold"
                        >
                            Close Ticket
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-4 gap-4 text-sm">
                    <div>
                        <p className="text-slate-500 text-xs mb-1">Category</p>
                        <p className="font-semibold">{ticket.category}</p>
                    </div>
                    <div>
                        <p className="text-slate-500 text-xs mb-1">Priority</p>
                        <p className="font-semibold">{ticket.priority}</p>
                    </div>
                    <div>
                        <p className="text-slate-500 text-xs mb-1">Created</p>
                        <p className="font-semibold">{new Date(ticket.created_at).toLocaleDateString()}</p>
                    </div>
                    {ticket.assigned_to_name && (
                        <div>
                            <p className="text-slate-500 text-xs mb-1">Assigned To</p>
                            <p className="font-semibold">{ticket.assigned_to_name}</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Conversation Thread */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-4">Conversation</h2>

                <div className="space-y-4 mb-6">
                    {messages.map((msg, idx) => (
                        <motion.div
                            key={msg.message_id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className={`flex ${msg.sender_role === 'admin' ? 'justify-start' : 'justify-end'}`}
                        >
                            <div className={`max-w-2xl ${msg.sender_role === 'admin' ? 'bg-slate-100' : 'bg-blue-50'} rounded-2xl p-4`}>
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="font-bold text-sm">{msg.sender_name}</span>
                                    <span className="text-xs text-slate-400">
                                        {new Date(msg.created_at).toLocaleString()}
                                    </span>
                                </div>
                                <p className="text-slate-700 whitespace-pre-wrap">{msg.message}</p>
                                {msg.attachment_url && (
                                    <a
                                        href={`http://localhost:5000${msg.attachment_url}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-block mt-2 text-sm text-blue-600 hover:underline"
                                    >
                                        📎 View Attachment
                                    </a>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Reply Form */}
                {ticket.status !== 'Closed' && (
                    <form onSubmit={handleSendReply} className="border-t border-slate-200 pt-4">
                        <textarea
                            value={replyMessage}
                            onChange={e => setReplyMessage(e.target.value)}
                            placeholder="Type your reply..."
                            rows="4"
                            className="w-full p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-900 outline-none mb-3"
                        />
                        <div className="flex justify-between items-center">
                            <input
                                type="file"
                                onChange={e => setAttachment(e.target.files[0])}
                                accept="image/*,.pdf,.doc,.docx"
                                className="text-sm"
                            />
                            <button
                                type="submit"
                                disabled={sending || !replyMessage.trim()}
                                className="bg-slate-900 text-white px-6 py-2 rounded-lg font-bold hover:bg-slate-800 disabled:opacity-50"
                            >
                                {sending ? "Sending..." : "Send Reply"}
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {/* Activity Log */}
            {activity.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 p-6">
                    <h3 className="font-bold text-slate-900 mb-4">Activity Log</h3>
                    <div className="space-y-2">
                        {activity.map(log => (
                            <div key={log.activity_id} className="flex items-center gap-3 text-sm">
                                <span className="text-slate-400">{new Date(log.created_at).toLocaleString()}</span>
                                <span className="text-slate-600">{log.user_name}</span>
                                <span className="text-slate-900 font-semibold">{log.action}</span>
                                {log.details && <span className="text-slate-500">- {log.details}</span>}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
