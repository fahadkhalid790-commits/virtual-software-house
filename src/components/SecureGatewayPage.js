import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

export default function SecureGatewayPage() {
    const navigate = useNavigate();
    const [status, setStatus] = useState("idle"); // idle, processing, success, error

    const handleAuthorize = async () => {
        setStatus("processing");

        // Simmsulate "Connecting to Bank" delay
        setTimeout(async () => {
            const token = localStorage.getItem("token");

            // Randomly pick a card brand for the demo
            const brands = ["Visa", "Mastercard", "Amex"];
            const brand = brands[Math.floor(Math.random() * brands.length)];
            const last4 = Math.floor(1000 + Math.random() * 9000).toString();

            try {
                const res = await fetch("http://localhost:5000/api/billing/methods", {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                    body: JSON.stringify({
                        brand,
                        last4,
                        exp_month: 12,
                        exp_year: 2028
                    })
                });

                if (res.ok) {
                    setStatus("success");
                    setTimeout(() => {
                        navigate("/dashboard/payments");
                    }, 2000);
                } else {
                    setStatus("error");
                }
            } catch (err) {
                console.error(err);
                setStatus("error");
            }
        }, 2000);
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
                {/* Header */}
                <div className="bg-slate-900 px-8 py-6 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 bg-green-500 rounded-full flex items-center justify-center">
                            <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <span className="text-white font-bold tracking-wide">SecurePay</span>
                    </div>
                    <div className="text-slate-400 text-xs">Encrypted Connection</div>
                </div>

                <div className="p-8 space-y-8">
                    {status === "idle" && (
                        <div className="space-y-6">
                            <div className="text-center">
                                <h2 className="text-xl font-bold text-slate-900">Add Payment Method</h2>
                                <p className="text-slate-500 text-sm mt-2">You are being redirected to a secure payment provider to verify your identity.</p>
                            </div>

                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center gap-4">
                                <div className="h-12 w-12 bg-white rounded-lg shadow-sm flex items-center justify-center text-2xl">🏦</div>
                                <div>
                                    <p className="font-bold text-slate-800">Bank Verification</p>
                                    <p className="text-xs text-slate-500">We will verify your card securely.</p>
                                </div>
                            </div>

                            <button
                                onClick={handleAuthorize}
                                className="w-full py-3.5 bg-black text-white rounded-xl font-bold text-lg hover:bg-slate-800 transition-transform active:scale-95 shadow-lg shadow-slate-900/10"
                            >
                                Authorize & Add Card
                            </button>

                            <button onClick={() => navigate("/dashboard/payments")} className="w-full text-sm text-slate-400 font-medium hover:text-slate-600">
                                Cancel
                            </button>
                        </div>
                    )}

                    {status === "processing" && (
                        <div className="text-center py-8 space-y-4">
                            <div className="animate-spin h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
                            <p className="text-slate-600 font-medium">Communicating with bank...</p>
                        </div>
                    )}

                    {status === "success" && (
                        <div className="text-center py-8 space-y-4">
                            <motion.div
                                initial={{ scale: 0 }} animate={{ scale: 1 }}
                                className="h-16 w-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto"
                            >
                                <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                            </motion.div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-900">Verified!</h3>
                                <p className="text-slate-500">Redirecting you back...</p>
                            </div>
                        </div>
                    )}

                    {status === "error" && (
                        <div className="text-center py-8 space-y-4">
                            <div className="h-16 w-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
                                !
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-900">Failed</h3>
                                <p className="text-slate-500">Could not verify details. Try again.</p>
                            </div>
                            <button onClick={() => setStatus("idle")} className="text-blue-600 font-bold">Try Again</button>
                        </div>
                    )}
                </div>

                <div className="bg-slate-50 p-4 border-t border-slate-100 flex justify-center gap-4 opacity-50 grayscale">
                    <span className="font-bold text-slate-400">VISA</span>
                    <span className="font-bold text-slate-400">Mastercard</span>
                    <span className="font-bold text-slate-400">PayPal</span>
                </div>
            </div>
        </div>
    );
}
