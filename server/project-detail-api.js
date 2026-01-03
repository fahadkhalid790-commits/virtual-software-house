// ==================== PROJECT DETAIL APIs ====================

// Get single project details
app.get("/api/projects/:projectId", authenticateToken, async (req, res) => {
    const { projectId } = req.params;

    try {
        const [projects] = await db.promise().query(
            `SELECT p.*, u.name as client_name, u.email as client_email, m.name as manager_name
       FROM projects p
       LEFT JOIN users u ON p.client_id = u.id
       LEFT JOIN users m ON p.manager_id = m.id
       WHERE p.project_id = ?`,
            [projectId]
        );

        if (projects.length === 0) {
            return res.status(404).json({ message: "Project not found" });
        }

        res.json(projects[0]);
    } catch (error) {
        console.error("Error fetching project:", error);
        res.status(500).json({ message: "Error fetching project details" });
    }
});

// Generate project-specific PDF report
app.get("/api/projects/:projectId/report/pdf", authenticateToken, async (req, res) => {
    const { projectId } = req.params;
    const PDFDocument = require('pdfkit');

    try {
        const [project] = await db.promise().query(
            `SELECT p.*, u.name as client_name, u.email as client_email
       FROM projects p
       LEFT JOIN users u ON p.client_id = u.id
       WHERE p.project_id = ?`,
            [projectId]
        );

        if (project.length === 0) {
            return res.status(404).json({ message: "Project not found" });
        }

        const proj = project[0];

        // Get milestones
        const [milestones] = await db.promise().query(
            "SELECT * FROM milestones WHERE project_id = ? ORDER BY due_date",
            [projectId]
        );

        // Get documents
        const [documents] = await db.promise().query(
            "SELECT * FROM file_attachments WHERE project_id = ? ORDER BY uploaded_at DESC",
            [projectId]
        );

        // Create PDF
        const doc = new PDFDocument();
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=project-${projectId}-report.pdf`);

        doc.pipe(res);

        // Header
        doc.fontSize(20).text('Project Report', { align: 'center' });
        doc.moveDown();

        // Project Info
        doc.fontSize(16).text(proj.project_name, { underline: true });
        doc.fontSize(12).text(`Client: ${proj.client_name || proj.client_email}`);
        doc.text(`Status: ${proj.status}`);
        doc.text(`Progress: ${proj.overall_progress || 0}%`);
        doc.text(`Budget: $${proj.payment_amount || 0}`);
        doc.text(`Due Date: ${proj.due_date || 'Not set'}`);
        doc.moveDown();

        // Description
        if (proj.short_description) {
            doc.fontSize(14).text('Description', { underline: true });
            doc.fontSize(10).text(proj.short_description);
            doc.moveDown();
        }

        // Milestones
        doc.fontSize(14).text('Milestones', { underline: true });
        if (milestones.length > 0) {
            milestones.forEach(m => {
                doc.fontSize(10).text(`• ${m.title} - ${m.status} (${m.progress || 0}%)`);
            });
        } else {
            doc.fontSize(10).text('No milestones set');
        }
        doc.moveDown();

        // Documents
        doc.fontSize(14).text('Documents', { underline: true });
        if (documents.length > 0) {
            documents.forEach(d => {
                doc.fontSize(10).text(`• ${d.file_name} (${new Date(d.uploaded_at).toLocaleDateString()})`);
            });
        } else {
            doc.fontSize(10).text('No documents uploaded');
        }
        doc.moveDown();

        // Footer
        doc.fontSize(8).text(`Generated on ${new Date().toLocaleDateString()}`, { align: 'center' });

        doc.end();

        // Save report reference to database for client access
        await db.promise().query(
            `INSERT INTO file_attachments (project_id, uploaded_by, file_name, file_path, file_type)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE uploaded_at = NOW()`,
            [projectId, req.user.id, `${proj.project_name}-report.pdf`, `reports/project-${projectId}-report.pdf`, 'application/pdf']
        );

    } catch (error) {
        console.error("Error generating project report:", error);
        res.status(500).json({ message: "Error generating report" });
    }
});

// Get project reports for client download
app.get("/api/projects/:projectId/reports", authenticateToken, async (req, res) => {
    const { projectId } = req.params;

    try {
        const [reports] = await db.promise().query(
            `SELECT * FROM file_attachments 
       WHERE project_id = ? AND file_type = 'application/pdf' AND file_name LIKE '%report%'
       ORDER BY uploaded_at DESC`,
            [projectId]
        );

        res.json({ reports });
    } catch (error) {
        console.error("Error fetching reports:", error);
        res.status(500).json({ message: "Error fetching reports" });
    }
});
