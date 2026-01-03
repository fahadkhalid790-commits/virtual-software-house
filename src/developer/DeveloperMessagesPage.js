import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function DeveloperMessagesPage() {
    const [contacts, setContacts] = useState([]);
    const [selectedContact, setSelectedContact] = useState(null);
    const [messages, setMessages] = useState([]);
    const [messageBody, setMessageBody] = useState("");
    const [conversationId, setConversationId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [sendingMessage, setSendingMessage] = useState(false);
    const messagesEndRef = useRef(null);

    const token = localStorage.getItem("token");
    const userObj = localStorage.getItem("user");
    const currentUserId = userObj ? Number(JSON.parse(userObj)?.id) : null;

    useEffect(() => {
        if (!currentUserId) return;
        loadContacts();
    }, []);

    useEffect(() => {
        if (selectedContact) loadConversationAndMessages(selectedContact.id);
    }, [selectedContact]);

    useEffect(() => {
        if (!messagesEndRef.current) return;
        messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
    }, [messages]);

    const loadContacts = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/contacts", { headers: { Authorization: `Bearer ${token}` } });
            setContacts(await res.json() || []);
        } catch (error) {
            console.error("[DeveloperMessages] Error loading contacts:", error);
        }
    };

    const loadConversationAndMessages = async (recipientId) => {
        setLoading(true);
        try {
            const convRes = await fetch("http://localhost:5000/api/conversations", { headers: { Authorization: `Bearer ${token}` } });
            const convs = await convRes.json();
            const convo = convs.find(c => Number(c.other_user_id) === Number(recipientId));
            if (convo) {
                setConversationId(convo.conversation_id);
                const msgRes = await fetch(`http://localhost:5000/api/messages/${convo.conversation_id}`, { headers: { Authorization: `Bearer ${token}` } });
                setMessages(await msgRes.json() || []);
            } else {
                setConversationId(null);
                setMessages([]);
            }
        } catch (error) {
            console.error("[DeveloperMessages] Error:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!messageBody.trim() || !selectedContact) return;
        setSendingMessage(true);
        try {
            await fetch("http://localhost:5000/api/messages", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ recipientId: selectedContact.id, body: messageBody.trim(), conversationId })
            });
            await loadConversationAndMessages(selectedContact.id);
            setMessageBody("");
        } catch (error) {
            console.error("[DeveloperMessages] Send error:", error);
        } finally {
            setSendingMessage(false);
        }
    };

    const groupedContacts = contacts.reduce((acc, c) => {
        const role = c.role || "other";
        if (!acc[role]) acc[role] = [];
        acc[role].push(c);
        return acc;
    }, {});

    const roleOrder = ["admin", "manager", "developer", "client"];
    const roleLabels = { admin: "Admins", manager: "Managers", developer: "Developers", client: "Clients" };

    return (
        <div className="h-screen flex bg-gradient-to-br from-gray-50 to-gray-100">
            {/* Sidebar */}
            <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="w-80 bg-gradient-to-b from-black to-gray-900 border-r border-gray-700 flex flex-col shadow-2xl">
                <div className="p-6 border-b border-gray-800 bg-black/50 backdrop-blur">
                    <motion.h2 initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-2xl font-bold text-white mb-2 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">Messages</motion.h2>
                    <p className="text-sm text-gray-400">{contacts.length} contacts</p>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {roleOrder.map(role => {
                        const roleContacts = groupedContacts[role] || [];
                        if (roleContacts.length === 0) return null;
                        return (
                            <div key={role}>
                                <div className="px-4 py-3 bg-gray-900/80 text-xs font-bold text-gray-300 uppercase tracking-wider sticky top-0 backdrop-blur">{roleLabels[role]} ({roleContacts.length})</div>
                                {roleContacts.map((contact, idx) => (
                                    <motion.button key={contact.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.02 }} whileHover={{ x: 4, backgroundColor: "rgba(255,255,255,0.08)" }} whileTap={{ scale: 0.98 }} onClick={() => setSelectedContact(contact)} className={`w-full px-4 py-4 flex items-center gap-3 border-b border-gray-800/50 transition-all ${selectedContact?.id === contact.id ? "bg-gradient-to-r from-gray-800 to-gray-900 border-l-4 border-white shadow-lg" : ""}`}>
                                        <div className="relative">
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-600 via-gray-700 to-gray-800 flex items-center justify-center text-white font-bold border-2 border-gray-600 shadow-md">{contact.name[0].toUpperCase()}</div>
                                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-black shadow-md"></div>
                                        </div>
                                        <div className="flex-1 text-left min-w-0">
                                            <div className="font-semibold text-white text-sm truncate">{contact.name}</div>
                                            <div className="text-xs text-gray-400 truncate capitalize">{contact.role}</div>
                                        </div>
                                    </motion.button>
                                ))}
                            </div>
                        );
                    })}
                </div>
            </motion.div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col">
                {selectedContact ? (
                    <>
                        <motion.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="px-6 py-5 border-b-2 border-gray-200 flex items-center gap-4 bg-white shadow-md">
                            <div className="relative">
                                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-400 via-purple-400 to-pink-400 flex items-center justify-center text-white font-bold text-xl shadow-lg">{selectedContact.name[0].toUpperCase()}</div>
                                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-3 border-white shadow-lg"></div>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-gray-900">{selectedContact.name}</h3>
                                <p className="text-sm text-gray-500 capitalize flex items-center gap-2"><span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>{selectedContact.role} • Online</p>
                            </div>
                        </motion.div>

                        <div className="flex-1 overflow-y-auto p-6 bg-gradient-to-b from-gray-50 via-gray-100 to-gray-50 relative">
                            <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M54.627 0l.83.828-1.415 1.415L51.8 0h2.827zM5.373 0l-.83.828L5.96 2.243 8.2 0H5.374zM48.97 0l3.657 3.657-1.414 1.414L46.143 0h2.828zM11.03 0L7.372 3.657 8.787 5.07 13.857 0H11.03zm32.284 0L49.8 6.485 48.384 7.9l-7.9-7.9h2.83zM16.686 0L10.2 6.485 11.616 7.9l7.9-7.9h-2.83zM22.344 0L13.858 8.485 15.272 9.9l9.9-9.9h-2.83zM27.03 0L16.515 10.515 17.93 11.93l11.31-11.31L27.03 0zm-8.686 0l-12.83 12.83 1.414 1.414L21.657 0h-3.314zm32.284 0L62.456 11.828 61.04 13.243 47.213 0h3.314zM32.97 0l13.485 13.485-1.414 1.414L32.213 0h.757zm8.686 0l16.243 16.243-1.414 1.414L42.456 0h-.8zM0 0h4.828l-1.414 1.414L0 4.828V0zm0 5.374l5.657 5.657-1.414 1.414L0 7.787v-2.413zm0 8.313l9.07 9.07-1.414 1.415L0 19.1v-5.414zm0 8.313l12.485 12.485-1.414 1.414L0 27.414v-5.414zm0 8.313l15.9 15.9-1.414 1.414L0 35.728v-5.414zm0 8.313l19.314 19.314-1.414 1.414L0 44.042v-5.414zm0 8.313l22.728 22.728-1.414 1.414L0 52.355v-5.414zM0 60v-2.828l2.828 2.828H0zm5.657 0L0 54.343v-2.828l5.657 5.657 1.414-1.414L0 48.929v-2.828l8.485 8.485 1.414-1.414L0 43.515v-2.828l11.313 11.313 1.414-1.414L0 38.1v-2.828l14.142 14.142 1.414-1.414L0 32.686v-2.828L17.556 47.314l1.414-1.414L0 27.272v-2.828L20.97 45.9l1.414-1.414L0 21.858v-2.828l24.385 24.384 1.414-1.414L0 16.444v-2.828L27.8 42.485l1.414-1.414L0 11.03V8.2l31.213 31.213 1.414-1.414L0 5.657V2.83L34.627 37.456l1.414-1.414L0 0z' fill='%23000000' fill-opacity='1' fill-rule='evenodd'/%3E%3C/svg%3E")` }}></div>
                            {loading ? (
                                <div className="flex items-center justify-center h-full relative z-10"><motion.div animate={{ rotate: 360 }} transition={{ duration: 0.6, repeat: Infinity, ease: "linear" }} className="w-14 h-14 border-4 border-gray-300 border-t-blue-600 rounded-full shadow-lg" /></div>
                            ) : messages.length === 0 ? (
                                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center justify-center h-full relative z-10">
                                    <div className="text-center"><div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl"><svg className="w-12 h-12 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg></div><h4 className="text-xl font-bold text-gray-700 mb-2">No messages yet</h4><p className="text-sm text-gray-500">Start your conversation with {selectedContact.name}</p></div>
                                </motion.div>
                            ) : (
                                <div className="space-y-4 relative z-10">
                                    {messages.map((msg, i) => {
                                        const isOwn = Number(msg.sender_id) === Number(currentUserId);
                                        const showDate = i === 0 || new Date(messages[i - 1].sent_at).toDateString() !== new Date(msg.sent_at).toDateString();
                                        return (
                                            <React.Fragment key={msg.message_id}>
                                                {showDate && (
                                                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-center my-8"><span className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-5 py-2 rounded-full text-xs font-bold shadow-lg">{new Date(msg.sent_at).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</span></motion.div>
                                                )}
                                                <motion.div initial={{ opacity: 0, y: 20, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 25 }} className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
                                                    <div className="relative group max-w-md">
                                                        {isOwn ? (
                                                            <div className="absolute -right-1 bottom-1 w-0 h-0 border-l-[12px] border-l-black border-t-[12px] border-t-transparent"></div>
                                                        ) : (
                                                            <div className="absolute -left-1 bottom-1 w-0 h-0 border-r-[12px] border-r-white border-t-[12px] border-t-transparent"></div>
                                                        )}
                                                        <div className={`${isOwn ? "bg-gradient-to-br from-black via-gray-900 to-gray-800 text-white shadow-2xl" : "bg-white text-gray-900 border-2 border-gray-200 shadow-xl"} rounded-3xl px-5 py-3.5 transition-all group-hover:scale-[1.02] group-hover:shadow-2xl`}>
                                                            {!isOwn && <p className="text-xs font-bold text-blue-600 mb-1.5">{msg.sender_name}</p>}
                                                            <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{msg.body}</p>
                                                            <div className="flex items-center justify-end gap-2 mt-2"><p className={`text-[10px] font-semibold ${isOwn ? "text-gray-300" : "text-gray-500"}`}>{new Date(msg.sent_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>{isOwn && <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" /></svg>}</div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            </React.Fragment>
                                        );
                                    })}
                                    <div ref={messagesEndRef} />
                                </div>
                            )}
                        </div>

                        <form onSubmit={handleSend} className="p-6 border-t-2 border-gray-200 bg-gradient-to-r from-white via-gray-50 to-white shadow-lg">
                            <div className="flex gap-4 items-center">
                                <input type="text" value={messageBody} onChange={e => setMessageBody(e.target.value)} placeholder="Type your message..." className="flex-1 px-6 py-4 bg-gray-100 text-gray-900 border-2 border-gray-300 rounded-full focus:outline-none focus:ring-4 focus:ring-blue-500/50 focus:border-blue-500 placeholder-gray-400 transition-all font-medium shadow-inner" disabled={sendingMessage} />
                                <motion.button type="submit" disabled={sendingMessage || !messageBody.trim()} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="w-16 h-16 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 text-white rounded-full hover:shadow-2xl disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-all shadow-xl">
                                    {sendingMessage ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.6, repeat: Infinity, ease: "linear" }} className="w-7 h-7 border-3 border-white border-t-transparent rounded-full" /> : <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>}
                                </motion.button>
                            </div>
                        </form>
                    </>
                ) : (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                        <div className="text-center"><motion.div animate={{ scale: [1, 1.1, 1], rotate: [0, 5, 0] }} transition={{ duration: 3, repeat: Infinity }} className="w-32 h-32 mx-auto mb-6 rounded-full bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 flex items-center justify-center shadow-2xl"><svg className="w-16 h-16 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg></motion.div><h3 className="text-3xl font-bold mb-3 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Select a conversation</h3><p className="text-gray-500 text-lg">Choose a contact to start messaging</p></div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
