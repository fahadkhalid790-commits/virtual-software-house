const multer = require("multer");
const path = require("path");
const fs = require("fs");

module.exports = function (app, db, authenticateToken) {

    // ==================== SUPPORT & HELP DESK SYSTEM ====================

    // Helper: Generate unique ticket number
    async function generateTicketNumber() {
        const [rows] = await db.promise().query("SELECT COUNT(*) as count FROM support_tickets");
        const count = rows[0].count + 1;
        return `TKT-${String(count).padStart(5, '0')}`;
    }

    // Helper: Log ticket activity
    async function logTicketActivity(ticketId, userId, action, details = null) {
        await db.promise().query(
            "INSERT INTO support_ticket_activity (ticket_id, user_id, action, details) VALUES (?, ?, ?, ?)",
            [ticketId, userId, action, details]
        );
    }

    // Configure multer for ticket attachments
    const ticketStorage = multer.diskStorage({
        destination: (req, file, cb) => {
            const uploadPath = path.join(__dirname, "uploads", "tickets");
            if (!fs.existsSync(uploadPath)) {
                fs.mkdirSync(uploadPath, { recursive: true });
            }
            cb(null, uploadPath);
        },
        filename: (req, file, cb) => {
            const uniqueName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}${path.extname(file.originalname)}`;
            cb(null, uniqueName);
        }
    });

    const uploadTicketAttachment = multer({
        storage: ticketStorage,
        limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
        fileFilter: (req, file, cb) => {
            const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt/;
            const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
            const mimetype = allowedTypes.test(file.mimetype);
            if (mimetype && extname) {
                return cb(null, true);
            }
            cb(new Error("Only images, PDFs, and documents are allowed"));
        }
    });

    // ===== CLIENT ENDPOINTS =====

    // POST /api/support/tickets - Create new ticket
    app.post("/api/support/tickets", authenticateToken, uploadTicketAttachment.single("attachment"), async (req, res) => {
        try {
            const { subject, description, category, priority } = req.body;
            const userId = req.user.id;

            if (!subject || !description) {
                return res.status(400).json({ error: "Subject and description are required" });
            }

            const ticketNumber = await generateTicketNumber();
            const attachmentUrl = req.file ? `/uploads/tickets/${req.file.filename}` : null;

            const [result] = await db.promise().query(
                `INSERT INTO support_tickets (ticket_number, user_id, subject, description, category, priority) 
             VALUES (?, ?, ?, ?, ?, ?)`,
                [ticketNumber, userId, subject, description, category || 'General', priority || 'Medium']
            );

            const ticketId = result.insertId;

            // Add initial message to conversation
            await db.promise().query(
                `INSERT INTO support_ticket_messages (ticket_id, sender_id, sender_role, message, attachment_url) 
             VALUES (?, ?, ?, ?, ?)`,
                [ticketId, userId, req.user.role, description, attachmentUrl]
            );

            // Log activity
            await logTicketActivity(ticketId, userId, 'created', `Ticket created with priority: ${priority || 'Medium'}`);

            res.status(201).json({
                ticket_id: ticketId,
                ticket_number: ticketNumber,
                message: "Ticket created successfully"
            });

        } catch (error) {
            console.error("Create Ticket Error:", error);
            res.status(500).json({ error: error.message });
        }
    });

    // GET /api/support/tickets - List user's tickets
    app.get("/api/support/tickets", authenticateToken, async (req, res) => {
        try {
            const userId = req.user.id;
            const { status, priority, search } = req.query;

            let query = `
            SELECT t.*, u.name as client_name, a.name as assigned_to_name,
                   COUNT(DISTINCT m.message_id) as message_count
            FROM support_tickets t
            LEFT JOIN users u ON t.user_id = u.id
            LEFT JOIN users a ON t.assigned_to = a.id
            LEFT JOIN support_ticket_messages m ON t.ticket_id = m.ticket_id
            WHERE t.user_id = ?
        `;
            const params = [userId];

            if (status) {
                query += ` AND t.status = ?`;
                params.push(status);
            }
            if (priority) {
                query += ` AND t.priority = ?`;
                params.push(priority);
            }
            if (search) {
                query += ` AND (t.subject LIKE ? OR t.ticket_number LIKE ?)`;
                params.push(`%${search}%`, `%${search}%`);
            }

            query += ` GROUP BY t.ticket_id ORDER BY t.created_at DESC`;

            const [tickets] = await db.promise().query(query, params);
            res.json(tickets);

        } catch (error) {
            console.error("List Tickets Error:", error);
            res.status(500).json({ error: error.message });
        }
    });

    // GET /api/support/tickets/:id - Get ticket details with conversation
    app.get("/api/support/tickets/:id", authenticateToken, async (req, res) => {
        try {
            const ticketId = req.params.id;
            const userId = req.user.id;

            // Get ticket details
            const [tickets] = await db.promise().query(
                `SELECT t.*, u.name as client_name, a.name as assigned_to_name
             FROM support_tickets t
             LEFT JOIN users u ON t.user_id = u.id
             LEFT JOIN users a ON t.assigned_to = a.id
             WHERE t.ticket_id = ? AND t.user_id = ?`,
                [ticketId, userId]
            );

            if (tickets.length === 0) {
                return res.status(404).json({ error: "Ticket not found" });
            }

            // Get conversation messages
            const [messages] = await db.promise().query(
                `SELECT m.*, u.name as sender_name
             FROM support_ticket_messages m
             LEFT JOIN users u ON m.sender_id = u.id
             WHERE m.ticket_id = ? AND m.is_internal_note = 0
             ORDER BY m.created_at ASC`,
                [ticketId]
            );

            // Get activity log
            const [activity] = await db.promise().query(
                `SELECT a.*, u.name as user_name
             FROM support_ticket_activity a
             LEFT JOIN users u ON a.user_id = u.id
             WHERE a.ticket_id = ?
             ORDER BY a.created_at DESC`,
                [ticketId]
            );

            res.json({
                ticket: tickets[0],
                messages,
                activity
            });

        } catch (error) {
            console.error("Get Ticket Error:", error);
            res.status(500).json({ error: error.message });
        }
    });

    // POST /api/support/tickets/:id/reply - Add reply to ticket
    app.post("/api/support/tickets/:id/reply", authenticateToken, uploadTicketAttachment.single("attachment"), async (req, res) => {
        try {
            const ticketId = req.params.id;
            const userId = req.user.id;
            const { message } = req.body;

            if (!message) {
                return res.status(400).json({ error: "Message is required" });
            }

            // Verify ownership
            const [tickets] = await db.promise().query(
                "SELECT * FROM support_tickets WHERE ticket_id = ? AND user_id = ?",
                [ticketId, userId]
            );

            if (tickets.length === 0) {
                return res.status(404).json({ error: "Ticket not found" });
            }

            const attachmentUrl = req.file ? `/uploads/tickets/${req.file.filename}` : null;

            await db.promise().query(
                `INSERT INTO support_ticket_messages (ticket_id, sender_id, sender_role, message, attachment_url) 
             VALUES (?, ?, ?, ?, ?)`,
                [ticketId, userId, req.user.role, message, attachmentUrl]
            );

            // Update last_response_at
            await db.promise().query(
                "UPDATE support_tickets SET last_response_at = NOW() WHERE ticket_id = ?",
                [ticketId]
            );

            // Log activity
            await logTicketActivity(ticketId, userId, 'replied', 'Client added a reply');

            res.json({ message: "Reply added successfully" });

        } catch (error) {
            console.error("Reply Ticket Error:", error);
            res.status(500).json({ error: error.message });
        }
    });

    // POST /api/support/tickets/:id/close - Close ticket
    app.post("/api/support/tickets/:id/close", authenticateToken, async (req, res) => {
        try {
            const ticketId = req.params.id;
            const userId = req.user.id;

            const [tickets] = await db.promise().query(
                "SELECT * FROM support_tickets WHERE ticket_id = ? AND user_id = ?",
                [ticketId, userId]
            );

            if (tickets.length === 0) {
                return res.status(404).json({ error: "Ticket not found" });
            }

            await db.promise().query(
                "UPDATE support_tickets SET status = 'Closed' WHERE ticket_id = ?",
                [ticketId]
            );

            await logTicketActivity(ticketId, userId, 'closed', 'Ticket closed by client');

            res.json({ message: "Ticket closed successfully" });

        } catch (error) {
            console.error("Close Ticket Error:", error);
            res.status(500).json({ error: error.message });
        }
    });

    // ===== ADMIN ENDPOINTS =====

    // GET /api/admin/support/tickets - List all tickets (admin view)
    app.get("/api/admin/support/tickets", authenticateToken, async (req, res) => {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: "Admin access required" });
        }

        try {
            const { status, priority, assigned_to, search } = req.query;

            let query = `
            SELECT t.*, u.name as client_name, u.email as client_email, 
                   a.name as assigned_to_name,
                   COUNT(DISTINCT m.message_id) as message_count,
                   MAX(m.created_at) as last_message_at
            FROM support_tickets t
            LEFT JOIN users u ON t.user_id = u.id
            LEFT JOIN users a ON t.assigned_to = a.id
            LEFT JOIN support_ticket_messages m ON t.ticket_id = m.ticket_id
            WHERE 1=1
        `;
            const params = [];

            if (status) {
                query += ` AND t.status = ?`;
                params.push(status);
            }
            if (priority) {
                query += ` AND t.priority = ?`;
                params.push(priority);
            }
            if (assigned_to) {
                query += ` AND t.assigned_to = ?`;
                params.push(assigned_to);
            }
            if (search) {
                query += ` AND (t.subject LIKE ? OR t.ticket_number LIKE ? OR u.name LIKE ?)`;
                params.push(`%${search}%`, `%${search}%`, `%${search}%`);
            }

            query += ` GROUP BY t.ticket_id ORDER BY t.created_at DESC`;

            const [tickets] = await db.promise().query(query, params);
            res.json(tickets);

        } catch (error) {
            console.error("Admin List Tickets Error:", error);
            res.status(500).json({ error: error.message });
        }
    });

    // PUT /api/admin/support/tickets/:id/assign - Assign ticket to agent
    app.put("/api/admin/support/tickets/:id/assign", authenticateToken, async (req, res) => {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: "Admin access required" });
        }

        try {
            const ticketId = req.params.id;
            const { assigned_to } = req.body;

            await db.promise().query(
                "UPDATE support_tickets SET assigned_to = ? WHERE ticket_id = ?",
                [assigned_to, ticketId]
            );

            await logTicketActivity(ticketId, req.user.id, 'assigned', `Assigned to user ID: ${assigned_to}`);

            res.json({ message: "Ticket assigned successfully" });

        } catch (error) {
            console.error("Assign Ticket Error:", error);
            res.status(500).json({ error: error.message });
        }
    });

    // PUT /api/admin/support/tickets/:id/status - Update ticket status
    app.put("/api/admin/support/tickets/:id/status", authenticateToken, async (req, res) => {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: "Admin access required" });
        }

        try {
            const ticketId = req.params.id;
            const { status } = req.body;

            await db.promise().query(
                "UPDATE support_tickets SET status = ? WHERE ticket_id = ?",
                [status, ticketId]
            );

            await logTicketActivity(ticketId, req.user.id, 'status_changed', `Status changed to: ${status}`);

            res.json({ message: "Status updated successfully" });

        } catch (error) {
            console.error("Update Status Error:", error);
            res.status(500).json({ error: error.message });
        }
    });

    // POST /api/admin/support/tickets/:id/note - Add internal note
    app.post("/api/admin/support/tickets/:id/note", authenticateToken, async (req, res) => {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: "Admin access required" });
        }

        try {
            const ticketId = req.params.id;
            const { message } = req.body;

            await db.promise().query(
                `INSERT INTO support_ticket_messages (ticket_id, sender_id, sender_role, message, is_internal_note) 
             VALUES (?, ?, ?, ?, 1)`,
                [ticketId, req.user.id, 'admin', message]
            );

            await logTicketActivity(ticketId, req.user.id, 'note_added', 'Internal note added');

            res.json({ message: "Note added successfully" });

        } catch (error) {
            console.error("Add Note Error:", error);
            res.status(500).json({ error: error.message });
        }
    });

    // POST /api/admin/support/tickets/:id/reply - Admin reply to ticket
    app.post("/api/admin/support/tickets/:id/reply", authenticateToken, uploadTicketAttachment.single("attachment"), async (req, res) => {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ error: "Admin access required" });
        }

        try {
            const ticketId = req.params.id;
            const { message } = req.body;

            const attachmentUrl = req.file ? `/uploads/tickets/${req.file.filename}` : null;

            await db.promise().query(
                `INSERT INTO support_ticket_messages (ticket_id, sender_id, sender_role, message, attachment_url) 
             VALUES (?, ?, ?, ?, ?)`,
                [ticketId, req.user.id, 'admin', message, attachmentUrl]
            );

            await db.promise().query(
                "UPDATE support_tickets SET last_response_at = NOW(), status = 'In Progress' WHERE ticket_id = ?",
                [ticketId]
            );

            await logTicketActivity(ticketId, req.user.id, 'replied', 'Admin replied to ticket');

            res.json({ message: "Reply sent successfully" });

        } catch (error) {
            console.error("Admin Reply Error:", error);
            res.status(500).json({ error: error.message });
        }
    });

    // ==================== END SUPPORT SYSTEM ====================

}; // End module.exports
