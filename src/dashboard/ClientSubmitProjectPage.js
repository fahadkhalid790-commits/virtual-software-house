import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useDashboardOutlet } from "../Dashboard";

export default function ClientSubmitProjectPage() {
    const navigate = useNavigate();
    const context = useDashboardOutlet();

    const [projectName, setProjectName] = useState("");
    const [projectType, setProjectType] = useState("");
    const [developersNeeded, setDevelopersNeeded] = useState("1");
    const [budget, setBudget] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [description, setDescription] = useState("");
    const [requirements, setRequirements] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Wallet balance state
    const [walletBalance, setWalletBalance] = useState(0);
    const [balanceLoading, setBalanceLoading] = useState(true);

    // Fetch wallet balance on component mount
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }

        fetch("http://localhost:5000/api/wallet/balance", {
            headers: { Authorization: `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => {
                setWalletBalance(data.balance || 0);
                setBalanceLoading(false);
            })
            .catch(err => {
                console.error("Error loading balance:", err);
                setBalanceLoading(false);
            });
    }, [navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Client-side balance validation
        const budgetAmount = parseFloat(budget);
        if (!isNaN(budgetAmount) && budgetAmount > walletBalance) {
            alert(`⚠️ Insufficient balance!\n\nYour balance: $${walletBalance.toFixed(2)}\nProject cost: $${budgetAmount.toFixed(2)}\nShortfall: $${(budgetAmount - walletBalance).toFixed(2)}\n\nPlease add funds to your wallet before creating this project.`);
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }

        setIsSubmitting(true);

        try {
            const res = await fetch("http://localhost:5000/api/projects", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    project_name: projectName,
                    project_type: projectType,
                    developers_required: parseInt(developersNeeded) || 1,
                    payment_amount: budget,
                    due_date: dueDate,
                    short_description: description,
                    full_description: requirements,
                }),
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({ message: "Failed to submit project" }));
                throw new Error(errorData.message || "Failed to submit project");
            }

            alert("Project submitted successfully! It will be reviewed by our admin team.");

            // Reset form
            setProjectName("");
            setProjectType("");
            setDevelopersNeeded("1");
            setBudget("");
            setDueDate("");
            setDescription("");
            setRequirements("");

            // Navigate to projects page
            navigate("/dashboard/projects");
        } catch (err) {
            console.error("Error submitting project:", err);
            alert(err.message || "Could not submit project. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-4">
            <motion.section
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <div>
                    <h1 className="text-xl md:text-2xl font-semibold text-slate-900">Submit New Project</h1>
                    <p className="text-xs text-slate-500 mt-1">
                        Tell us about your project and we'll get back to you with a proposal.
                    </p>
                </div>
            </motion.section>

            {/* Wallet Balance Display */}
            <motion.div
                className="rounded-2xl bg-gradient-to-r from-green-500 to-emerald-600 text-white p-5 shadow-sm"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.03 }}
            >
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs opacity-90 font-medium">Your Wallet Balance</p>
                        <p className="text-2xl font-bold mt-1">
                            {balanceLoading ? "Loading..." : `$${walletBalance.toFixed(2)}`}
                        </p>
                    </div>
                    <svg className="h-12 w-12 opacity-80" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
                        <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" />
                    </svg>
                </div>
                {budget && parseFloat(budget) > walletBalance && (
                    <div className="mt-3 bg-white/20 rounded-lg p-2 border border-white/30">
                        <p className="text-xs font-semibold">⚠️ Insufficient balance for this project!</p>
                        <p className="text-xs mt-1 opacity-90">Please add ${(parseFloat(budget) - walletBalance).toFixed(2)} more to proceed.</p>
                    </div>
                )}
            </motion.div>

            <motion.section
                className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.06 }}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">
                                Project Name *
                            </label>
                            <input
                                type="text"
                                value={projectName}
                                onChange={(e) => setProjectName(e.target.value)}
                                required
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="e.g., E-commerce Website"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">
                                Project Type *
                            </label>
                            <select
                                value={projectType}
                                onChange={(e) => setProjectType(e.target.value)}
                                required
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Select type...</option>
                                <option value="Web Application">Web Application</option>
                                <option value="Mobile App">Mobile App</option>
                                <option value="Desktop Software">Desktop Software</option>
                                <option value="AI/ML Solution">AI/ML Solution</option>
                                <option value="API Development">API Development</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">
                                Developers Needed *
                            </label>
                            <select
                                value={developersNeeded}
                                onChange={(e) => setDevelopersNeeded(e.target.value)}
                                required
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="1">1 Developer</option>
                                <option value="2">2 Developers</option>
                                <option value="3">3 Developers</option>
                                <option value="4">4 Developers</option>
                                <option value="5">5 Developers</option>
                                <option value="6">6+ Developers</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">
                                Budget (USD) *
                            </label>
                            <input
                                type="number"
                                value={budget}
                                onChange={(e) => setBudget(e.target.value)}
                                required
                                min="0"
                                step="100"
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="5000"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">
                                Expected Completion Date
                            </label>
                            <input
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Short Description *
                        </label>
                        <textarea
                            rows={2}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Brief overview of your project (1-2 sentences)"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Detailed Requirements *
                        </label>
                        <textarea
                            rows={6}
                            value={requirements}
                            onChange={(e) => setRequirements(e.target.value)}
                            required
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Describe your project requirements, features needed, target audience, technical preferences, etc."
                        />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            type="submit"
                            disabled={isSubmitting || (budget && parseFloat(budget) > walletBalance)}
                            className={`rounded-full px-6 py-2 text-xs font-semibold text-white transition-colors ${budget && parseFloat(budget) > walletBalance
                                ? 'bg-red-500 hover:bg-red-600 cursor-not-allowed'
                                : 'bg-black hover:bg-slate-900'
                                } disabled:opacity-60 disabled:cursor-not-allowed`}
                        >
                            {isSubmitting ? "Submitting..." :
                                budget && parseFloat(budget) > walletBalance ? "⚠️ Insufficient Balance" :
                                    "Submit Project"}
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate("/dashboard/projects")}
                            className="rounded-full bg-slate-200 px-6 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-300 transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </motion.section>

            <motion.div
                className="rounded-xl bg-blue-50 border border-blue-200 p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
            >
                <p className="text-xs font-semibold text-blue-900 mb-1">What happens next?</p>
                <ul className="text-xs text-blue-700 space-y-1">
                    <li>• Our admin team will review your project submission</li>
                    <li>• You'll receive feedback or approval within 24-48 hours</li>
                    <li>• Once approved, a project manager will be assigned</li>
                    <li>• You can track progress from the "My Projects" page</li>
                </ul>
            </motion.div>
        </div>
    );
}
