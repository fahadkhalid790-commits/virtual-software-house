import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function AdminWalletPage() {
    const [wallets, setWallets] = useState({ users: [], totals: {} });
    const [summary, setSummary] = useState({
        total_received: 0,
        total_payouts: 0,
        admin_escrow: 0,
        pending_withdrawals: 0,
        net_profit: 0
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [pendingWithdrawals, setPendingWithdrawals] = useState([]);
    const [selectedWithdrawal, setSelectedWithdrawal] = useState(null);
    const [adminNote, setAdminNote] = useState("");

    // Transfer state
    const [showTransferModal, setShowTransferModal] = useState(false);
    const [selectedRecipient, setSelectedRecipient] = useState(null);
    const [transferAmount, setTransferAmount] = useState("");
    const [transferDescription, setTransferDescription] = useState("");
    const [transferring, setTransferring] = useState(false);

    useEffect(() => {
        fetchWallets();
        fetchSummary();
        fetchWithdrawals();
    }, []);

    const fetchSummary = async () => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch("http://localhost:5000/api/admin/invoices/summary", {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (res.ok) {
                const data = await res.json();
                setSummary(data);
            }
        } catch (err) {
            console.error("Error fetching summary:", err);
        }
    };

    const fetchWallets = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            const res = await fetch("http://localhost:5000/api/admin/wallets", {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (!res.ok) throw new Error("Failed to load wallets");

            const data = await res.json();
            setWallets(data);
            setLoading(false);
        } catch (err) {
            console.error("Error loading wallets:", err);
            setError(err.message);
            setLoading(false);
        }
    };

    const handleTransfer = async (e) => {
        e.preventDefault();
        if (!selectedRecipient || !transferAmount) return;

        const token = localStorage.getItem("token");
        setTransferring(true);

        try {
            const res = await fetch("http://localhost:5000/api/admin/wallet/transfer", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    to_user_id: selectedRecipient.id,
                    amount: parseFloat(transferAmount),
                    description: transferDescription || `Payment from Admin`,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Transfer failed");
            }

            alert(`✅ ${data.message}`);
            setShowTransferModal(false);
            setSelectedRecipient(null);
            setTransferAmount("");
            setTransferDescription("");
            fetchWallets(); // Refresh balances
        } catch (err) {
            console.error("Transfer error:", err);
            alert(`❌ Transfer failed: ${err.message}`);
        } finally {
            setTransferring(false);
        }
    };

    const openTransferModal = (user) => {
        if (user.role !== 'manager' && user.role !== 'developer') {
            alert("You can only transfer to managers and developers");
            return;
        }
        setSelectedRecipient(user);
        setShowTransferModal(true);
    };

    const getRoleColor = (role) => {
        switch (role) {
            case 'admin': return 'bg-purple-100 text-purple-700';
            case 'client': return 'bg-blue-100 text-blue-700';
            case 'manager': return 'bg-green-100 text-green-700';
            case 'developer': return 'bg-orange-100 text-orange-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };


    const fetchWithdrawals = async () => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch("http://localhost:5000/api/admin/withdrawals?status=pending", {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setPendingWithdrawals(data);
            }
        } catch (err) {
            console.error("Error fetching withdrawals:", err);
        }
    };

    const handleProcessWithdrawal = async (withdrawalId) => {
        const token = localStorage.getItem("token");
        if (!confirm(`Process withdrawal #${withdrawalId}?`)) return;

        try {
            const res = await fetch(`http://localhost:5000/api/admin/withdrawals/${withdrawalId}/process`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ admin_note: adminNote })
            });

            const result = await res.json();
            if (res.ok) {
                alert(`✅ ${result.message}`);
                fetchWithdrawals();
                fetchWalletData();
                setAdminNote("");
            } else {
                alert(`❌ ${result.message}`);
            }
        } catch (err) {
            alert(`❌ Error: ${err.message}`);
        }
    };

    const handleUpdateStatus = async (userId, newStatus) => {
        const token = localStorage.getItem("token");
        try {
            const res = await fetch(`http://localhost:5000/api/admin/users/${userId}/wallet-status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });

            if (res.ok) {
                alert(`✅ Wallet status updated to ${newStatus}`);
                fetchWallets();
            } else {
                const data = await res.json();
                alert(`❌ Failed: ${data.message}`);
            }
        } catch (err) {
            alert(`❌ Error: ${err.message}`);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading wallets...</p>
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
                <h1 className="text-3xl font-bold text-gray-900">Wallet Control Panel</h1>
                <p className="text-gray-600 mt-1">Manage all user wallets and transfers</p>
            </motion.div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl p-6 shadow-lg"
                >
                    <p className="text-purple-100 text-sm font-medium">Total System</p>
                    <p className="text-3xl font-bold mt-2">${wallets.totals.total_system_balance?.toFixed(2) || '0.00'}</p>
                    {wallets.totals.total_locked > 0 && (
                        <p className="text-purple-200 text-xs mt-1">🔒 Locked: ${wallets.totals.total_locked?.toFixed(2)}</p>
                    )}
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                    className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl p-6 shadow-lg"
                >
                    <p className="text-blue-100 text-sm font-medium">Client Wallets</p>
                    <p className="text-3xl font-bold mt-2">${wallets.totals.client?.toFixed(2) || '0.00'}</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.15 }}
                    className="bg-gradient-to-br from-violet-500 to-violet-600 text-white rounded-xl p-6 shadow-lg"
                >
                    <p className="text-violet-100 text-sm font-medium">Admin Escrow</p>
                    <p className="text-3xl font-bold mt-2">${summary.admin_escrow?.toFixed(2) || '0.00'}</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl p-6 shadow-lg"
                >
                    <p className="text-green-100 text-sm font-medium">Manager Total</p>
                    <p className="text-3xl font-bold mt-2">${wallets.totals.manager?.toFixed(2) || '0.00'}</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.25 }}
                    className="bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-xl p-6 shadow-lg"
                >
                    <p className="text-orange-100 text-sm font-medium">Developer Total</p>
                    <p className="text-3xl font-bold mt-2">${wallets.totals.developer?.toFixed(2) || '0.00'}</p>
                </motion.div>
            </div>

            {/* Users Table */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden"
            >
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-900">All User Wallets</h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Balance</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Locked</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {wallets.users.map((user, index) => (
                                <motion.tr
                                    key={user.id}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.02 }}
                                    className="hover:bg-gray-50"
                                >
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div>
                                            <div className="text-sm font-medium text-gray-900">{user.name}</div>
                                            <div className="text-sm text-gray-500">{user.email}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getRoleColor(user.role)}`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="text-lg font-semibold text-gray-900">
                                            ${parseFloat(user.wallet_balance || 0).toFixed(2)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {parseFloat(user.locked_amount || 0) > 0 ? (
                                            <span className="text-sm font-medium text-orange-600">
                                                🔒 ${parseFloat(user.locked_amount).toFixed(2)}
                                            </span>
                                        ) : (
                                            <span className="text-sm text-gray-400">-</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded ${user.wallet_status === 'active' ? 'bg-green-100 text-green-700' :
                                                user.wallet_status === 'blocked' ? 'bg-red-100 text-red-700' :
                                                    'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {user.wallet_status || 'active'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        {(user.role === 'manager' || user.role === 'developer') && (
                                            <button
                                                onClick={() => openTransferModal(user)}
                                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                                            >
                                                💸 Transfer
                                            </button>
                                        )}
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>

            {/* Transfer Modal */}
            {showTransferModal && selectedRecipient && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
                    >
                        <h3 className="text-2xl font-bold text-gray-900 mb-4">
                            Transfer to {selectedRecipient.name}
                        </h3>

                        <form onSubmit={handleTransfer} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Recipient
                                </label>
                                <div className="p-3 bg-gray-50 rounded-lg">
                                    <p className="font-medium text-gray-900">{selectedRecipient.name}</p>
                                    <p className="text-sm text-gray-500">{selectedRecipient.email}</p>
                                    <span className={`inline-block mt-1 px-2 py-1 text-xs font-semibold rounded ${getRoleColor(selectedRecipient.role)}`}>
                                        {selectedRecipient.role}
                                    </span>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Amount ($) *
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    value={transferAmount}
                                    onChange={(e) => setTransferAmount(e.target.value)}
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="100.00"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description (optional)
                                </label>
                                <textarea
                                    value={transferDescription}
                                    onChange={(e) => setTransferDescription(e.target.value)}
                                    rows={3}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="Payment for project work..."
                                />
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="submit"
                                    disabled={transferring || !transferAmount}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                                >
                                    {transferring ? "Processing..." : "Transfer Money"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowTransferModal(false);
                                        setSelectedRecipient(null);
                                        setTransferAmount("");
                                        setTransferDescription("");
                                    }}
                                    className="px-6 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
