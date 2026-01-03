// ====================================================================================
// COMPLETE BACKEND API INTEGRATION - Copy all to server/server.js
// ====================================================================================

// Add these imports at the top of server.js
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const PDFDocument = require('pdfkit');

// ----- MULTER CONFIGURATION FOR FILE UPLOADS -----
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = './uploads/project-documents';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
    fileFilter: function (req, file, cb) {
        const allowedTypes = /pdf|doc|docx|xls|xlsx|zip/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        if (extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only PDF, Word, Excel, and ZIP files allowed!'));
        }
    }
});

// ----- PASSWORD CHANGE API -----
app.put("/api/profile/change-password", authenticateToken, async (req, res) => {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Current and new passwords required" });
    }

    try {
        const [users] = await db.promise().query("SELECT password FROM users WHERE id = ?", [userId]);
        if (users.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        const isMatch = await bcrypt.compare(currentPassword, users[0].password);
        if (!isMatch) {
            return res.status(401).json({ message: "Current password is incorrect" });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await db.promise().query("UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?", [hashedPassword, userId]);

        res.json({ success: true, message: "Password changed successfully" });
    } catch (error) {
        console.error("Error changing password:", error);
        res.status(500).json({ message: "Error changing password" });
    }
});

// ----- DOCUMENT MANAGEMENT APIs -----

// Upload document
app.post("/api/projects/upload-document", authenticateToken, upload.single('file'), async (req, res) => {
    const userId = req.user.id;
    const { projectId } = req.body;

    if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
    }

    try {
        const [result] = await db.promise().query(
            `INSERT INTO file_attachments (project_id, uploaded_by, file_name, file_path, file_size, file_type)
       VALUES (?, ?, ?, ?, ?, ?)`,
            [projectId, userId, req.file.originalname, req.file.path, req.file.size, req.file.mimetype]
        );

        const [project] = await db.promise().query("SELECT client_id FROM projects WHERE project_id = ?", [projectId]);
        if (project.length > 0) {
            await db.promise().query(
                `INSERT INTO notifications (user_id, type, title, message, related_id)
         VALUES (?, 'document', ?, ?, ?)`,
                [project[0].client_id, 'New Document Uploaded', `${req.file.originalname} added to project`, projectId]
            );
        }

        res.json({ success: true, attachment_id: result.insertId });
    } catch (error) {
        console.error("Error uploading document:", error);
        if (req.file && req.file.path) fs.unlinkSync(req.file.path);
        res.status(500).json({ message: "Error uploading document" });
    }
});

// Get project documents
app.get("/api/projects/:projectId/documents", authenticateToken, async (req, res) => {
    const { projectId } = req.params;
    try {
        const [documents] = await db.promise().query(
            `SELECT fa.*, u.name as uploader_name FROM file_attachments fa
       LEFT JOIN users u ON fa.uploaded_by = u.id
       WHERE fa.project_id = ? ORDER BY fa.uploaded_at DESC`,
            [projectId]
        );
        res.json({ documents });
    } catch (error) {
        console.error("Error fetching documents:", error);
        res.status(500).json({ message: "Error fetching documents" });
    }
});

// Download document
app.get("/api/projects/documents/:docId/download", authenticateToken, async (req, res) => {
    const { docId } = req.params;
    try {
        const [documents] = await db.promise().query("SELECT * FROM file_attachments WHERE attachment_id = ?", [docId]);
        if (documents.length === 0) {
            return res.status(404).json({ message: "Document not found" });
        }

        const document = documents[0];
        if (!fs.existsSync(document.file_path)) {
            return res.status(404).json({ message: "File not found on server" });
        }

        res.download(document.file_path, document.file_name);
    } catch (error) {
        console.error("Error downloading document:", error);
        res.status(500).json({ message: "Error downloading document" });
    }
});

// ----- PROJECT DETAIL APIs -----

// Get single project
app.get("/api/projects/:projectId", authenticateToken, async (req, res) => {
    const { projectId } = req.params;
    try {
        const [projects] = await db.promise().query(
            `SELECT p.*, u.name as client_name, u.email as client_email
       FROM projects p
       LEFT JOIN users u ON p.client_id = u.id
       WHERE p.project_id = ?`,
            [projectId]
        );

        if (projects.length === 0) {
            return res.status(404).json({ message: "Project not found" });
        }

        res.json(projects[0]);
    } catch (error) {
        console.error("Error fetching project:", error);
        res.status(500).json({ message: "Error fetching project" });
    }
});

// Update project status
app.put("/api/projects/:projectId/status", authenticateToken, async (req, res) => {
    const { projectId } = req.params;
    const { status, overall_progress, completion_notes } = req.body;

    try {
        const updates = { status, updated_at: new Date() };
        if (overall_progress !== undefined) updates.overall_progress = overall_progress;
        if (status === "Completed") {
            updates.completed_at = new Date();
            if (completion_notes) updates.completion_notes = completion_notes;
        }

        const setClauses = Object.keys(updates).map(key => `${key} = ?`).join(', ');
        await db.promise().query(`UPDATE projects SET ${setClauses} WHERE project_id = ?`, [...Object.values(updates), projectId]);

        const [project] = await db.promise().query("SELECT client_id, project_name FROM projects WHERE project_id = ?", [projectId]);
        if (project.length > 0) {
            await db.promise().query(
                `INSERT INTO notifications (user_id, type, title, message, related_id)
         VALUES (?, 'project_status', ?, ?, ?)`,
                [project[0].client_id, 'Project Status Updated', `${project[0].project_name} status: ${status}`, projectId]
            );
        }

        res.json({ success: true });
    } catch (error) {
        console.error("Error updating project:", error);
        res.status(500).json({ message: "Error updating project" });
    }
});

// Generate PDF report
app.get("/api/projects/:projectId/report/pdf", authenticateToken, async (req, res) => {
    const { projectId } = req.params;
    try {
        const [project] = await db.promise().query(
            `SELECT p.*, u.name as client_name FROM projects p
       LEFT JOIN users u ON p.client_id = u.id WHERE p.project_id = ?`,
            [projectId]
        );

        if (project.length === 0) {
            return res.status(404).json({ message: "Project not found" });
        }

        const proj = project[0];
        const [milestones] = await db.promise().query("SELECT * FROM milestones WHERE project_id = ?", [projectId]);
        const [documents] = await db.promise().query("SELECT * FROM file_attachments WHERE project_id = ?", [projectId]);

        const doc = new PDFDocument();
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=project-${projectId}-report.pdf`);

        doc.pipe(res);
        doc.fontSize(20).text('Project Report', { align: 'center' });
        doc.moveDown();
        doc.fontSize(16).text(proj.project_name, { underline: true });
        doc.fontSize(12).text(`Client: ${proj.client_name}`);
        doc.text(`Status: ${proj.status}`);
        doc.text(`Progress: ${proj.overall_progress || 0}%`);
        doc.text(`Budget: $${proj.payment_amount || 0}`);
        doc.moveDown();

        if (proj.short_description) {
            doc.fontSize(14).text('Description', { underline: true });
            doc.fontSize(10).text(proj.short_description);
            doc.moveDown();
        }

        doc.fontSize(14).text('Milestones', { underline: true });
        if (milestones.length > 0) {
            milestones.forEach(m => doc.fontSize(10).text(`• ${m.title} - ${m.status} (${m.progress || 0}%)`));
        } else {
            doc.fontSize(10).text('No milestones set');
        }
        doc.moveDown();

        doc.fontSize(14).text('Documents', { underline: true });
        if (documents.length > 0) {
            documents.forEach(d => doc.fontSize(10).text(`• ${d.file_name}`));
        } else {
            doc.fontSize(10).text('No documents uploaded');
        }

        doc.fontSize(8).text(`Generated: ${new Date().toLocaleDateString()}`, { align: 'center' });
        doc.end();
    } catch (error) {
        console.error("Error generating report:", error);
        res.status(500).json({ message: "Error generating report" });
    }
});

// ----- CSV/PDF EXPORT APIs (for manager reports page) -----

// CSV Export
app.get("/api/manager/reports/export/csv", authenticateToken, async (req, res) => {
    const userId = req.user.id;
    try {
        const [projects] = await db.promise().query(
            `SELECT p.project_name, p.status, p.overall_progress, p.due_date, u.name as client_name
       FROM projects p JOIN users u ON p.client_id = u.id WHERE p.manager_id = ?`,
            [userId]
        );

        const csv = [
            'Project Name,Status,Progress,Due Date,Client Name',
            ...projects.map(p => `"${p.project_name}","${p.status}","${p.overall_progress}%","${p.due_date || 'N/A'}","${p.client_name}"`)
        ].join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=projects-report.csv');
        res.send(csv);
    } catch (error) {
        console.error("Error exporting CSV:", error);
        res.status(500).json({ message: "Error exporting data" });
    }
});

// PDF Export
app.get("/api/manager/reports/export/pdf", authenticateToken, async (req, res) => {
    const userId = req.user.id;
    try {
        const [projects] = await db.promise().query(
            `SELECT p.project_name, p.status, p.overall_progress, u.name as client_name
       FROM projects p JOIN users u ON p.client_id = u.id WHERE p.manager_id = ?`,
            [userId]
        );

        const doc = new PDFDocument();
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=all-projects-report.pdf');

        doc.pipe(res);
        doc.fontSize(20).text('All Projects Report', { align: 'center' });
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

// ----- NOTIFICATIONS APIs -----

app.get("/api/notifications", authenticateToken, async (req, res) => {
    const userId = req.user.id;
    try {
        const [notifications] = await db.promise().query(
            "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50",
            [userId]
        );
        res.json({ notifications });
    } catch (error) {
        console.error("Error fetching notifications:", error);
        res.status(500).json({ message: "Error fetching notifications" });
    }
});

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
        console.error("Error updating notification:", error);
        res.status(500).json({ message: "Error updating notification" });
    }
});

// ----- PROJECT UPDATES APIs -----

app.get("/api/manager/projects", authenticateToken, async (req, res) => {
    const userId = req.user.id;
    try {
        const [projects] = await db.promise().query(
            `SELECT p.*, u.name as client_name FROM projects p
       JOIN users u ON p.client_id = u.id WHERE p.manager_id = ?`,
            [userId]
        );
        res.json({ projects });
    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ message: "Error fetching projects" });
    }
});

app.post("/api/projects/:projectId/updates", authenticateToken, async (req, res) => {
    const { projectId } = req.params;
    const managerId = req.user.id;
    const { title, message, progress_percentage, update_type } = req.body;

    try {
        const [result] = await db.promise().query(
            `INSERT INTO project_updates (project_id, manager_id, title, message, progress_percentage, update_type)
       VALUES (?, ?, ?, ?, ?, ?)`,
            [projectId, managerId, title, message, progress_percentage || 0, update_type || 'general']
        );

        if (progress_percentage !== undefined) {
            await db.promise().query("UPDATE projects SET overall_progress = ? WHERE project_id = ?", [progress_percentage, projectId]);
        }

        const [project] = await db.promise().query("SELECT client_id FROM projects WHERE project_id = ?", [projectId]);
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
