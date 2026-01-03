// ==================== DOCUMENT MANAGEMENT APIs ====================
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for file uploads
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
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    },
    fileFilter: function (req, file, cb) {
        const allowedTypes = /pdf|doc|docx|xls|xlsx|zip/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (extname && mimetype) {
            return cb(null, true);
        } else {
            cb(new Error('Only PDF, Word, Excel, and ZIP files are allowed!'));
        }
    }
});

// Upload document to project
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

        // Create notification for client
        const [project] = await db.promise().query(
            "SELECT client_id FROM projects WHERE project_id = ?",
            [projectId]
        );

        if (project.length > 0) {
            await db.promise().query(
                `INSERT INTO notifications (user_id, type, title, message, related_id)
         VALUES (?, 'document', ?, ?, ?)`,
                [project[0].client_id, 'New Document Uploaded', `${req.file.originalname} has been added to your project`, projectId]
            );
        }

        res.json({
            success: true,
            attachment_id: result.insertId,
            message: "Document uploaded successfully"
        });
    } catch (error) {
        console.error("Error uploading document:", error);
        // Delete the uploaded file if database insert fails
        if (req.file && req.file.path) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({ message: "Error uploading document" });
    }
});

// Get project documents
app.get("/api/projects/:projectId/documents", authenticateToken, async (req, res) => {
    const { projectId } = req.params;

    try {
        const [documents] = await db.promise().query(
            `SELECT fa.*, u.name as uploader_name, u.email as uploader_email
       FROM file_attachments fa
       LEFT JOIN users u ON fa.uploaded_by = u.id
       WHERE fa.project_id = ?
       ORDER BY fa.uploaded_at DESC`,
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
        const [documents] = await db.promise().query(
            "SELECT * FROM file_attachments WHERE attachment_id = ?",
            [docId]
        );

        if (documents.length === 0) {
            return res.status(404).json({ message: "Document not found" });
        }

        const document = documents[0];
        const filePath = document.file_path;

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ message: "File not found on server" });
        }

        res.download(filePath, document.file_name);
    } catch (error) {
        console.error("Error downloading document:", error);
        res.status(500).json({ message: "Error downloading document" });
    }
});

// Delete document (optional - for managers/admins)
app.delete("/api/projects/documents/:docId", authenticateToken, async (req, res) => {
    const { docId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    try {
        // Check if user is manager/admin
        if (userRole !== 'manager' && userRole !== 'admin') {
            return res.status(403).json({ message: "Unauthorized" });
        }

        const [documents] = await db.promise().query(
            "SELECT * FROM file_attachments WHERE attachment_id = ?",
            [docId]
        );

        if (documents.length === 0) {
            return res.status(404).json({ message: "Document not found" });
        }

        const document = documents[0];

        // Delete file from filesystem
        if (fs.existsSync(document.file_path)) {
            fs.unlinkSync(document.file_path);
        }

        // Delete from database
        await db.promise().query(
            "DELETE FROM file_attachments WHERE attachment_id = ?",
            [docId]
        );

        res.json({ success: true, message: "Document deleted successfully" });
    } catch (error) {
        console.error("Error deleting document:", error);
        res.status(500).json({ message: "Error deleting document" });
    }
});

// ==================== PROJECT STATUS UPDATE (Enhanced) ====================

app.put("/api/projects/:projectId/status", authenticateToken, async (req, res) => {
    const { projectId } = req.params;
    const { status, completion_notes } = req.body;
    const userId = req.user.id;

    if (!status) {
        return res.status(400).json({ message: "Status is required" });
    }

    try {
        const updateFields = { status, updated_at: new Date() };

        // If completing the project, add completion timestamp and notes
        if (status === "Completed") {
            updateFields.completed_at = new Date();
            if (completion_notes) {
                updateFields.completion_notes = completion_notes;
            }
        }

        const setClauses = Object.keys(updateFields).map(key => `${key} = ?`).join(', ');
        const values = [...Object.values(updateFields), projectId];

        await db.promise().query(
            `UPDATE projects SET ${setClauses} WHERE project_id = ?`,
            values
        );

        // Notify client about status change
        const [project] = await db.promise().query(
            "SELECT client_id, project_name FROM projects WHERE project_id = ?",
            [projectId]
        );

        if (project.length > 0) {
            await db.promise().query(
                `INSERT INTO notifications (user_id, type, title, message, related_id)
         VALUES (?, 'project_status', ?, ?, ?)`,
                [
                    project[0].client_id,
                    `Project Status Updated`,
                    `${project[0].project_name} status changed to: ${status}`,
                    projectId
                ]
            );
        }

        res.json({ success: true, message: "Project status updated successfully" });
    } catch (error) {
        console.error("Error updating project status:", error);
        res.status(500).json({ message: "Error updating project status" });
    }
});
