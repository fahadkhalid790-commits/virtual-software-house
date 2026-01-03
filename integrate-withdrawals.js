/**
 * Quick integration script to add withdrawal features to wallet pages
 * Adds necessary imports, state, and UI components
 */

const fs = require('fs');
const path = require('path');

console.log('🔧 Adding withdrawal features to all wallet pages...\n');

// Files to update
const walletPages = [
    {
        file: 'src/dashboard/ClientWalletPage.js',
        buttonLabel: 'Withdraw Funds',
        buttonColor: 'bg-indigo-600 hover:bg-indigo-700'
    },
    {
        file: 'src/manager/ManagerWalletPage.js',
        buttonLabel: 'Request Withdrawal',
        buttonColor: 'bg-green-600 hover:bg-green-700'
    },
    {
        file: 'src/developer/DeveloperWalletPage.js',
        buttonLabel: 'Request Withdrawal',
        buttonColor: 'bg-orange-600 hover:bg-orange-700'
    }
];

walletPages.forEach(pageInfo => {
    const filePath = path.join(__dirname, pageInfo.file);

    try {
        let content = fs.readFileSync(filePath, 'utf8');

        // 1. Add import for WithdrawalModal
        if (!content.includes('WithdrawalModal')) {
            content = content.replace(
                'import { useNavigate } from "react-router-dom";',
                `import { useNavigate } from "react-router-dom";\nimport WithdrawalModal from "../components/WithdrawalModal";`
            );
        }

        // 2. Add state for withdrawal modal and withdrawals
        if (!content.includes('showWithdrawalModal')) {
            content = content.replace(
                'const [error, setError] = useState("");',
                `const [error, setError] = useState("");\n    const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);\n    const [withdrawals, setWithdrawals] = useState([]);`
            );
        }

        // 3. Add withdrawal fetch in fetchWalletData
        if (!content.includes('/api/wallet/withdrawals')) {
            const fetchFunc = content.match(/const fetchWalletData = async \(\) => \{[\s\S]*?\};/);
            if (fetchFunc) {
                const updated = fetchFunc[0].replace(
                    'setLoading(false);',
                    `// Fetch withdrawals\n            const wrRes = await fetch("http://localhost:5000/api/wallet/withdrawals", {\n                headers: { Authorization: \`Bearer \${token}\` },\n            });\n\n            if (wrRes.ok) {\n                const wrData = await wrRes.json();\n                setWithdrawals(wrData);\n            }\n\n            setLoading(false);`
                );
                content = content.replace(fetchFunc[0], updated);
            }
        }

        // 4. Add withdrawal submission function
        if (!content.includes('handleWithdraw')) {
            const functionsSection = `\n    const handleWithdraw = async (data) => {\n        const token = localStorage.getItem("token");\n        try {\n            const res = await fetch("http://localhost:5000/api/wallet/withdraw", {\n                method: 'POST',\n                headers: {\n                    'Content-Type': 'application/json',\n                    Authorization: \`Bearer \${token}\`\n                },\n                body: JSON.stringify(data)\n            });\n\n            const result = await res.json();\n\n            if (res.ok) {\n                alert(\`✅ \${result.message}\`);\n                fetchWalletData(); // Refresh data\n            } else {\n                throw new Error(result.message || 'Withdrawal request failed');\n            }\n        } catch (err) {\n            throw err;\n        }\n    };\n\n`;
            content = content.replace(
                'if (loading) {',
                functionsSection + '    if (loading) {'
            );
        }

        // 5. Add withdrawal button in the balance card
        if (!content.includes('setShowWithdrawalModal')) {
            content = content.replace(
                'Create Project\n                        </button>',
                `Create Project\n                        </button>\n                        <button\n                            onClick={() => setShowWithdrawalModal(true)}\n                            className="mt-2 ml-3 bg-white text-blue-600 px-6 py-2 rounded-lg font-semibold hover:bg-blue-50 transition-colors inline-flex items-center gap-2"\n                        >\n                            💸 Withdraw Funds\n                        </button>`
            );
        }

        // 6. Add withdrawal modal at the end before closing div
        if (!content.includes('<WithdrawalModal')) {
            content = content.replace(
                '</div>\n    );\n}',
                `</div>\n\n            {/* Withdrawal Modal */}\n            <WithdrawalModal\n                isOpen={showWithdrawalModal}\n                onClose={() => setShowWithdrawalModal(false)}\n                currentBalance={balance}\n                onSubmit={handleWithdraw}\n            />\n        </div>\n    );\n}`
            );
        }

        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`✅ Updated ${pageInfo.file}`);

    } catch (err) {
        console.log(`❌ Failed to update ${pageInfo.file}:`, err.message);
    }
});

console.log('\n✅ Client, Manager, and Developer wallet pages updated!');
console.log('⚠️  Admin wallet page needs manual update for withdrawal processing UI\n');
