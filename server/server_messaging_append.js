// POST /api/messages - Send a new message
app.post("/api/messages", authenticateToken, (req, res) => {
    const senderId = req.user.id;
    const senderRole = req.user.role;
    const { recipientId, body, conversationId } = req.body;

    console.log("[POST /api/messages] Sender:", senderId, senderRole, "Recipient:", recipientId);

    if (!body || !body.trim()) {
        return res.status(400).json({ error: "Message body is required" });
    }

    if (!recipientId) {
        return res.status(400).json({ error: "Recipient ID is required" });
    }

    const messageBody = body.trim();

    // Function to insert message and return COMPLETE response
    const insertMessage = (convId) => {
        const insertSql = "INSERT INTO messages (conversation_id, sender_id, sender_role, body) VALUES (?, ?, ?, ?)";

        db.query(insertSql, [convId, senderId, senderRole, messageBody], (insertErr, insertResult) => {
            if (insertErr) {
                console.error("[POST /api/messages] Error inserting:", insertErr);
                return res.status(500).json({ error: "Failed to send message" });
            }

            console.log("[POST /api/messages] ✅ Message saved, ID:", insertResult.insertId);

            // Update conversation timestamp
            db.query("UPDATE conversations SET last_message_at = NOW() WHERE conversation_id = ?", [convId], (updateErr) => {
                if (updateErr) console.error("[POST /api/messages] Timestamp update error:", updateErr);

                // Return EXACT response structure
                res.status(201).json({
                    success: true,
                    conversation_id: convId,
                    message: {
                        message_id: insertResult.insertId,
                        conversation_id: convId,
                        sender_id: senderId,
                        sender_role: senderRole,
                        body: messageBody,
                        sent_at: new Date().toISOString()
                    }
                });
            });
        });
    };

    // If conversation ID provided, use it
    if (conversationId) {
        insertMessage(conversationId);
    } else {
        // Check if conversation exists
        const checkSql = "SELECT conversation_id FROM conversations WHERE (user1_id = ? AND user2_id = ?) OR (user1_id = ? AND user2_id = ?)";

        db.query(checkSql, [senderId, recipientId, recipientId, senderId], (checkErr, checkResults) => {
            if (checkErr) {
                console.error("[POST /api/messages] Check error:", checkErr);
                return res.status(500).json({ error: "Database error" });
            }

            if (checkResults && checkResults.length > 0) {
                // Conversation exists
                insertMessage(checkResults[0].conversation_id);
            } else {
                // Create new conversation
                db.query("SELECT role FROM users WHERE id = ?", [recipientId], (roleErr, roleResults) => {
                    if (roleErr || !roleResults || roleResults.length === 0) {
                        return res.status(404).json({ error: "Recipient not found" });
                    }

                    const recipientRole = roleResults[0].role;
                    db.query("INSERT INTO conversations (user1_id, user1_role, user2_id, user2_role, last_message_at) VALUES (?, ?, ?, ?, NOW())",
                        [senderId, senderRole, recipientId, recipientRole],
                        (createErr, createResult) => {
                            if (createErr) {
                                console.error("[POST /api/messages] Create error:", createErr);
                                return res.status(500).json({ error: "Failed to create conversation" });
                            }
                            insertMessage(createResult.insertId);
                        }
                    );
                });
            }
        });
    }
});

// ==================== END MESSAGING SYSTEM APIs ====================

// Import Support System APIs
require("./support_apis.js")(app, db, authenticateToken);

// ---------------------- Start Server ----------------------
app.listen(5000, () => console.log("🚀 Server running on port 5000"));
