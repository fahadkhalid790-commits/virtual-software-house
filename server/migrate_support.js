require("dotenv").config();
const mysql = require("mysql2");

const db = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASS || "",
    database: process.env.DB_NAME || "virtual_software_house",
});

db.connect(async (err) => {
    if (err) {
        console.error("DB Connection Failed:", err);
        process.exit(1);
    }
    console.log("Connected to Database.");

    const queries = [
        // 1. Add new columns to support_tickets
        `ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS ticket_number VARCHAR(20) NULL UNIQUE`,
        `ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS category ENUM('Technical','Billing','General','Other') DEFAULT 'General' AFTER message`,
        `ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS description TEXT NULL AFTER subject`,
        `ALTER TABLE support_tickets ADD COLUMN IF NOT EXISTS last_response_at TIMESTAMP NULL`,

        // 2. Update priority enum to include Urgent
        `ALTER TABLE support_tickets MODIFY COLUMN priority ENUM('Low','Medium','High','Urgent') DEFAULT 'Medium'`,

        // 3. Create support_ticket_messages table
        `CREATE TABLE IF NOT EXISTS support_ticket_messages (
            message_id INT AUTO_INCREMENT PRIMARY KEY,
            ticket_id INT NOT NULL,
            sender_id INT NOT NULL,
            sender_role ENUM('client','admin','manager','developer') NOT NULL,
            message TEXT NOT NULL,
            attachment_url VARCHAR(255) NULL,
            is_internal_note TINYINT(1) DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (ticket_id) REFERENCES support_tickets(ticket_id) ON DELETE CASCADE,
            FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
            INDEX idx_ticket (ticket_id),
            INDEX idx_created (created_at DESC)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,

        // 4. Create support_ticket_activity table
        `CREATE TABLE IF NOT EXISTS support_ticket_activity (
            activity_id INT AUTO_INCREMENT PRIMARY KEY,
            ticket_id INT NOT NULL,
            user_id INT NOT NULL,
            action VARCHAR(100) NOT NULL,
            details TEXT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (ticket_id) REFERENCES support_tickets(ticket_id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            INDEX idx_ticket (ticket_id),
            INDEX idx_created (created_at DESC)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    ];

    for (const query of queries) {
        try {
            await db.promise().query(query);
            console.log(`✓ Executed: ${query.substring(0, 80)}...`);
        } catch (error) {
            console.error(`✗ Error: ${error.message}`);
        }
    }

    console.log("\n🎉 Support System Migration Complete.");
    process.exit(0);
});
