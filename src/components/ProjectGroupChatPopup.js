import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

function getAuthHeaders() {
  const token = window.localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } : { "Content-Type": "application/json" };
}

export default function ProjectGroupChatPopup({ projectId }) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Currently selected room and its data
  const [room, setRoom] = useState(null);
  const [members, setMembers] = useState([]);
  const [messages, setMessages] = useState([]);

  // All rooms the current user belongs to
  const [rooms, setRooms] = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [roomsError, setRoomsError] = useState(null);
  const [selectedRoomId, setSelectedRoomId] = useState(null);

  const [error, setError] = useState(null);
  const [input, setInput] = useState("");

  const messagesEndRef = useRef(null);

  const normalizeErrorMessage = (msg) => {
    if (!msg) return "Something went wrong while loading chat.";
    const lower = String(msg).toLowerCase();
    if (lower.includes("database error") || lower.includes("internal server error")) {
      return "Could not load chat right now. Please try again.";
    }
    return msg;
  };

  // Scroll to bottom when messages change
  useEffect(() => {
    if (!isOpen) return;
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, isOpen]);

  // When popup opens, load list of project chat rooms and focus the project room if provided
  useEffect(() => {
    if (!isOpen) return;

    let aborted = false;

    async function loadRoomsAndInitialRoom() {
      try {
        const headers = getAuthHeaders();
        if (!headers.Authorization) {
          setError("You are not logged in.");
          return;
        }

        setRoomsLoading(true);
        setRoomsError(null);

        let initialRoomId = selectedRoomId;

        // If a projectId is given, ensure its room exists and join it first
        if (projectId) {
          try {
            setLoading(true);
            const res = await fetch(
              `http://localhost:5000/api/projects/${projectId}/chat-room`,
              { headers }
            );
            if (!res.ok) {
              const text = await res.text();
              throw new Error(text || "Failed to load project chat room");
            }
            const data = await res.json();
            if (!aborted) {
              setRoom(data.room || null);
              setMembers(data.members || []);
              setMessages(data.recent_messages || []);
              initialRoomId = data.room?.room_id || initialRoomId;
            }
          } catch (e) {
            if (!aborted) {
              console.error("Error loading project chat room:", e);
              setError(normalizeErrorMessage(e.message) || "Error loading chat room");
            }
          } finally {
            if (!aborted) setLoading(false);
          }
        }

        // Load all rooms the user belongs to
        const listRes = await fetch("http://localhost:5000/api/chat/rooms", { headers });
        if (!listRes.ok) {
          const text = await listRes.text();
          throw new Error(text || "Failed to load project chats");
        }
        const list = await listRes.json();
        if (aborted) return;
        setRooms(list || []);

        if (!initialRoomId && list && list.length > 0) {
          initialRoomId = list[0].room_id;
        }

        setSelectedRoomId(initialRoomId || null);
      } catch (e) {
        if (!aborted) {
          console.error("Error loading project chat rooms:", e);
          setRoomsError(normalizeErrorMessage(e.message) || "Error loading chat rooms");
        }
      } finally {
        if (!aborted) setRoomsLoading(false);
      }
    }

    loadRoomsAndInitialRoom();

    return () => {
      aborted = true;
    };
  }, [isOpen, projectId]);

  // Whenever a room is selected, load its messages and members
  useEffect(() => {
    if (!isOpen || !selectedRoomId) return;

    let aborted = false;

    async function loadRoomDetails() {
      try {
        setLoading(true);
        setError(null);

        const headers = getAuthHeaders();
        if (!headers.Authorization) {
          setError("You are not logged in.");
          setLoading(false);
          return;
        }

        const [msgsRes, membersRes] = await Promise.all([
          fetch(`http://localhost:5000/api/chat/rooms/${selectedRoomId}/messages`, { headers }),
          fetch(`http://localhost:5000/api/chat/rooms/${selectedRoomId}/members`, { headers }),
        ]);

        if (!msgsRes.ok) {
          const text = await msgsRes.text();
          throw new Error(text || "Failed to load messages");
        }
        if (!membersRes.ok) {
          const text = await membersRes.text();
          throw new Error(text || "Failed to load room members");
        }

        const msgsData = await msgsRes.json();
        const membersData = await membersRes.json();
        if (aborted) return;

        setMessages(msgsData.messages || []);
        setMembers(membersData || []);

        const foundRoom = (rooms || []).find((r) => r.room_id === selectedRoomId);
        if (foundRoom) {
          setRoom({
            room_id: foundRoom.room_id,
            project_id: foundRoom.project_id,
            room_name: foundRoom.room_name,
            created_at: foundRoom.last_message_at || null,
          });
        }
      } catch (e) {
        if (!aborted) {
          console.error("Error loading room details:", e);
          setError(normalizeErrorMessage(e.message) || "Error loading chat");
        }
      } finally {
        if (!aborted) setLoading(false);
      }
    }

    loadRoomDetails();

    return () => {
      aborted = true;
    };
  }, [selectedRoomId, isOpen, rooms]);

  const handleToggleOpen = () => {
    if (!projectId && (!rooms || rooms.length === 0)) {
      setError("Select a project or join a project first to open group chat.");
      return;
    }
    setIsOpen((prev) => !prev);
  };

  const handleSend = async (e) => {
    if (e && typeof e.preventDefault === "function") e.preventDefault();
    const text = input.trim();
    if (!text || !selectedRoomId) return;

    try {
      const headers = getAuthHeaders();
      if (!headers.Authorization) {
        setError("You are not logged in.");
        return;
      }

      const res = await fetch(
        `http://localhost:5000/api/chat/rooms/${selectedRoomId}/messages`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({ body: text }),
        }
      );

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || "Failed to send message");
      }

      const saved = await res.json();
      setMessages((prev) => [...prev, saved]);
      setInput("");
    } catch (e) {
      console.error("Error sending project chat message:", e);
      setError(normalizeErrorMessage(e.message) || "Could not send message");
    }
  };

  const title = useMemo(() => {
    if (!room) return "Project chat";
    return room.room_name || `Project #${room.project_id}`;
  }, [room]);

  const roleLabel = (r) => {
    if (r === "admin") return "Admin";
    if (r === "manager") return "Manager";
    if (r === "developer") return "Developer";
    if (r === "client") return "Client";
    return r || "";
  };

  const initials = (name) => {
    if (!name) return "?";
    const parts = String(name).split(" ").filter(Boolean);
    if (!parts.length) return name.slice(0, 2).toUpperCase();
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            key="chat-toggle"
            type="button"
            onClick={handleToggleOpen}
            initial={{ opacity: 0, y: 16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="flex items-center gap-2 rounded-full bg-black text-white px-4 py-2 text-xs font-semibold shadow-xl hover:bg-slate-900 disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={!projectId && (!rooms || rooms.length === 0)}
          >
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-black text-[10px] font-bold shadow-sm">
              VS
            </span>
            <span>{projectId || (rooms && rooms.length > 0) ? "Project chats" : "No project chats yet"}</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="chat-popup"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="w-[640px] max-w-[95vw] h-96 rounded-2xl border border-slate-300 bg-white/95 backdrop-blur-md shadow-2xl flex overflow-hidden"
          >
          {/* Left column: list of project chat rooms */}
          <div className="w-2/5 border-r border-slate-200 bg-slate-50 flex flex-col">
            <div className="px-3 py-2 border-b border-slate-200 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold text-slate-800">Project chats</p>
                <p className="text-[10px] text-slate-500">{rooms.length} room(s)</p>
              </div>
              <button
                type="button"
                onClick={handleToggleOpen}
                className="h-6 w-6 inline-flex items-center justify-center rounded-full bg-black/5 text-xs text-slate-700 hover:bg-black/10"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto text-[11px]">
              {roomsLoading && (
                <p className="px-3 py-2 text-slate-500">Loading chats...</p>
              )}
              {roomsError && !roomsLoading && (
                <p className="px-3 py-2 text-red-600">{roomsError}</p>
              )}
              {!roomsLoading && !roomsError && rooms.length === 0 && (
                <p className="px-3 py-2 text-slate-500">
                  You are not part of any project chats yet.
                </p>
              )}
              {!roomsLoading && !roomsError && rooms.length > 0 && (
                <div className="py-1">
                  {rooms.map((r) => {
                    const active = r.room_id === selectedRoomId;
                    return (
                      <button
                        key={r.room_id}
                        type="button"
                        onClick={() => setSelectedRoomId(r.room_id)}
                        className={`w-full text-left px-3 py-2 border-b border-slate-100 text-xs transition-colors
                          ${active ? "bg-slate-900 text-white" : "hover:bg-slate-100"}`}
                      >
                        <p className={`font-semibold truncate ${active ? "text-white" : "text-slate-900"}`}>
                          {r.room_name}
                        </p>
                        {r.last_message_body && (
                          <p className={`mt-0.5 truncate ${active ? "text-slate-200" : "text-slate-500"}`}>
                            {r.last_message_body}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right column: selected room conversation */}
          <div className="flex-1 flex flex-col">
            {/* Header */}
            <div className="px-3 py-2 border-b border-slate-200 flex items-center justify-between bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white">
              <div className="flex flex-col">
                <span className="text-xs font-semibold truncate max-w-[220px]">{title}</span>
                <span className="text-[10px] text-slate-200">
                  {members.length > 0 ? `${members.length} member(s)` : "Select a chat on the left"}
                </span>
              </div>
            </div>

            {/* Members row */}
            <div className="px-3 py-1.5 border-b border-slate-100 flex items-center gap-1 overflow-x-auto text-[10px] text-slate-700 bg-slate-50">
              {members.map((m) => (
                <div
                  key={m.user_id}
                  className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-2 py-0.5"
                >
                  <span className="h-4 w-4 rounded-full bg-slate-900 text-white text-[8px] flex items-center justify-center">
                    {initials(m.name)}
                  </span>
                  <span className="truncate max-w-[80px]">{m.name}</span>
                  <span className="uppercase tracking-[0.16em] text-[9px] text-slate-500">{roleLabel(m.role)}</span>
                </div>
              ))}
              {members.length === 0 && (
                <span className="text-[10px] text-slate-500">No members loaded</span>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 bg-slate-50/80 px-2 py-2 overflow-y-auto text-xs text-slate-800">
              {loading && (
                <p className="text-[11px] text-slate-500">Loading chat...</p>
              )}
              {!loading && error && (
                <p className="text-[11px] text-red-600">{error}</p>
              )}
              {!loading && !error && selectedRoomId && messages.length === 0 && (
                <p className="text-[11px] text-slate-500">
                  No messages yet. Start the conversation with your team.
                </p>
              )}
              {!loading && !error && !selectedRoomId && (
                <p className="text-[11px] text-slate-500">
                  Choose a project chat on the left to view messages.
                </p>
              )}

              {!loading && !error && selectedRoomId && messages.length > 0 && (
                <>
                  {messages.map((m) => (
                    <div
                      key={m.message_id}
                      className="mb-2 flex justify-start"
                    >
                      <div className="max-w-[75%] rounded-2xl px-3 py-2 text-[11px] shadow-sm border border-slate-200 bg-white">
                        <p className="font-semibold text-[11px] text-slate-900 flex items-center gap-1">
                          <span>{m.sender_name}</span>
                          <span className="uppercase tracking-[0.16em] text-[9px] text-slate-500">
                            {roleLabel(m.sender_role)}
                          </span>
                        </p>
                        <p className="mt-0.5 whitespace-pre-wrap break-words">{m.body}</p>
                        <p className="mt-0.5 text-[9px] text-slate-400">
                          {m.sent_at ? new Date(m.sent_at).toLocaleTimeString() : ""}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSend}
              className="border-t border-slate-200 bg-white px-2 py-1.5 flex items-center gap-1.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={selectedRoomId ? "Type a message..." : "Select a chat on the left"}
                className="flex-1 rounded-full border border-slate-300 px-3 py-1.5 text-[11px] focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={!selectedRoomId || loading}
              />
              <button
                type="submit"
                disabled={!selectedRoomId || loading || !input.trim()}
                className="inline-flex items-center rounded-full bg-black px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-900 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Send
              </button>
            </form>
          </div>
        </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
