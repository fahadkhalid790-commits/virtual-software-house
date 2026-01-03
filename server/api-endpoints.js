// ======================
// BACKEND API ENDPOINTS
// Add these to server/server.js
// ======================

// ==================== PASSWORD CHANGE ====================
app.put("/api/profile/change-password", authenticateToken, async (req, res) => {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Current and new passwords are required" });
    }

    try {
        // Get user's current password
        const [users] = await db.promise().query(
            "SELECT password FROM users WHERE id = ?",
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        const user = users[0];

        // Verify current password
        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Current password is incorrect" });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password
        await db.promise().query(
            "UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?",
            [hashedPassword, userId]
        );

        res.json({ success: true, message: "Password changed successfully" });
    } catch (error) {
        console.error("Error changing password:", error);
        res.status(500).json({ message: "Error changing password" });
    }
});

// ==================== PROJECT UPDATES ====================

// Get manager's projects
app.get("/api/manager/projects", authenticateToken, async (req, res) => {
    const userId = req.user.id;

    try {
        const [projects] = await db.promise().query(
            `SELECT p.*, u.name as client_name, u.email as client_email
       FROM projects p
       JOIN users u ON p.client_id = u.id
       WHERE p.manager_id = ?
       ORDER BY p.updated_at DESC`,
            [userId]
        );

        res.json({ projects });
    } catch (error) {
        console.error("Error fetching manager projects:", error);
        res.status(500).json({ message: "Error fetching projects" });
    }
});

// Get project updates
app.get("/api/projects/:projectId/updates", authenticateToken, async (req, res) => {
    const { projectId } = req.params;

    try {
        const [updates] = await db.promise().query(
            `SELECT pu.*, u.name as manager_name
       FROM project_updates pu
       JOIN users u ON pu.manager_id = u.id
       WHERE pu.project_id = ?
       ORDER BY pu.created_at DESC`,
            [projectId]
        );

        res.json({ updates });
    } catch (error) {
        console.error("Error fetching updates:", error);
        res.status(500).json({ message: "Error fetching updates" });
    }
});

// Create project update
app.post("/api/projects/:projectId/updates", authenticateToken, async (req, res) => {
    const { projectId } = req.params;
    const managerId = req.user.id;
    const { title, message, progress_percentage, update_type } = req.body;

    if (!title || !message) {
        return res.status(400).json({ message: "Title and message are required" });
    }

    try {
        // Insert update
        const [result] = await db.promise().query(
            `INSERT INTO project_updates (project_id, manager_id, title, message, progress_percentage, update_type)
       VALUES (?, ?, ?, ?, ?, ?)`,
            [projectId, managerId, title, message, progress_percentage || 0, update_type || 'general']
        );

        // Update project progress
        if (progress_percentage !== undefined) {
            await db.promise().query(
                "UPDATE projects SET overall_progress = ? WHERE project_id = ?",
                [progress_percentage, projectId]
            );
        }

        // Create notification for client
        const [project] = await db.promise().query(
            "SELECT client_id FROM projects WHERE project_id = ?",
            [projectId]
        );

        if (project.length > 0) {
            await db.promise().query(
                `INSERT INTO notifications (user_id, type, title, message, related_id)
         VALUES (?, 'project_update', ?, ?, ?)`,
                [project[0].client_id, `Update: ${title}`, message, projectId]
            );
        }

        res.json({ success: true, update_id: result.insertId });
    } catch (error) {
        console.error("Error creating update:", error);
        res.status(500).json({ message: "Error creating update" });
    }
});

// ==================== EXPORT ENDPOINTS ====================

// Export reports as CSV
app.get("/api/manager/reports/export/csv", authenticateToken, async (req, res) => {
    const userId = req.user.id;

    try {
        const [projects] = await db.promise().query(
            `SELECT p.project_name, p.status, p.overall_progress, p.due_date,
              u.name as client_name, u.email as client_email
       FROM projects p
       JOIN users u ON p.client_id = u.id
       WHERE p.manager_id = ?
       ORDER BY p.updated_at DESC`,
            [userId]
        );

        // Create CSV
        const csv = [
            'Project Name,Status,Progress,Due Date,Client Name,Client Email',
            ...projects.map(p =>
                `"${p.project_name}","${p.status}","${p.overall_progress}%","${p.due_date || 'N/A'}","${p.client_name}","${p.client_email}"`
            )
        ].join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=projects-report.csv');
        res.send(csv);
    } catch (error) {
        console.error("Error exporting CSV:", error);
        res.status(500).json({ message: "Error exporting data" });
    }
});

// Export reports as PDF (requires pdf library like 'pdfkit')
app.get("/api/manager/reports/export/pdf", authenticateToken, async (req, res) => {
    // Note: This requires installing 'pdfkit': npm install pdfkit
    const PDFDocument = require('pdfkit');
    const userId = req.user.id;

    try {
        const [projects] = await db.promise().query(
            `SELECT p.project_name, p.status, p.overall_progress, p.due_date,
              u.name as client_name
       FROM projects p
       JOIN users u ON p.client_id = u.id
       WHERE p.manager_id = ?
       ORDER BY p.updated_at DESC`,
            [userId]
        );

        const doc = new PDFDocument();
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=projects-report.pdf');

        doc.pipe(res);

        doc.fontSize(20).text('Project Reports', { align: 'center' });
        doc.moveDown();

        projects.forEach(p => {
            doc.fontSize(12).text(`${p.project_name} - ${p.status} (${p.overall_progress}%)`);
            doc.fontSize(10).text(`Client: ${p.client_name}`);
            doc.moveDown();
        });

        doc.end();
    } catch (error) {
        console.error("Error exporting PDF:", error);
        res.status(500).json({ message: "Error exporting data" });
    }
});

// ==================== NOTIFICATIONS ====================

// Get user notifications
app.get("/api/notifications", authenticateToken, async (req, res) => {
    const userId = req.user.id;

    try {
        const [notifications] = await db.promise().query(
            `SELECT * FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 50`,
            [userId]
        );

        res.json({ notifications });
    } catch (error) {
        console.error("Error fetching notifications:", error);
        res.status(500).json({ message: "Error fetching notifications" });
    }
});

// Mark notification as read
app.put("/api/notifications/:id/read", authenticateToken, async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    try {
        await db.promise().query(
            "UPDATE notifications SET is_read = 1 WHERE notification_id = ? AND user_id = ?",
            [id, userId]
        );

        res.json({ success: true });
    } catch (error) {
        console.error("Error marking notification as read:", error);
        res.status(500).json({ message: "Error updating notification" });
    }
});
