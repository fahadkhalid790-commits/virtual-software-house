// Test MySQL connection
const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "appuser",
    password: "app123",
    database: "virtual_software_house",
    port: 3306
});

console.log("Testing MySQL connection...");

db.connect((err) => {
    if (err) {
        console.error("❌ Connection FAILED:");
        console.error("Error Code:", err.code);
        console.error("Error Message:", err.message);
        console.error("Full Error:", err);
        process.exit(1);
    }

    console.log("✅ Connected to MySQL successfully!");

    // Test query
    db.query("SELECT id, name, email, role FROM users LIMIT 1", (err, results) => {
        if (err) {
            console.error("❌ Query FAILED:");
            console.error("Error Code:", err.code);
            console.error("SQL Message:", err.sqlMessage);
            console.error("Full Error:", err);
            db.end();
            process.exit(1);
        }

        console.log("✅ Query successful!");
        console.log("Sample user:", results[0]);
        db.end();
        console.log("\n✅ All tests passed! Database is working.");
    });
});
