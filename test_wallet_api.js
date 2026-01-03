// Quick test: Check if wallet balance API is working
// Open browser console (F12) and paste this code while logged in as client:

const token = localStorage.getItem("token");

fetch("http://localhost:5000/api/wallet/balance", {
    headers: { Authorization: `Bearer ${token}` }
})
    .then(res => res.json())
    .then(data => {
        console.log("✅ Wallet Balance API Response:", data);
        console.log(`Balance: $${data.balance}`);
    })
    .catch(err => {
        console.error("❌ Error fetching balance:", err);
    });

// Expected output: { balance: 10000 }
// If you get an error, the server needs to be restarted
