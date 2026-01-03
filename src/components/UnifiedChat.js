import React, { useEffect, useState, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";

function UnifiedChat({ userEmail, userRole }) {
    const [isOpen, setIsOpen] = useState(false);
    const [contacts, setContacts] = useState([]);
    const [selectedContact, setSelectedContact] = useState(null);
    const [messages, setMessages] = useState([]);
    const [messageInput, setMessageInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);

    // Load contacts when chat opens
    useEffect(() => {
        if (!isOpen) return;

        const token = localStorage.getItem("token");
        if (!token) return;

        setLoading(true);

        // Different API endpoints based on role
        let endpoint = "";
        if (userRole === "admin") {
            endpoint = "http://localhost:5000/api/admin/conversations";
        } else if (userRole === "manager") {
            endpoint = "http://localhost:5000/api/manager/conversations";
        } else if (userRole === "developer") {
            endpoint = "http://localhost:5000/api/developer/conversations";
        } else {
            endpoint = "http://localhost:5000/api/chat/conversations";
        }

        fetch(endpoint, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(async (res) => {
                if (!res.ok) return [];
                return res.json();
            })
            .then((data) => {
                setContacts(data || []);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error loading contacts:", err);
                setLoading(false);
            });
    }, [isOpen, userRole]);

    // Load messages when contact is selected
    useEffect(() => {
        if (!selectedContact) {
            setMessages([]);
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) return;

        const userId = selectedContact.user_id || selectedContact.id;

        fetch(`http://localhost:5000/api/chat/messages?userId=${userId}`, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(async (res) => {
                if (!res.ok) return { messages: [] };
                return res.json();
            })
            .then((data) => {
                const msgs = (data?.messages || []).map((m) => ({
                    id: m.message_id,
                    from: m.sender_role === userRole ? "me" : "them",
                    senderName: m.sender_name || m.sender_email || "User",
                    text: m.body,
                    timestamp: m.created_at,
                }));
                setMessages(msgs);
            })
            .catch((err) => {
                console.error("Error loading messages:", err);
            });
    }, [selectedContact, userRole]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        const text = messageInput.trim();
        if (!text || !selectedContact) return;

        const token = localStorage.getItem("token");
        if (!token) return;

        setSending(true);
        const userId = selectedContact.user_id || selectedContact.id;

        try {
            const res = await fetch("http://localhost:5000/api/chat/messages", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ body: text, userId }),
            });

            if (!res.ok) throw new Error("Failed to send message");

            const data = await res.json();
            setMessages((prev) => [
                ...prev,
                {
                    id: data.message_id,
                    from: "me",
                    senderName: "You",
                    text,
                    timestamp: new Date().toISOString(),
                },
            ]);
            setMessageInput("");
        } catch (err) {
            console.error("Error sending message:", err);
            alert("Failed to send message");
        } finally {
            setSending(false);
        }
    };

    const getRoleBadgeColor = (role) => {
        switch (role) {
            case "admin":
                return "bg-red-100 text-red-700 border-red-300";
            case "manager":
                return "bg-blue-100 text-blue-700 border-blue-300";
            case "developer":
                return "bg-purple-100 text-purple-700 border-purple-300";
            case "client":
                return "bg-emerald-100 text-emerald-700 border-emerald-300";
            default:
                return "bg-slate-100 text-slate-700 border-slate-300";
        }
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-black text-white shadow-lg hover:bg-slate-900 flex items-center justify-center z-50 transition-transform hover:scale-110"
                aria-label="Open chat"
            >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
            </button>
        );
    }

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="fixed bottom-6 right-6 w-[900px] h-[600px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col z-50 overflow-hidden"
            >
                {/* Header */}
                <div className="bg-black text-white px-5 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-white text-black flex items-center justify-center font-bold text-sm">
                            {userEmail ? userEmail[0].toUpperCase() : "?"}
                        </div>
                        <div>
                            <p className="font-semibold text-sm">Messages</p>
                            <p className="text-xs text-slate-300">{userRole.charAt(0).toUpperCase() + userRole.slice(1)}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                    >
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Main content */}
                <div className="flex-1 flex min-h-0">
                    {/* Contacts sidebar */}
                    <div className="w-80 border-r border-slate-200 flex flex-col bg-slate-50">
                        <div className="px-4 py-3 border-b border-slate-200 bg-white">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                                Contacts ({contacts.length})
                            </p>
                        </div>

                        <div className="flex-1 overflow-y-auto">
                            {loading && (
                                <div className="p-4 text-center">
                                    <p className="text-xs text-slate-500">Loading contacts...</p>
                                </div>
                            )}

                            {!loading && contacts.length === 0 && (
                                <div className="p-4 text-center">
                                    <p className="text-xs text-slate-500">No contacts yet</p>
                                </div>
                            )}

                            {!loading && contacts.map((contact) => {
                                const isActive = selectedContact?.user_id === contact.user_id || selectedContact?.id === contact.id;
                                const displayName = contact.user_name || contact.name || contact.user_email || contact.email || "User";
                                const email = contact.user_email || contact.email || "";
                                const role = contact.user_role || contact.role || "user";

                                return (
                                    <button
                                        key={contact.user_id || contact.id}
                                        onClick={() => setSelectedContact(contact)}
                                        className={`w-full flex items-center gap-3 px-4 py-3 border-b border-slate-100 transition-all text-left
                      ${isActive ? "bg-black text-white" : "hover:bg-white"}`}
                                    >
                                        <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0
                      ${isActive ? "bg-white text-black" : "bg-slate-200 text-slate-700"}`}>
                                            {displayName[0]?.toUpperCase() || "?"}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className={`font-semibold text-sm truncate ${isActive ? "text-white" : "text-slate-900"}`}>
                                                {displayName}
                                            </p>
                                            <p className={`text-xs truncate ${isActive ? "text-slate-300" : "text-slate-500"}`}>
                                                {email}
                                            </p>
                                        </div>
                                        <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider
                      ${isActive ? "bg-white/20 border-white/30 text-white" : getRoleBadgeColor(role)}`}>
                                            {role}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Chat area */}
                    <div className="flex-1 flex flex-col bg-white">
                        {!selectedContact ? (
                            <div className="flex-1 flex items-center justify-center">
                                <div className="text-center">
                                    <div className="h-20 w-20 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                                        <svg className="h-10 w-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                        </svg>
                                    </div>
                                    <p className="text-sm font-semibold text-slate-900">Select a conversation</p>
                                    <p className="text-xs text-slate-500 mt-1">Choose a contact to start messaging</p>
                                </div>
                            </div>
                        ) : (
                            <>
                                {/* Chat header */}
                                <div className="px-5 py-3 border-b border-slate-200 bg-slate-50">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-black text-white flex items-center justify-center font-bold text-sm">
                                            {(selectedContact.user_name || selectedContact.name || selectedContact.user_email || selectedContact.email || "?")[0]?.toUpperCase()}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-semibold text-sm text-slate-900">
                                                {selectedContact.user_name || selectedContact.name || selectedContact.user_email || selectedContact.email || "User"}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {selectedContact.user_role || selectedContact.role || "User"}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Messages */}
                                <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
                                    {messages.length === 0 && (
                                        <div className="text-center py-8">
                                            <p className="text-xs text-slate-500">No messages yet. Start the conversation!</p>
                                        </div>
                                    )}

                                    {messages.map((msg, idx) => (
                                        <div
                                            key={msg.id || idx}
                                            className={`mb-3 flex ${msg.from === "me" ? "justify-end" : "justify-start"}`}
                                        >
                                            <div className={`max-w-[75%] ${msg.from === "me" ? "order-2" : "order-1"}`}>
                                                <div
                                                    className={`rounded-2xl px-4 py-2.5 shadow-sm
                            ${msg.from === "me"
                                                            ? "bg-black text-white rounded-br-sm"
                                                            : "bg-white text-slate-900 border border-slate-200 rounded-bl-sm"}`}
                                                >
                                                    {msg.from !== "me" && (
                                                        <p className="text-[10px] font-semibold text-slate-500 mb-1">
                                                            {msg.senderName}
                                                        </p>
                                                    )}
                                                    <p className="text-sm leading-relaxed">{msg.text}</p>
                                                    <p className={`text-[10px] mt-1 ${msg.from === "me" ? "text-slate-400" : "text-slate-400"}`}>
                                                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Message input */}
                                <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 bg-white">
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={messageInput}
                                            onChange={(e) => setMessageInput(e.target.value)}
                                            placeholder="Type a message..."
                                            className="flex-1 rounded-full border border-slate-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                                            disabled={sending}
                                        />
                                        <button
                                            type="submit"
                                            disabled={sending || !messageInput.trim()}
                                            className="rounded-full bg-black text-white px-6 py-2.5 text-sm font-semibold hover:bg-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                        >
                                            {sending ? "..." : "Send"}
                                        </button>
                                    </div>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}

export default memo(UnifiedChat);
