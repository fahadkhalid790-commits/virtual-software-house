import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Outlet, useNavigate, useLocation, Link, useOutletContext } from "react-router-dom";

// Helper for auth header
function getAuthHeaders() {
    const token = window.localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
}

// ----------------------------------------------------------------------
// ADMIN LAYOUT (Glassmorphism + Sidebar)
// ----------------------------------------------------------------------
export default function AdminDashboardLayout({ basePath = "/admin" }) {
    const navigate = useNavigate();
    const location = useLocation();

    // Admin Profile State
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    // Notifications State (Shared logic from Client Dashboard)
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);

    useEffect(() => {
        const token = window.localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }

        // Load Admin Profile
        fetch("http://localhost:5000/api/profile", {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(async (res) => {
                if (!res.ok) {
                    if (res.status === 401 || res.status === 403) {
                        window.localStorage.removeItem("token");
                        navigate("/login");
                        throw new Error("Unauthorized");
                    }
                    throw new Error("Failed to load profile");
                }
                return res.json();
            })
            .then((data) => {
                if (data?.user?.role !== "admin") {
                    navigate("/dashboard"); // Redirect non-admins
                    return;
                }
                setProfile(data.user);
                setLoading(false);
            })
            .catch((err) => console.error(err));
    }, [navigate]);

    // Load Notifications
    useEffect(() => {
        if (showNotifications) {
            const headers = getAuthHeaders();
            fetch("http://localhost:5000/api/notifications", { headers })
                .then(res => {
                    if (!res.ok) throw new Error("Failed to fetch");
                    return res.json();
                })
                .then(data => {
                    if (Array.isArray(data)) {
                        setNotifications(data);
                    } else {
                        console.error("Notifications API returned non-array:", data);
                        setNotifications([]);
                    }
                })
                .catch(err => {
                    console.error(err);
                    setNotifications([]);
                });
        }
    }, [showNotifications]);

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    const userEmail = profile?.email || "";
    const userName = profile?.name || "Admin";

    const menuItems = [
        { key: "overview", label: "Overview", path: basePath, icon: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" },
        { key: "approvals", label: "Approvals", path: `${basePath}/approvals`, icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" },
        { key: "tasks", label: "Tasks", path: `${basePath}/tasks`, icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" },
        { key: "projects", label: "All Projects", path: `${basePath}/projects`, icon: "M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" },
        { key: "wallet", label: "Wallet", path: `${basePath}/wallet`, icon: "M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" },
        { key: "financial", label: "Financial", path: `${basePath}/financial`, icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
        { key: "reports", label: "Reports", path: `${basePath}/reports`, icon: "M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" },
        { key: "team", label: "Team", path: `${basePath}/team`, icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" },
        { key: "messages", label: "Messages", path: `${basePath}/messages`, icon: "M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" },
        { key: "profile", label: "My Profile", path: `${basePath}/profile`, icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" },
    ];

    const outletContext = { userEmail, userName, profile };

    return (
        <div className="flex h-screen overflow-hidden bg-slate-50 selection:bg-purple-100 selection:text-purple-900">
            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900/95 backdrop-blur-xl border-r border-white/10 text-white transition-transform duration-300 md:relative md:translate-x-0 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
            >
                <div className="flex flex-col h-full">
                    {/* Logo */}
                    <div className="px-6 py-8 border-b border-white/10">
                        <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
                                <span className="font-bold text-white text-sm">VS</span>
                            </div>
                            <div>
                                <h1 className="text-sm font-bold tracking-wide">ADMIN</h1>
                                <p className="text-[10px] text-slate-400 uppercase tracking-widest">Portal</p>
                            </div>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                        <p className="px-3 mb-4 text-[10px] font-semibold uppercase tracking-widest text-slate-500">Menu</p>
                        {menuItems.map((item) => {
                            const active = location.pathname === item.path || (item.path !== basePath && location.pathname.startsWith(item.path));
                            return (
                                <Link
                                    key={item.key}
                                    to={item.path}
                                    onClick={() => setIsSidebarOpen(false)}
                                    className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 group hover:scale-[1.02] active:scale-[0.98]
                    ${active
                                            ? "bg-white/10 text-white shadow-inner"
                                            : "text-slate-400 hover:text-white hover:bg-white/5"}
                  `}
                                >
                                    <svg className={`h-5 w-5 ${active ? "text-purple-400" : "text-slate-500 group-hover:text-slate-300"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                                    </svg>
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* User Footer */}
                    <div className="p-4 border-t border-white/10">
                        <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-purple-500 to-pink-400 flex items-center justify-center text-xs font-bold ring-2 ring-black">
                                {userName.charAt(0)}
                            </div>
                            <div className="flex-1 overflow-hidden">
                                <p className="text-sm font-semibold truncate text-slate-200">{userName}</p>
                                <p className="text-[10px] text-slate-500 truncate">{userEmail}</p>
                            </div>
                            <button onClick={handleLogout} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-colors">
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-md border-b border-slate-200/60">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                        >
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                        <h2 className="text-xl font-bold text-slate-800 tracking-tight hidden sm:block">
                            {menuItems.find(i => location.pathname === i.path || (i.path !== basePath && location.pathname.startsWith(i.path)))?.label || "Admin Dashboard"}
                        </h2>
                    </div>
                    <div className="flex items-center gap-4">
                        {/* Notifications */}
                        <div className="relative">
                            <button
                                onClick={() => setShowNotifications(!showNotifications)}
                                className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors"
                            >
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                </svg>
                                {notifications.some(n => !n.read) && (
                                    <span className="absolute top-2 right-2 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                                )}
                            </button>
                            <AnimatePresence>
                                {showNotifications && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50 origin-top-right"
                                    >
                                        <div className="px-4 py-3 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
                                            <h3 className="font-bold text-sm text-slate-800">Notifications</h3>
                                            <button onClick={() => setShowNotifications(false)} className="text-xs text-slate-400 hover:text-slate-600">Close</button>
                                        </div>
                                        <div className="max-h-80 overflow-y-auto">
                                            {notifications.length === 0 ? (
                                                <div className="p-8 text-center text-slate-400 text-xs">No new notifications</div>
                                            ) : (
                                                <div className="divide-y divide-slate-50">
                                                    {notifications.map((n, i) => (
                                                        <div key={i} className="px-4 py-3 hover:bg-slate-50 transition-colors">
                                                            <p className="text-sm font-medium text-slate-800">{n.title}</p>
                                                            <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                                                            <p className="text-[10px] text-slate-400 mt-1">{new Date(n.time).toLocaleDateString()}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-gradient-to-br from-slate-50 to-purple-50/30">
                    <div className="max-w-7xl mx-auto space-y-8">
                        <Outlet context={outletContext} />
                    </div>
                </main>
            </div>

            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}
        </div>
    );
}

// ----------------------------------------------------------------------
// ADMIN OVERVIEW PAGE
// ----------------------------------------------------------------------
export function AdminOverview() {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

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

    useEffect(() => {
        const headers = getAuthHeaders();
        Promise.all([
            fetch("http://localhost:5000/api/admin/overview", { headers }).then(r => r.json()),
            fetch("http://localhost:5000/api/admin/projects/financial-summary", { headers }).then(r => r.json()),
            fetch("http://localhost:5000/api/admin/wallet/balance", { headers }).then(r => r.json()),
            fetch("http://localhost:5000/api/admin/wallets", { headers }).then(r => r.json()),
            fetch("http://localhost:5000/api/admin/invoices", { headers }).then(r => r.json()),
            fetch("http://localhost:5000/api/admin/work-progress", { headers }).then(r => r.json()),
            fetch("http://localhost:5000/api/admin/users", { headers }).then(r => r.json())
        ])
            .then(([statsData, finData, balanceData, walletsData, invoicesData, workData, usersData]) => {
                setStats(statsData);
                setFinancialSummary(finData);
                setAdminBalance(balanceData.balance || 0);
                setWallets(walletsData);
                setInvoices(invoicesData.slice(0, 5)); // Top 5 invoices
                setWorkProgress(workData);
                setAllUsers(usersData.filter(u => u.role === 'manager' || u.role === 'developer'));
                setLoading(false);
            })
            .catch(err => {
                console.error("Error loading admin stats:", err);
                setError("Failed to load statistics");
                setLoading(false);
            });
    }, []);

    const handleTransfer = async (e) => {
        e.preventDefault();
        if (!transferRecipient || !transferAmount || parseFloat(transferAmount) <= 0) {
            alert('Please enter valid recipient and amount');
            return;
        }

        setTransferring(true);
        const headers = { 'Content-Type': 'application/json', ...getAuthHeaders() };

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
                // Reload data
                window.location.reload();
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

        const headers = { 'Content-Type': 'application/json', ...getAuthHeaders() };
        try {
            const res = await fetch(`http://localhost:5000/api/admin/projects/${projectId}/approve`, {
                method: 'PUT',
                headers
            });

            const data = await res.json();
            if (res.ok) {
                alert(`✅ ${data.message}`);
                window.location.reload();
            } else {
                throw new Error(data.message || 'Approval failed');
            }
        } catch (err) {
            alert(`❌ ${err.message}`);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading admin dashboard...</div>;
    if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

    const { totalProjects, pendingProjects, activeProjects, completedProjects, totalClients } = stats || {};

    const statCards = [
        { label: "Total Projects", value: totalProjects, color: "slate", icon: "M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" },
        { label: "Pending Approval", value: pendingProjects, color: "amber", icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
        { label: "Active Projects", value: activeProjects, color: "blue", icon: "M13 10V3L4 14h7v7l9-11h-7z" },
        { label: "Completed", value: completedProjects, color: "emerald", icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" },
        { label: "Total Clients", value: totalClients, color: "purple", icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" },
    ];

    return (
        <div className="space-y-8">
            {/* Header Section */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel rounded-3xl p-8 relative overflow-hidden"
            >
                <div className="absolute top-0 right-0 p-12 -mt-6 -mr-6 bg-gradient-to-br from-purple-500/20 to-blue-500/20 blur-3xl rounded-full h-64 w-64" />
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center relative z-10 gap-4">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-900">Admin Overview</h2>
                        <p className="text-slate-600 mt-2">All systems operational. You have {pendingProjects} projects pending approval.</p>
                    </div>
                    <button
                        onClick={() => navigate("/admin/reports")}
                        className="px-6 py-2.5 bg-black text-white font-medium rounded-xl hover:bg-slate-800 transition-colors shadow-lg hover:shadow-xl"
                    >
                        Generate Report
                    </button>
                </div>
            </motion.div>

            {/* Stats Grid */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-5"
            >
                {statCards.map((card, i) => (
                    <AdminStatCard key={i} {...card} />
                ))}
            </motion.div>

            {/* Quick Actions */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6"
            >
                <h3 className="font-bold text-slate-800 mb-4">Quick Actions</h3>
                <div className="flex flex-wrap gap-4">
                    <Link to="/admin/approvals" className="flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-700 rounded-lg border border-amber-200 hover:bg-amber-100 font-medium text-sm transition-colors">
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                        Review Pending Projects ({pendingProjects})
                    </Link>
                    <Link to="/admin/team" className="flex items-center gap-2 px-4 py-2 bg-slate-50 text-slate-700 rounded-lg border border-slate-200 hover:bg-slate-100 font-medium text-sm transition-colors">
                        Manage Team Members
                    </Link>
                    <Link to="/admin/projects" className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg border border-blue-200 hover:bg-blue-100 font-medium text-sm transition-colors">
                        View All Projects
                    </Link>
                </div>
            </motion.div>
        </div>
    );
}

function AdminStatCard({ label, value, color, icon }) {
    const colors = {
        slate: "bg-slate-50 text-slate-600",
        amber: "bg-amber-50 text-amber-600",
        blue: "bg-blue-50 text-blue-600",
        emerald: "bg-emerald-50 text-emerald-600",
        purple: "bg-purple-50 text-purple-600",
    };

    return (
        <motion.div
            whileHover={{ y: -4, scale: 1.03 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg hover:border-slate-300 transition-all relative overflow-hidden group"
        >
            <div className="flex justify-between items-start mb-4">
                <div className={`p-2 rounded-lg ${colors[color]} group-hover:scale-110 transition-transform`}>
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
                    </svg>
                </div>
                {label === "Pending Approval" && value > 0 && (
                    <span className="flex h-3 w-3 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
                    </span>
                )}
            </div>
            <div>
                <p className="text-3xl font-bold text-slate-900">{value}</p>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-1">{label}</p>
            </div>
        </motion.div>
    );
}

// ----------------------------------------------------------------------
// ADMIN PROJECTS PAGE (Re-implemented here to preserve exports)
// ----------------------------------------------------------------------
export function AdminProjectsPage() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [managers, setManagers] = useState([]);
    const [projectManagers, setProjectManagers] = useState({});
    const [updatingId, setUpdatingId] = useState(null);

    // Filters
    const [statusFilter, setStatusFilter] = useState("All");
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const headers = getAuthHeaders();
        Promise.all([
            fetch("http://localhost:5000/api/projects", { headers }),
            fetch("http://localhost:5000/api/admin/managers", { headers })
        ])
            .then(async ([projRes, manRes]) => {
                const pData = await projRes.json();
                const mData = await manRes.json();

                setProjects(pData || []);
                setManagers(mData || []);

                const initialManagers = {};
                (pData || []).forEach(p => {
                    if (p.manager_id) initialManagers[p.project_id] = String(p.manager_id);
                });
                setProjectManagers(initialManagers);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const handleStatusChange = async (projectId, newStatus) => {
        const headers = { "Content-Type": "application/json", ...getAuthHeaders() };
        const selectedManagerId = projectManagers[projectId];

        if (newStatus === "Approved" && managers.length > 0 && !selectedManagerId) {
            alert("Please select a project manager first.");
            return;
        }

        setUpdatingId(projectId);
        try {
            const res = await fetch(`http://localhost:5000/api/admin/projects/${projectId}/status`, {
                method: "PUT",
                headers,
                body: JSON.stringify({ status: newStatus, managerId: selectedManagerId })
            });

            if (res.ok) {
                const updated = await res.json();
                setProjects(prev => prev.map(p => p.project_id === updated.project_id ? { ...p, ...updated } : p));
            }
        } catch (err) {
            console.error(err);
        } finally {
            setUpdatingId(null);
        }
    };

    const handleDeleteProject = async (projectId, projectName) => {
        if (!window.confirm(`⚠️ Are you sure you want to DELETE "${projectName}"?\n\nThis will permanently remove:\n- The project\n- All milestones\n- All developer assignments\n- All project updates\n- All related messages\n\nThis action CANNOT be undone!`)) {
            return;
        }

        const headers = getAuthHeaders();
        try {
            const res = await fetch(`http://localhost:5000/api/admin/projects/${projectId}`, {
                method: "DELETE",
                headers
            });

            if (res.ok) {
                setProjects(prev => prev.filter(p => p.project_id !== projectId));
                alert("✅ Project deleted successfully");
            } else {
                const errorText = await res.text();
                throw new Error(errorText || "Failed to delete project");
            }
        } catch (err) {
            console.error("Error deleting project:", err);
            alert("❌ Error deleting project: " + err.message);
        }
    };

    const filtered = projects.filter(p => {
        if (statusFilter !== "All" && p.status !== statusFilter) return false;
        if (searchTerm && !p.project_name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
        return true;
    });

    if (loading) return <div className="p-8 text-center">Loading projects...</div>;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-end gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">All Projects</h1>
                    <p className="text-slate-500 text-sm">Manage projects and assign managers.</p>
                </div>
                <input
                    type="text"
                    placeholder="Search projects..."
                    className="px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-black outline-none w-full md:w-64"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-slate-200 pb-1 overflow-x-auto">
                {["All", "Pending", "Approved", "In Progress", "Completed"].map(status => (
                    <button
                        key={status}
                        onClick={() => setStatusFilter(status)}
                        className={`px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 transition-colors whitespace-nowrap ${statusFilter === status ? "border-black text-black" : "border-transparent text-slate-500 hover:text-slate-700"}`}
                    >
                        {status}
                    </button>
                ))}
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filtered.map(p => (
                    <motion.div
                        key={p.project_id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative"
                    >
                        <div className="flex justify-between items-start mb-3">
                            <h3 className="font-bold text-slate-900 truncate pr-2">{p.project_name}</h3>
                            <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider 
                        ${p.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                                    p.status === 'Pending' ? 'bg-amber-100 text-amber-700' :
                                        'bg-blue-100 text-blue-700'}`}>
                                {p.status}
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 mb-4 line-clamp-2">{p.short_description}</p>

                        <div className="space-y-3">
                            <div>
                                <label className="text-[10px] uppercase font-bold text-slate-400">Client</label>
                                <p className="text-sm font-medium text-slate-700">{p.client_name}</p>
                            </div>
                            <div>
                                <label className="text-[10px] uppercase font-bold text-slate-400">Manager</label>
                                <select
                                    className="w-full mt-1 p-1.5 text-sm border border-slate-200 rounded-lg bg-slate-50"
                                    value={projectManagers[p.project_id] || ""}
                                    onChange={(e) => setProjectManagers(prev => ({ ...prev, [p.project_id]: e.target.value }))}
                                >
                                    <option value="">Unassigned</option>
                                    {managers.map(m => (
                                        <option key={m.id} value={m.id}>{m.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="pt-2">
                                <select
                                    className="w-full p-2 text-sm font-medium border border-slate-200 rounded-lg focus:ring-2 focus:ring-black outline-none"
                                    value={p.status}
                                    onChange={(e) => handleStatusChange(p.project_id, e.target.value)}
                                    disabled={updatingId === p.project_id}
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="Approved">Approved</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                </select>
                            </div>
                            <div className="pt-2">
                                <button
                                    onClick={() => handleDeleteProject(p.project_id, p.project_name)}
                                    className="w-full px-3 py-2 bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 font-medium text-sm transition-colors flex items-center justify-center gap-2"
                                >
                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                    Delete Project
                                </button>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
