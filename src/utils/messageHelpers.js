// ==================================================================
// UNIFIED MESSAGE HANDLER - USE IN ALL 4 PORTALS
// ==================================================================

/**
 * Load messages from database for a conversation
 * @param {number} conversationId - ID of conversation
 * @param {string} token - JWT token
 * @param {function} setMessages - State setter for messages
 */
export async function loadMessagesFromDB(conversationId, token, setMessages) {
    console.log("[loadMessagesFromDB] Loading conversation:", conversationId);

    try {
        const res = await fetch(`http://localhost:5000/api/messages/${conversationId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        if (!res.ok) {
            console.error("[loadMessagesFromDB] API error:", res.status);
            setMessages([]);
            return;
        }

        const data = await res.json();
        console.log("[loadMessagesFromDB] ✅ Loaded", data.length, "messages");
        setMessages(data || []);
    } catch (err) {
        console.error("[loadMessagesFromDB] Error:", err);
        setMessages([]);
    }
}

/**
 * Send a message and reload all messages from database
 * MUST follow exact flow: send → wait → reload from DB
 * @param {object} params - {selectedContact, conversationId, messageText, token, setMessages, setConversationId, setChatInput}
 */
export async function sendMessageAndReload(params) {
    const { selectedContact, conversationId, messageText, token, setMessages, setConversationId, setChatInput } = params;

    const text = messageText.trim();
    if (!text || !selectedContact) {
        console.error("[sendMessageAndReload] Invalid parameters");
        return false;
    }

    console.log("[sendMessageAndReload] Sending message to:", selectedContact.id);
    console.log("[sendMessageAndReload] Conversation ID:", conversationId);

    try {
        // STEP 1: POST message
        const res = await fetch("http://localhost:5000/api/messages", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
                conversationId: conversationId,
                recipientId: Number(selectedContact.id),
                body: text
            }),
        });

        if (!res.ok) {
            const errorText = await res.text();
            console.error("[sendMessageAndReload] Send failed:", errorText);
            alert(errorText || "Failed to send message");
            return false;
        }

        // STEP 2: Get response with conversation_id
        const data = await res.json();
        console.log("[sendMessageAndReload] ✅ Response:", data);

        if (!data.success) {
            console.error("[sendMessageAndReload] Server returned success=false");
            return false;
        }

        // STEP 3: Update conversation ID if new
        const finalConvId = data.conversation_id;
        if (!conversationId && finalConvId) {
            console.log("[sendMessageAndReload] New conversation created:", finalConvId);
      setConversation Id(finalConvId);
        }

        // STEP 4: Clear input
        setChatInput("");

        // STEP 5: RELOAD all messages from database (DATABASE IS SOURCE OF TRUTH)
        console.log("[sendMessageAndReload] 🔄 Reloading messages from DB...");
        await loadMessagesFromDB(finalConvId, token, setMessages);

        return true;
    } catch (err) {
        console.error("[sendMessageAndReload] Error:", err);
        return false;
    }
}

/**
 * Load conversation and messages when contact is selected
 * @param {object} params - {selectedContact, conversations, token, setConversationId, setMessages, setLoadingMessages}
 */
export async function loadConversationForContact(params) {
    const { selectedContact, conversations, token, setConversationId, setMessages, setLoadingMessages } = params;

    if (!selectedContact) {
        console.log("[loadConversationForContact] No contact selected");
        setMessages([]);
        return;
    }

    console.log("[loadConversationForContact] Selected Contact:", selectedContact);
    console.log("[loadConversationForContact] Contact ID:", selectedContact.id, "Type:", typeof selectedContact.id);

    setLoadingMessages(true);

    // Find conversation with NUMERIC comparison
    const convo = conversations.find(c => Number(c.other_user_id) === Number(selectedContact.id));
    console.log("[loadConversationForContact] Found conversation:", convo);

    if (convo) {
        setConversationId(convo.conversation_id);
        await loadMessagesFromDB(convo.conversation_id, token, setMessages);
    } else {
        console.log("[loadConversationForContact] No existing conversation");
        setConversationId(null);
        setMessages([]);
    }

    setLoadingMessages(false);
}
