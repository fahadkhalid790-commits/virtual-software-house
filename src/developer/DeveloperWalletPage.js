import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import WithdrawalModal from "../components/WithdrawalModal";

export default function DeveloperWalletPage() {
    const [balance, setBalance] = useState(0);
    const [lockedAmount, setLockedAmount] = useState(0);
    const [availableBalance, setAvailableBalance] = useState(0);
    const [walletStatus, setWalletStatus] = useState('active');
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);
    const [withdrawals, setWithdrawals] = useState([]);

    useEffect(() => {
        fetchWalletData();
    }, []);

    const fetchWalletData = async () => {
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
                setLockedAmount(balanceData.locked_amount || 0);
                setAvailableBalance(balanceData.available_balance || 0);
                setWalletStatus(balanceData.wallet_status || 'active');
            }

            // Fetch transactions
            const txRes = await fetch("http://localhost:5000/api/wallet/transactions", {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (txRes.ok) {
                const txData = await txRes.json();
                setTransactions(txData);
            }

            // Fetch withdrawals
            const wrRes = await fetch("http://localhost:5000/api/wallet/withdrawals", {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (wrRes.ok) {
                const wrData = await wrRes.json();
                setWithdrawals(wrData);
            }

            setLoading(false);
        } catch (err) {
            console.error("Error loading wallet data:", err);
            setError(err.message);
            setLoading(false);
        }
    };

    const getTransactionTypeLabel = (type) => {
        const labels = {
            project_approval: "Project Payment",
            admin_to_manager: "Payment from Admin",
            admin_to_developer: "Payment from Admin",
            refund: "Refund",
            manual_adjustment: "Adjustment",
        };
        return labels[type] || type;
    };

    const getTransactionTypeColor = (type) => {
        const colors = {
            admin_to_manager: "bg-green-100 text-green-700",
            admin_to_developer: "bg-green-100 text-green-700",
            refund: "bg-blue-100 text-blue-700",
            manual_adjustment: "bg-yellow-100 text-yellow-700",
        };
        return colors[type] || "bg-gray-100 text-gray-700";
    };


    const handleWithdraw = async (data) => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch("http://localhost:5000/api/wallet/withdraw", {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });

            const result = await res.json();

            if (res.ok) {
                alert(`✅ ${result.message}`);
                fetchWalletData(); // Refresh data
            } else {
                throw new Error(result.message || 'Withdrawal request failed');
            }
        } catch (err) {
            throw err;
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading wallet...</p>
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
                <h1 className="text-3xl font-bold text-gray-900">My Wallet</h1>
                <p className="text-gray-600 mt-1">Track your earnings and payments</p>
            </motion.div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            {/* Balance Card */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white rounded-2xl p-8 shadow-xl"
            >
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-emerald-100 text-sm font-medium uppercase tracking-wide">
                            Available Balance
                        </p>
                        <p className="text-6xl font-bold mt-3">${availableBalance.toFixed(2)}</p>
                        {lockedAmount > 0 && (
                            <div className="mt-3 bg-white/20 backdrop-blur-sm rounded-lg p-3">
                                <p className="text-purple-50 text-xs font-semibold uppercase">Balance Breakdown</p>
                                <div className="mt-2 space-y-1 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-purple-100">Total Balance:</span>
                                        <span className="font-semibold">${balance.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-purple-100">Locked (Withdrawals):</span>
                                        <span className="font-semibold">-${lockedAmount.toFixed(2)}</span>
                                    </div>
                                    <div className="border-t border-white/30 pt-1 flex justify-between">
                                        <span className="text-white font-semibold">Available:</span>
                                        <span className="font-bold">${availableBalance.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                        <p className="text-purple-100 text-sm mt-3">
                            {walletStatus === 'active' ? 'Payments received from Admin' : `Wallet is ${walletStatus}`}
                        </p>
                        <button
                            onClick={() => setShowWithdrawalModal(true)}
                            className="mt-4 bg-white text-purple-600 px-6 py-2 rounded-lg font-semibold hover:bg-purple-50 transition-colors inline-flex items-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            Withdraw Funds
                        </button>
                    </div>
                    <div className="text-green-100">
                        <svg className="w-24 h-24 opacity-50" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
                            <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" />
                        </svg>
                    </div>
                </div>
            </motion.div>

            {/* Info Card */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-blue-50 border border-blue-200 rounded-xl p-4"
            >
                <div className="flex items-start gap-3">
                    <svg className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    <div>
                        <p className="text-sm font-semibold text-blue-900">About Developer Payments</p>
                        <p className="text-sm text-blue-700 mt-1">
                            You receive payments from Admin for your development work. All transactions are tracked below.
                            Contact Admin if you have questions about payments.
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Transaction History */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
            >
                <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                    <h2 className="text-xl font-semibold text-gray-900">
                        Payment History ({transactions.length})
                    </h2>
                </div>

                {transactions.length === 0 ? (
                    <div className="text-center py-16">
                        <svg className="mx-auto h-16 w-16 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        <p className="mt-4 text-gray-500 font-medium">No transactions yet</p>
                        <p className="text-sm text-gray-400 mt-1">Your payments from Admin will appear here</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200">
                        {transactions.map((tx, index) => (
                            <motion.div
                                key={tx.transaction_id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.03 }}
                                className="px-6 py-5 hover:bg-gray-50 transition-colors"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getTransactionTypeColor(tx.transaction_type)}`}>
                                                {getTransactionTypeLabel(tx.transaction_type)}
                                            </span>

                                            {tx.is_incoming && (
                                                <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-semibold">
                                                    ↓ Received
                                                </span>
                                            )}
                                        </div>

                                        <p className="text-sm text-gray-900 font-medium mb-1">
                                            {tx.description || 'Payment from Admin'}
                                        </p>

                                        <div className="flex items-center gap-4 text-xs text-gray-500">
                                            {tx.from_user_name && (
                                                <span>
                                                    From: <span className="font-medium text-gray-700">{tx.from_user_name}</span>
                                                </span>
                                            )}
                                            <span className="flex items-center gap-1">
                                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                                                </svg>
                                                {new Date(tx.created_at).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="text-right ml-6">
                                        <p className={`text-3xl font-bold ${tx.is_incoming ? 'text-purple-600' : 'text-red-600'}`}>
                                            {tx.is_incoming ? '+' : '-'}${parseFloat(tx.amount).toFixed(2)}
                                        </p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </motion.div>

            {/* Withdrawal Modal */}
            <WithdrawalModal
                isOpen={showWithdrawalModal}
                onClose={() => setShowWithdrawalModal(false)}
                currentBalance={availableBalance}
                onSubmit={handleWithdraw}
            />
        </div>
    );
}
