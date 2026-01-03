import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function WalletTransactionsPage({ isAdmin = false }) {
    const [transactions, setTransactions] = useState([]);
    const [balance, setBalance] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            // Fetch balance
            const balanceRes = await fetch("http://localhost:5000/api/wallet/balance", {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (balanceRes.ok) {
                const balanceData = await balanceRes.json();
                setBalance(balanceData.balance || 0);
            }

            // Fetch transactions
            const endpoint = isAdmin
                ? "http://localhost:5000/api/admin/wallet/transactions"
                : "http://localhost:5000/api/wallet/transactions";

            const txRes = await fetch(endpoint, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (!txRes.ok) throw new Error("Failed to load transactions");

            const txData = await txRes.json();
            setTransactions(txData);
            setLoading(false);
        } catch (err) {
            console.error("Error loading transactions:", err);
            setError(err.message);
            setLoading(false);
        }
    };

    const getTransactionTypeLabel = (type) => {
        const labels = {
            project_approval: "Project Approval",
            admin_to_manager: "Admin → Manager",
            admin_to_developer: "Admin → Developer",
            refund: "Refund",
            manual_adjustment: "Manual Adjustment",
            wallet_deposit: "Deposit"
        };
        return labels[type] || type;
    };

    const getTransactionTypeColor = (type) => {
        const colors = {
            project_approval: "bg-blue-100 text-blue-700",
            admin_to_manager: "bg-green-100 text-green-700",
            admin_to_developer: "bg-orange-100 text-orange-700",
            refund: "bg-purple-100 text-purple-700",
            manual_adjustment: "bg-yellow-100 text-yellow-700",
            wallet_deposit: "bg-emerald-100 text-emerald-700"
        };
        return colors[type] || "bg-gray-100 text-gray-700";
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading transactions...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <h1 className="text-3xl font-bold text-gray-900">
                    {isAdmin ? "All Transactions" : "My Transactions"}
                </h1>
                <p className="text-gray-600 mt-1">View your transaction history</p>
            </motion.div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            {/* Balance Card */}
            {!isAdmin && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl p-6 shadow-lg"
                >
                    <p className="text-blue-100 text-sm font-medium">Current Balance</p>
                    <p className="text-5xl font-bold mt-2">${balance.toFixed(2)}</p>
                </motion.div>
            )}

            {/* Transactions List */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
            >
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-900">
                        Transaction History ({transactions.length})
                    </h2>
                </div>

                {transactions.length === 0 ? (
                    <div className="text-center py-12">
                        <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        <p className="mt-4 text-gray-500">No transactions yet</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200">
                        {transactions.map((tx, index) => (
                            <motion.div
                                key={tx.transaction_id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.03 }}
                                className="px-6 py-4 hover:bg-gray-50 transition-colors"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getTransactionTypeColor(tx.transaction_type)}`}>
                                                {getTransactionTypeLabel(tx.transaction_type)}
                                            </span>

                                            {tx.is_incoming && (
                                                <span className="text-green-600 font-medium text-sm">
                                                    ↓ Received
                                                </span>
                                            )}
                                            {tx.is_outgoing && (
                                                <span className="text-red-600 font-medium text-sm">
                                                    ↑ Sent
                                                </span>
                                            )}
                                        </div>

                                        <p className="text-sm text-gray-900 font-medium">
                                            {tx.description || 'No description'}
                                        </p>

                                        <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                                            {tx.from_user_name && (
                                                <span>From: <span className="font-medium text-gray-700">{tx.from_user_name}</span></span>
                                            )}
                                            {tx.to_user_name && (
                                                <span>To: <span className="font-medium text-gray-700">{tx.to_user_name}</span></span>
                                            )}
                                            <span>{new Date(tx.created_at).toLocaleString()}</span>
                                            {tx.reference_id && (
                                                <span className="text-gray-400">Ref: #{tx.reference_id}</span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="text-right ml-4">
                                        <p className={`text-2xl font-bold ${tx.is_incoming ? 'text-green-600' : 'text-red-600'
                                            }`}>
                                            {tx.is_incoming ? '+' : '-'}${parseFloat(tx.amount).toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </motion.div>
        </div>
    );
}
