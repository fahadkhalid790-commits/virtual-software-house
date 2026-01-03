import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function AdminFinancialPage() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Financial data
    const [financialSummary, setFinancialSummary] = useState(null);
    const [adminBalance, setAdminBalance] = useState(0);
    const [wallets, setWallets] = useState(null);
    const [invoices, setInvoices] = useState([]);
    const [workProgress, setWorkProgress] = useState([]);

    // Payment transfer state
    const [showTransferModal, setShowTransferModal] = useState(false);
    const [transferRecipient, setTransferRecipient] = useState('');
    const [transferAmount, setTransferAmount] = useState('');
    const [transferDescription, setTransferDescription] = useState('');
    const [transferring, setTransferring] = useState(false);
    const [allUsers, setAllUsers] = useState([]);

    // Filter state
    const [statusFilter, setStatusFilter] = useState('All');

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            const [finData, balanceData, walletsData, invoicesData, workData, usersData] = await Promise.all([
                fetch("http://localhost:5000/api/admin/projects/financial-summary", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
                fetch("http://localhost:5000/api/admin/wallet/balance", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
                fetch("http://localhost:5000/api/admin/wallets", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
                fetch("http://localhost:5000/api/admin/invoices", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
                fetch("http://localhost:5000/api/admin/work-progress", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
                fetch("http://localhost:5000/api/admin/users", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json())
            ]);

            setFinancialSummary(finData);
            setAdminBalance(balanceData.balance || 0);
            setWallets(walletsData);
            setInvoices(invoicesData);
            setWorkProgress(workData);
            setAllUsers(usersData.filter(u => u.role === 'manager' || u.role === 'developer'));
            setLoading(false);
        } catch (err) {
            console.error("Error loading financial data:", err);
            setError(err.message);
            setLoading(false);
        }
    };

    const handleTransfer = async (e) => {
        e.preventDefault();
        if (!transferRecipient || !transferAmount || parseFloat(transferAmount) <= 0) {
            alert('Please enter valid recipient and amount');
            return;
        }

        setTransferring(true);
        const token = localStorage.getItem("token");
        const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

        try {
            const res = await fetch('http://localhost:5000/api/admin/wallet/transfer', {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    to_user_id: parseInt(transferRecipient),
                    amount: parseFloat(transferAmount),
                    description: transferDescription || undefined
                })
            });

            const data = await res.json();
            if (res.ok) {
                alert(`✅ ${data.message}`);
                setShowTransferModal(false);
                setTransferRecipient('');
                setTransferAmount('');
                setTransferDescription('');
                fetchAllData(); // Reload
            } else {
                throw new Error(data.message || 'Transfer failed');
            }
        } catch (err) {
            alert(`❌ ${err.message}`);
        } finally {
            setTransferring(false);
        }
    };

    const handleApproveProject = async (projectId) => {
        if (!window.confirm('Approve this project and deduct payment from client wallet?')) return;

        const token = localStorage.getItem("token");
        const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
        try {
            const res = await fetch(`http://localhost:5000/api/admin/projects/${projectId}/approve`, {
                method: 'PUT',
                headers
            });

            const data = await res.json();
            if (res.ok) {
                alert(`✅ ${data.message}`);
                fetchAllData(); // Reload
            } else {
                throw new Error(data.message || 'Approval failed');
            }
        } catch (err) {
            alert(`❌ ${err.message}`);
        }
    };

    const filteredInvoices = invoices.filter(inv => {
        if (statusFilter === 'All') return true;
        if (statusFilter === 'Pending') return inv.status === 'Pending';
        if (statusFilter === 'Paid') return inv.status !== 'Pending';
        return true;
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
                    <p className="text-slate-600">Loading financial data...</p>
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
                <h1 className="text-3xl font-bold text-slate-900">Financial Control Panel</h1>
                <p className="text-slate-600 mt-1">Manage invoices, wallets, and payments</p>
            </motion.div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            {/* Financial Dashboard */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="grid gap-6 md:grid-cols-4"
            >
                {/* Admin Wallet Balance */}
                <div className="bg-gradient-to-br from-emerald-500 to-green-600 text-white rounded-2xl p-6 shadow-lg">
                    <div className="flex items-start justify-between mb-4">
                        <div>
                            <p className="text-emerald-100 text-sm font-medium uppercase tracking-wide">Admin Wallet</p>
                            <p className="text-4xl font-bold mt-2">${adminBalance.toFixed(2)}</p>
                        </div>
                        <svg className="w-10 h-10 opacity-50" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
                            <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <button
                        onClick={() => setShowTransferModal(true)}
                        className="w-full mt-2 bg-white text-emerald-600 px-4 py-2 rounded-lg font-semibold hover:bg-emerald-50 transition-colors"
                    >
                        Transfer Funds
                    </button>
                </div>

                {/* Clients Total */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                    <p className="text-slate-600 text-sm font-medium uppercase tracking-wide">Client Wallets</p>
                    <p className="text-3xl font-bold text-slate-900 mt-2">${wallets?.totals?.client?.toFixed(2) || '0.00'}</p>
                    <p className="text-xs text-slate-500 mt-1">Total client balances</p>
                </div>

                {/* Managers Total */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                    <p className="text-slate-600 text-sm font-medium uppercase tracking-wide">Manager Wallets</p>
                    <p className="text-3xl font-bold text-blue-600 mt-2">${wallets?.totals?.manager?.toFixed(2) || '0.00'}</p>
                    <p className="text-xs text-slate-500 mt-1">Total manager balances</p>
                </div>

                {/* Developers Total */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                    <p className="text-slate-600 text-sm font-medium uppercase tracking-wide">Developer Wallets</p>
                    <p className="text-3xl font-bold text-purple-600 mt-2">${wallets?.totals?.developer?.toFixed(2) || '0.00'}</p>
                    <p className="text-xs text-slate-500 mt-1">Total developer balances</p>
                </div>
            </motion.div>

            {/* Financial Summary */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6"
            >
                <h3 className="font-bold text-slate-800 mb-4">Project Financial Summary</h3>
                <div className="grid gap-4 md:grid-cols-3">
                    <div>
                        <p className="text-sm text-slate-600">Total Project Value</p>
                        <p className="text-2xl font-bold text-slate-900">${financialSummary?.total_amount.toFixed(2) || '0.00'}</p>
                        <p className="text-xs text-slate-500 mt-1">{financialSummary?.total_projects || 0} total projects</p>
                    </div>
                    <div>
                        <p className="text-sm text-slate-600">Pending Amount</p>
                        <p className="text-2xl font-bold text-amber-600">${financialSummary?.pending_amount.toFixed(2) || '0.00'}</p>
                        <p className="text-xs text-slate-500 mt-1">{financialSummary?.pending_count || 0} pending projects</p>
                    </div>
                    <div>
                        <p className="text-sm text-slate-600">Approved Amount</p>
                        <p className="text-2xl font-bold text-emerald-600">${financialSummary?.approved_amount.toFixed(2) || '0.00'}</p>
                        <p className="text-xs text-slate-500 mt-1">{financialSummary?.approved_count || 0} approved projects</p>
                    </div>
                </div>
            </motion.div>

            {/* Invoice Management */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
            >
                <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800">Project Invoices</h3>
                    <div className="flex gap-2">
                        {['All', 'Pending', 'Paid'].map(filter => (
                            <button
                                key={filter}
                                onClick={() => setStatusFilter(filter)}
                                className={`px-3 py-1 rounded-lg text-sm font-semibold transition-colors ${statusFilter === filter
                                    ? 'bg-emerald-500 text-white'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                    }`}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="divide-y divide-slate-200 max-h-[500px] overflow-y-auto">
                    {filteredInvoices.length === 0 ? (
                        <div className="px-6 py-12 text-center text-slate-400">
                            <svg className="mx-auto h-12 w-12 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <p>No invoices found</p>
                        </div>
                    ) : (
                        filteredInvoices.map(inv => (
                            <div key={inv.project_id} className="px-6 py-4 hover:bg-slate-50 transition-colors">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <p className="font-bold text-slate-900">{inv.project_name}</p>
                                            <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${inv.payment_status === 'Paid'
                                                ? 'bg-emerald-100 text-emerald-700'
                                                : 'bg-amber-100 text-amber-700'
                                                }`}>
                                                {inv.payment_status}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-4 text-xs text-slate-500">
                                            <span>Client: <span className="font-semibold text-slate-700">{inv.client_name}</span></span>
                                            <span>Balance: <span className="font-semibold">${inv.client_balance.toFixed(2)}</span></span>
                                            {inv.manager_name && (
                                                <span>Manager: <span className="font-semibold text-slate-700">{inv.manager_name}</span></span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="text-right ml-6">
                                        <p className="text-3xl font-bold text-emerald-600">${inv.payment_amount.toFixed(2)}</p>
                                        {inv.status === 'Pending' && inv.can_approve && (
                                            <button
                                                onClick={() => handleApproveProject(inv.project_id)}
                                                className="mt-2 px-4 py-2 bg-emerald-500 text-white rounded-lg text-sm font-semibold hover:bg-emerald-600 transition-colors inline-flex items-center gap-2"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                </svg>
                                                Approve & Pay
                                            </button>
                                        )}
                                        {inv.status === 'Pending' && !inv.can_approve && (
                                            <div className="mt-2 px-4 py-2 bg-red-50 border border-red-200 rounded-lg">
                                                <p className="text-xs text-red-700 font-semibold">Insufficient client funds</p>
                                                <p className="text-xs text-red-600 mt-0.5">Needs ${(inv.payment_amount - inv.client_balance).toFixed(2)} more</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </motion.div>

            {/* Transfer Modal */}
            {showTransferModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-2xl shadow-2xl w-full max-w-md"
                    >
                        <div className="px-6 py-4 border-b border-slate-200">
                            <h3 className="text-xl font-bold text-slate-900">Transfer Funds</h3>
                            <p className="text-sm text-slate-500 mt-1">Transfer money to managers or developers</p>
                        </div>
                        <form onSubmit={handleTransfer} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Recipient</label>
                                <select
                                    value={transferRecipient}
                                    onChange={(e) => setTransferRecipient(e.target.value)}
                                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                                    required
                                >
                                    <option value="">Select recipient...</option>
                                    <optgroup label="Managers">
                                        {allUsers.filter(u => u.role === 'manager').map(u => (
                                            <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                                        ))}
                                    </optgroup>
                                    <optgroup label="Developers">
                                        {allUsers.filter(u => u.role === 'developer').map(u => (
                                            <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                                        ))}
                                    </optgroup>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Amount ($)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0.01"
                                    value={transferAmount}
                                    onChange={(e) => setTransferAmount(e.target.value)}
                                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                                    placeholder="0.00"
                                    required
                                />
                                <p className="text-xs text-slate-500 mt-1">Available: ${adminBalance.toFixed(2)}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-2">Description (optional)</label>
                                <input
                                    type="text"
                                    value={transferDescription}
                                    onChange={(e) => setTransferDescription(e.target.value)}
                                    className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                                    placeholder="e.g., Payment for Project X"
                                />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => { setShowTransferModal(false); setTransferRecipient(''); setTransferAmount(''); setTransferDescription(''); }}
                                    className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg font-semibold hover:bg-slate-50 transition-colors"
                                    disabled={transferring}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2.5 bg-emerald-500 text-white rounded-lg font-semibold hover:bg-emerald-600 transition-colors disabled:opacity-50"
                                    disabled={transferring}
                                >
                                    {transferring ? 'Processing...' : 'Transfer'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
