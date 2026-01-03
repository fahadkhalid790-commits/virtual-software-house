import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import WithdrawalModal from "../components/WithdrawalModal";

export default function ClientWalletPage() {
    const navigate = useNavigate();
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
            refund: "Refund",
            manual_adjustment: "Adjustment",
            wallet_deposit: "Deposit",
        };
        return labels[type] || type;
    };

    const getTransactionTypeColor = (type) => {
        const colors = {
            project_approval: "bg-red-100 text-red-700",
            refund: "bg-green-100 text-green-700",
            wallet_deposit: "bg-blue-100 text-blue-700",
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
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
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
                <p className="text-gray-600 mt-1">Manage your balance and view transactions</p>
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
                className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-2xl p-8 shadow-xl"
            >
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-blue-100 text-sm font-medium uppercase tracking-wide">
                            Available Balance
                        </p>
                        <p className="text-6xl font-bold mt-3">${availableBalance.toFixed(2)}</p>
                        {lockedAmount > 0 && (
                            <div className="mt-3 bg-white/20 backdrop-blur-sm rounded-lg p-3">
                                <p className="text-blue-50 text-xs font-semibold uppercase">Balance Breakdown</p>
                                <div className="mt-2 space-y-1 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-blue-100">Total Balance:</span>
                                        <span className="font-semibold">${balance.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-blue-100">Locked (Withdrawals):</span>
                                        <span className="font-semibold">-${lockedAmount.toFixed(2)}</span>
                                    </div>
                                    <div className="border-t border-white/30 pt-1 flex justify-between">
                                        <span className="text-white font-semibold">Available:</span>
                                        <span className="font-bold">${availableBalance.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                        <p className="text-blue-100 text-sm mt-3">
                            {walletStatus === 'active' ? 'Use this balance to create new projects' : `Wallet is ${walletStatus}`}
                        </p>
                        <button
                            onClick={() => navigate("/dashboard/submit-project")}
                            className="mt-4 bg-white text-blue-600 px-6 py-2 rounded-lg font-semibold hover:bg-blue-50 transition-colors inline-flex items-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                            </svg>
                            Create Project
                        </button>
                        <button
                            onClick={() => setShowWithdrawalModal(true)}
                            className="mt-2 bg-white/10 backdrop-blur-sm border border-white/30 text-white px-6 py-2 rounded-lg font-semibold hover:bg-white/20 transition-colors inline-flex items-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            Withdraw Funds
                        </button>
                    </div>
                    <div className="text-blue-100">
                        <svg className="w-24 h-24 opacity-50" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
                            <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" />
                        </svg>
                    </div>
                </div>
            </motion.div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow"
                >
                    <div className="flex items-center gap-3">
                        <div className="bg-green-100 p-3 rounded-lg">
                            <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Add Funds</p>
                            <p className="text-lg font-semibold text-gray-900">Coming Soon</p>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 }}
                    className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow"
                >
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-100 p-3 rounded-lg">
                            <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                                <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Total Spent</p>
                            <p className="text-lg font-semibold text-gray-900">
                                ${transactions.filter(tx => tx.is_outgoing).reduce((sum, tx) => sum + parseFloat(tx.amount), 0).toFixed(2)}
                            </p>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow"
                >
                    <div className="flex items-center gap-3">
                        <div className="bg-purple-100 p-3 rounded-lg">
                            <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Transactions</p>
                            <p className="text-lg font-semibold text-gray-900">{transactions.length}</p>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Info Card */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="bg-amber-50 border border-amber-200 rounded-xl p-4"
            >
                <div className="flex items-start gap-3">
                    <svg className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    <div>
                        <p className="text-sm font-semibold text-amber-900">How Payments Work</p>
                        <ul className="text-sm text-amber-700 mt-1 space-y-1">
                            <li>• Your balance is used to create new projects</li>
                            <li>• Money is deducted when Admin approves your project</li>
                            <li>• All transactions are tracked below for your records</li>
                            <li>• Contact Admin for any billing questions</li>
                        </ul>
                    </div>
                </div>
            </motion.div>

            {/* Transaction History */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
            >
                <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                    <h2 className="text-xl font-semibold text-gray-900">
                        Transaction History ({transactions.length})
                    </h2>
                </div>

                {transactions.length === 0 ? (
                    <div className="text-center py-16">
                        <svg className="mx-auto h-16 w-16 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        <p className="mt-4 text-gray-500 font-medium">No transactions yet</p>
                        <p className="text-sm text-gray-400 mt-1">Create your first project to see transactions here</p>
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
                                            {tx.is_outgoing && (
                                                <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-semibold">
                                                    ↑ Paid
                                                </span>
                                            )}
                                        </div>

                                        <p className="text-sm text-gray-900 font-medium mb-1">
                                            {tx.description || 'Transaction'}
                                        </p>

                                        <div className="flex items-center gap-4 text-xs text-gray-500">
                                            {tx.reference_id && (
                                                <span>Project ID: <span className="font-medium text-gray-700">#{tx.reference_id}</span></span>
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
                                        <p className={`text-3xl font-bold ${tx.is_incoming ? 'text-green-600' : 'text-red-600'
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
