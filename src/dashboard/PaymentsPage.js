import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDashboardOutlet } from "../Dashboard";
import { Elements, useStripe, useElements, CardElement } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { pageTransition, listContainer, listItem, buttonTap, scaleUp } from "../utils/animations";

// Initialize Stripe
const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY || "pk_test_placeholder");

export default function PaymentsPage() {
    return (
        <Elements stripe={stripePromise}>
            <PaymentsPageContent />
        </Elements>
    );
}

function PaymentsPageContent() {
    const { userEmail } = useDashboardOutlet() || {};
    const stripe = useStripe();
    const elements = useElements();

    // Data State
    const [invoices, setInvoices] = useState([]);
    const [savedCards, setSavedCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("all");

    // UI State
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [isAddingCard, setIsAddingCard] = useState(false);

    // Processing State
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = () => {
        const token = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };

        Promise.all([
            fetch("http://localhost:5000/api/invoices", { headers }).then(res => res.json()),
            fetch("http://localhost:5000/api/billing/methods", { headers }).then(res => res.json())
        ]).then(([invData, cardData]) => {
            setInvoices(Array.isArray(invData) ? invData : []);
            setSavedCards(Array.isArray(cardData) ? cardData : []);
            setLoading(false);
        }).catch(err => {
            console.error(err);
            setLoading(false);
        });
    };

    // --- ADD CARD (SETUP INTENT) ---
    const handleAddCardSubmit = async (e) => {
        e.preventDefault();
        if (!stripe || !elements) return;

        setProcessing(true);
        setError(null);

        try {
            const token = localStorage.getItem("token");

            // 1. Get SetupIntent Secret
            const res = await fetch("http://localhost:5000/api/billing/create-setup-intent", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                }
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error || `Server Error: ${res.status}`);
            }

            const data = await res.json();
            const { clientSecret } = data;

            if (!clientSecret) {
                console.error("SetupIntent Response:", data);
                throw new Error("Failed to init secure card setup (No Secret)");
            }

            // 2. Confirm Card Setup
            const result = await stripe.confirmCardSetup(clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                    billing_details: { email: userEmail }
                }
            });

            if (result.error) {
                setError(result.error.message);
            } else {
                alert("Card Saved Successfully!");
                setIsAddingCard(false);
                fetchData(); // Refresh cards list
                elements.getElement(CardElement).clear();
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setProcessing(false);
        }
    };

    // --- DELETE CARD ---
    const handleDeleteCard = async (methodId) => {
        if (!window.confirm("Remove this card?")) return;
        const token = localStorage.getItem("token");
        try {
            await fetch(`http://localhost:5000/api/billing/methods/${methodId}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchData();
        } catch (err) { console.error(err); }
    };

    // --- PAY INVOICE ---
    const handlePaySubmit = async (e) => {
        e.preventDefault();
        if (!stripe || !elements || !selectedInvoice) return;

        setProcessing(true);
        setError(null);

        try {
            const token = localStorage.getItem("token");

            // 1. Create PaymentIntent
            const res = await fetch("http://localhost:5000/api/billing/create-payment-intent", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ invoiceId: selectedInvoice.invoice_id })
            });

            if (!res.ok) throw new Error("Failed to init payment");
            const { clientSecret } = await res.json();

            // 2. Confirm Payment (New Card)
            const result = await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                    billing_details: { email: userEmail }
                },
                setup_future_usage: 'off_session' // Save this card!
            });

            if (result.error) {
                setError(result.error.message);
            } else if (result.paymentIntent.status === 'succeeded') {
                alert("Payment Successful!");
                setSelectedInvoice(null);
                fetchData();
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setProcessing(false);
        }
    };

    const downloadInvoice = async (invoiceId) => {
        try {
            const token = localStorage.getItem("token");
            const res = await fetch(`http://localhost:5000/api/invoices/${invoiceId}`, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) {
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement("a"); a.href = url; a.download = `invoice-${invoiceId}.pdf`;
                document.body.appendChild(a); a.click(); window.URL.revokeObjectURL(url); document.body.removeChild(a);
            }
        } catch (error) { console.error(error); }
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case "paid": return "bg-emerald-100 text-emerald-800 border-emerald-200";
            case "pending": return "bg-amber-100 text-amber-800 border-amber-200";
            case "overdue": return "bg-rose-100 text-rose-800 border-rose-200";
            default: return "bg-slate-100 text-slate-800 border-slate-200";
        }
    };

    const filteredInvoices = invoices.filter((inv) => filter === "all" || inv.status?.toLowerCase() === filter);
    const stats = {
        total: invoices.reduce((sum, inv) => sum + (+inv.amount || 0), 0),
        paid: invoices.filter((inv) => inv.status === "Paid").reduce((sum, inv) => sum + (+inv.amount || 0), 0),
        pending: invoices.filter((inv) => ["Pending", "Draft", "Unpaid"].includes(inv.status)).reduce((sum, inv) => sum + (+inv.amount || 0), 0),
        overdue: invoices.filter((inv) => inv.status === "Overdue").reduce((sum, inv) => sum + (+inv.amount || 0), 0),
    };

    const cardStyle = { style: { base: { fontSize: "16px", color: "#32325d", fontFamily: 'Inter, sans-serif', "::placeholder": { color: "#aab7c4" } }, invalid: { color: "#fa755a", iconColor: "#fa755a" } } };

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="h-8 bg-slate-200 rounded w-1/4 animate-pulse"></div>
                <div className="grid gap-4 md:grid-cols-4">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="bg-white p-4 rounded-2xl border border-slate-200 animate-pulse">
                            <div className="h-4 bg-slate-100 rounded w-1/2 mb-2"></div>
                            <div className="h-8 bg-slate-200 rounded w-3/4"></div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <motion.div {...pageTransition} className="space-y-6">
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
            >
                <h1 className="text-2xl font-bold text-slate-900">Billing & Payments</h1>
                <p className="text-sm text-slate-600 mt-1">Manage invoices and your secure wallet.</p>
            </motion.div>

            {/* Stats */}
            <motion.div
                variants={listContainer}
                initial="hidden"
                animate="show"
                className="grid gap-4 md:grid-cols-4"
            >
                <StatCard label="Total Billed" value={stats.total} />
                <StatCard label="Paid" value={stats.paid} color="text-emerald-700" />
                <StatCard label="Pending" value={stats.pending} color="text-amber-700" />
                <StatCard label="Overdue" value={stats.overdue} color="text-rose-700" />
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* LEFT: INVOICES */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="lg:col-span-2 space-y-4"
                >
                    <div className="flex gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
                        {["all", "paid", "pending", "overdue"].map((tab) => (
                            <motion.button
                                key={tab}
                                {...buttonTap}
                                onClick={() => setFilter(tab)}
                                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-200 ${filter === tab ? "bg-slate-900 text-white shadow-md" : "text-slate-500 hover:bg-slate-100"}`}
                            >
                                {tab}
                            </motion.button>
                        ))}
                    </div>
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs uppercase font-semibold text-slate-500">
                                <tr>
                                    <th className="px-4 py-3">Invoice</th>
                                    <th className="px-4 py-3">Amount</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                <AnimatePresence mode="popLayout">
                                    {filteredInvoices.map((inv, index) => (
                                        <motion.tr
                                            key={inv.invoice_id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ delay: index * 0.05 }}
                                            className="hover:bg-slate-50 transition-colors"
                                        >
                                            <td className="px-4 py-3 font-medium">#{inv.invoice_id} <span className="block text-[10px] text-slate-400 font-normal">{inv.issued_date?.split('T')[0]}</span></td>
                                            <td className="px-4 py-3 font-bold">${(+inv.amount).toFixed(2)}</td>
                                            <td className="px-4 py-3"><span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase border ${getStatusColor(inv.status)}`}>{inv.status}</span></td>
                                            <td className="px-4 py-3 text-right space-x-2 flex justify-end items-center">
                                                <motion.button {...buttonTap} onClick={() => downloadInvoice(inv.invoice_id)} className="text-slate-500 hover:text-slate-800 text-xs font-bold uppercase mr-2">PDF</motion.button>
                                                {inv.status !== 'Paid' && (
                                                    <motion.button {...buttonTap} onClick={() => setSelectedInvoice(inv)} className="bg-gradient-to-r from-slate-900 to-slate-800 text-white px-3 py-1.5 rounded-md text-xs font-bold uppercase hover:shadow-lg transition-all">Pay Now</motion.button>
                                                )}
                                            </td>
                                        </motion.tr>
                                    ))}
                                </AnimatePresence>
                            </tbody>
                        </table>
                    </div>
                </motion.div>

                {/* RIGHT: SAVED CARDS (WALLET) */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                    className="space-y-4"
                >
                    <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16"></div>
                        <div className="relative z-10">
                            <h3 className="font-bold text-lg mb-1">Your Wallet</h3>
                            <p className="text-slate-400 text-sm mb-4">Securely saved payment methods.</p>

                            <div className="space-y-3">
                                <AnimatePresence>
                                    {savedCards.map((card, index) => (
                                        <motion.div
                                            key={card.id}
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.9 }}
                                            transition={{ delay: index * 0.1 }}
                                            className="flex items-center justify-between bg-white/10 p-3 rounded-xl border border-white/10 hover:bg-white/20 transition-colors"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-10 bg-white rounded flex items-center justify-center text-slate-900 font-bold text-[10px] uppercase">{card.card.brand}</div>
                                                <div>
                                                    <p className="text-sm font-mono">•••• {card.card.last4}</p>
                                                    <p className="text-[10px] text-slate-400">Exp {card.card.exp_month}/{card.card.exp_year}</p>
                                                </div>
                                            </div>
                                            <motion.button whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }} onClick={() => handleDeleteCard(card.id)} className="text-slate-400 hover:text-rose-400 transition-colors">✕</motion.button>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                                {savedCards.length === 0 && <p className="text-sm text-slate-400 italic">No cards saved yet.</p>}
                            </div>

                            <motion.button {...buttonTap} onClick={() => setIsAddingCard(true)} className="mt-6 w-full py-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm font-bold transition-all shadow-lg hover:shadow-xl">
                                + Add New Card
                            </motion.button>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* MODAL: PAY INVOICE */}
            <AnimatePresence>
                {selectedInvoice && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
                        onClick={() => setSelectedInvoice(null)}
                    >
                        <motion.div
                            {...scaleUp}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="font-bold text-lg">Pay Invoice #{selectedInvoice.invoice_id}</h3>
                                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setSelectedInvoice(null)} className="text-slate-400 hover:text-slate-600">✕</motion.button>
                            </div>
                            <form onSubmit={handlePaySubmit} className="space-y-4">
                                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                                    <p className="text-xs text-slate-500 uppercase font-bold">Total Amount</p>
                                    <p className="text-2xl font-bold">${(+selectedInvoice.amount).toFixed(2)}</p>
                                </div>
                                <div className="p-3 border rounded-lg"><CardElement options={cardStyle} /></div>
                                {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm">{error}</motion.p>}
                                <motion.button {...buttonTap} type="submit" disabled={!stripe || processing} className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold disabled:opacity-50 transition-all">
                                    {processing ? "Processing..." : "Confirm Payment"}
                                </motion.button>
                                <p className="text-[10px] text-center text-slate-400">Card will be saved for future use.</p>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* MODAL: ADD CARD */}
            <AnimatePresence>
                {isAddingCard && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
                        onClick={() => setIsAddingCard(false)}
                    >
                        <motion.div
                            {...scaleUp}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6"
                        >
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="font-bold text-lg">Add New Card</h3>
                                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setIsAddingCard(false)} className="text-slate-400 hover:text-slate-600">✕</motion.button>
                            </div>
                            <form onSubmit={handleAddCardSubmit} className="space-y-4">
                                <div className="p-3 border rounded-lg"><CardElement options={cardStyle} /></div>
                                {error && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm">{error}</motion.p>}
                                <motion.button {...buttonTap} type="submit" disabled={!stripe || processing} className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold disabled:opacity-50 transition-all">
                                    {processing ? "Saving..." : "Save Card"}
                                </motion.button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

        </motion.div>
    );
}

function StatCard({ label, value, color = "text-slate-900" }) {
    return (
        <motion.div
            variants={listItem}
            whileHover={{ y: -4, scale: 1.02 }}
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-default"
        >
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">{label}</p>
            <p className={`text-2xl font-bold ${color}`}>${(value || 0).toFixed(2)}</p>
        </motion.div>
    );
}
