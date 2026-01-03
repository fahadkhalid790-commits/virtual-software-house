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
        // 1. Add stripe_customer_id to users
        `ALTER TABLE users ADD COLUMN IF NOT EXISTS stripe_customer_id VARCHAR(255) NULL`,

        // 2. Add stripe_payment_intent_id to transactions (if missing)
        `ALTER TABLE transactions ADD COLUMN IF NOT EXISTS stripe_payment_intent_id VARCHAR(255) NULL`,

        // 3. Ensure transactions has invoice_id
        `ALTER TABLE transactions ADD COLUMN IF NOT EXISTS invoice_id INT NULL`
    ];

    for (const query of queries) {
        try {
            await db.promise().query(query);
            console.log(`Executed: ${query}`);
        } catch (error) {
            console.error(`Error executing: ${query}\nMessage: ${error.message}`);
        }
    }

    console.log("Migration Complete.");
    process.exit(0);
});
