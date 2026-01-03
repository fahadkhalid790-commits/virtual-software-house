/**
 * Quick script to add withdrawal management tab to Admin Wallet Page
 */

const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/admin/AdminWalletPage.js');

try {
    let content = fs.readFileSync(filePath, 'utf8');

    // 1. Add withdrawals state
    if (!content.includes('pendingWithdrawals')) {
        content = content.replace(
            'const [error, setError] = useState("");',
            `const [error, setError] = useState("");\n    const [pendingWithdrawals, setPendingWithdrawals] = useState([]);\n    const [selectedWithdrawal, setSelectedWithdrawal] = useState(null);\n    const [adminNote, setAdminNote] = useState("");`
        );
    }

    // 2. Add fetch withdrawals in useEffect
    if (!content.includes('/api/admin/withdrawals')) {
        content = content.replace(
            'fetchWalletData();',
            `fetchWalletData();\n        fetchWithdrawals();`
        );

        // Add fetchWithdrawals function
        const fetchWithdrawalsFunc = `\n    const fetchWithdrawals = async () => {\n        const token = localStorage.getItem("token");\n        try {\n            const res = await fetch("http://localhost:5000/api/admin/withdrawals?status=pending", {\n                headers: { Authorization: \`Bearer \${token}\` }\n            });\n            if (res.ok) {\n                const data = await res.json();\n                setPendingWithdrawals(data);\n            }\n        } catch (err) {\n            console.error("Error fetching withdrawals:", err);\n        }\n    };\n\n    const handleProcessWithdrawal = async (withdrawalId) => {\n        const token = localStorage.getItem("token");\n        if (!confirm(\`Process withdrawal #\${withdrawalId}?\`)) return;\n        \n        try {\n            const res = await fetch(\`http://localhost:5000/api/admin/withdrawals/\${withdrawalId}/process\`, {\n                method: 'PUT',\n                headers: {\n                    'Content-Type': 'application/json',\n                    Authorization: \`Bearer \${token}\`\n                },\n                body: JSON.stringify({ admin_note: adminNote })\n            });\n            \n            const result = await res.json();\n            if (res.ok) {\n                alert(\`✅ \${result.message}\`);\n                fetchWithdrawals();\n                fetchWalletData();\n                setAdminNote("");\n            } else {\n                alert(\`❌ \${result.message}\`);\n            }\n        } catch (err) {\n            alert(\`❌ Error: \${err.message}\`);\n        }\n    };\n\n    const handleRejectWithdrawal = async (withdrawalId) => {\n        const token = localStorage.getItem("token");\n        const note = prompt("Rejection reason:");\n        if (!note) return;\n        \n        try {\n            const res = await fetch(\`http://localhost:5000/api/admin/withdrawals/\${withdrawalId}/reject\`, {\n                method: 'PUT',\n                headers: {\n                    'Content-Type': 'application/json',\n                    Authorization: \`Bearer \${token}\`\n                },\n                body: JSON.stringify({ admin_note: note })\n            });\n            \n            const result = await res.json();\n            if (res.ok) {\n                alert(\`✅ \${result.message}\`);\n                fetchWithdrawals();\n            } else {\n                alert(\`❌ \${result.message}\`);\n            }\n        } catch (err) {\n            alert(\`❌ Error: \${err.message}\`);\n        }\n    };\n\n`;

        content = content.replace(
            'if (loading) {',
            fetchWithdrawalsFunc + '    if (loading) {'
        );
    }

    // 3. Add pending withdrawals card before transaction table
    const withdrawalCard = `\n            {/* Pending Withdrawals */}\n            {pendingWithdrawals.length > 0 && (\n                <motion.div\n                    initial={{ opacity: 0, y: 10 }}\n                    animate={{ opacity: 1, y: 0 }}\n                    className="bg-amber-50 border-2 border-amber-300 rounded-xl p-6"\n                >\n                    <div className="flex items-center justify-between mb-4">\n                        <h3 className="text-xl font-bold text-amber-900 flex items-center gap-2">\n                            ⚠️ Pending Withdrawals ({pendingWithdrawals.length})\n                        </h3>\n                    </div>\n                    <div className="space-y-3">\n                        {pendingWithdrawals.map(wr => (\n                            <div key={wr.withdrawal_id} className="bg-white rounded-lg p-4 border border-amber-200">\n                                <div className="flex items-start justify-between">\n                                    <div className="flex-1">\n                                        <p className="font-semibold text-gray-900">{wr.user_name} ({wr.user_role})</p>\n                                        <p className="text-sm text-gray-600">{wr.user_email}</p>\n                                        <p className="text-2xl font-bold text-blue-600 mt-2">\${parseFloat(wr.amount).toFixed(2)}</p>\n                                        <p className="text-xs text-gray-500 mt-1">Method: {wr.method.toUpperCase()}</p>\n                                        <p className="text-xs text-gray-500">Requested: {new Date(wr.requested_at).toLocaleString()}</p>\n                                        <p className="text-xs text-gray-500">Current Balance: \${parseFloat(wr.current_balance).toFixed(2)}</p>\n                                    </div>\n                                    <div className="flex gap-2">\n                                        <button\n                                            onClick={() => handleProcessWithdrawal(wr.withdrawal_id)}\n                                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold text-sm"\n                                        >\n                                            ✓ Process\n                                        </button>\n                                        <button\n                                            onClick={() => handleRejectWithdrawal(wr.withdrawal_id)}\n                                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold text-sm"\n                                        >\n                                            ✗ Reject\n                                        </button>\n                                    </div>\n                                </div>\n                            </div>\n                        ))}\n                    </div>\n                </motion.div>\n            )}\n\n`;

    // Find where to insert (before transaction history table)
    if (!content.includes('Pending Withdrawals')) {
        content = content.replace(
            '{/* Admin Transaction History */',
            withdrawalCard + '            {/* Admin Transaction History */}'
        );
    }

    fs.writeFileSync(filePath, content, 'utf8');
    console.log('✅ Admin wallet page updated with withdrawal processing UI!');

} catch (err) {
    console.log('❌ Failed:', err.message);
}
