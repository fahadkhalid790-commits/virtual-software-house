import React, { useState } from "react";
import { motion } from "framer-motion";

export default function WithdrawalModal({ isOpen, onClose, currentBalance, onSubmit }) {
    const [amount, setAmount] = useState("");
    const [method, setMethod] = useState("bank");
    const [destinationDetails, setDestinationDetails] = useState({
        account_number: "",
        routing_number: "",
        account_name: "",
        bank_name: ""
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const withdrawAmount = parseFloat(amount);

        if (!withdrawAmount || withdrawAmount <= 0) {
            setError("Please enter a valid amount");
            return;
        }

        if (withdrawAmount > currentBalance) {
            setError(`Insufficient balance. You have $${currentBalance.toFixed(2)}`);
            return;
        }

        // Validate destination details based on method
        if (method === 'bank') {
            if (!destinationDetails.account_number || !destinationDetails.routing_number || !destinationDetails.account_name) {
                setError("Please fill in all bank details");
                return;
            }
        } else if (method === 'paypal') {
            if (!destinationDetails.email) {
                setError("Please enter PayPal email");
                return;
            }
        }

        setSubmitting(true);

        try {
            await onSubmit({
                amount: withdrawAmount,
                method,
                destination_details: destinationDetails
            });

            // Reset form
            setAmount("");
            setDestinationDetails({
                account_number: "",
                routing_number: "",
                account_name: "",
                bank_name: ""
            });
            onClose();
        } catch (err) {
            setError(err.message || "Failed to submit withdrawal request");
        } finally {
            setSubmitting(false);
        }
    };

    const handleMethodChange = (newMethod) => {
        setMethod(newMethod);
        // Reset destination details when method changes
        if (newMethod === 'bank') {
            setDestinationDetails({
                account_number: "",
                routing_number: "",
                account_name: "",
                bank_name: ""
            });
        } else if (newMethod === 'paypal') {
            setDestinationDetails({ email: "" });
        } else if (newMethod === 'stripe') {
            setDestinationDetails({ email: "" });
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto"
            >
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-2xl font-bold text-gray-900">Withdraw Funds</h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-700">
                        <span className="font-semibold">Available Balance:</span> ${currentBalance.toFixed(2)}
                    </p>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Amount */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Withdrawal Amount ($) *
                        </label>
                        <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            max={currentBalance}
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            required
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="0.00"
                        />
                    </div>

                    {/* Method */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Withdrawal Method *
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                            {['bank', 'paypal', 'stripe', 'crypto'].map((m) => (
                                <button
                                    key={m}
                                    type="button"
                                    onClick={() => handleMethodChange(m)}
                                    className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors ${method === m
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                >
                                    {m.charAt(0).toUpperCase() + m.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Destination Details */}
                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-gray-700">
                            Destination Details *
                        </label>

                        {method === 'bank' && (
                            <>
                                <input
                                    type="text"
                                    placeholder="Account Name"
                                    value={destinationDetails.account_name || ""}
                                    onChange={(e) => setDestinationDetails({ ...destinationDetails, account_name: e.target.value })}
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <input
                                    type="text"
                                    placeholder="Bank Name"
                                    value={destinationDetails.bank_name || ""}
                                    onChange={(e) => setDestinationDetails({ ...destinationDetails, bank_name: e.target.value })}
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <input
                                    type="text"
                                    placeholder="Account Number"
                                    value={destinationDetails.account_number || ""}
                                    onChange={(e) => setDestinationDetails({ ...destinationDetails, account_number: e.target.value })}
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <input
                                    type="text"
                                    placeholder="Routing Number"
                                    value={destinationDetails.routing_number || ""}
                                    onChange={(e) => setDestinationDetails({ ...destinationDetails, routing_number: e.target.value })}
                                    required
                                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </>
                        )}

                        {(method === 'paypal' || method === 'stripe') && (
                            <input
                                type="email"
                                placeholder={`${method.charAt(0).toUpperCase() + method.slice(1)} Email`}
                                value={destinationDetails.email || ""}
                                onChange={(e) => setDestinationDetails({ ...destinationDetails, email: e.target.value })}
                                required
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        )}

                        {method === 'crypto' && (
                            <input
                                type="text"
                                placeholder="Wallet Address"
                                value={destinationDetails.wallet_address || ""}
                                onChange={(e) => setDestinationDetails({ ...destinationDetails, wallet_address: e.target.value })}
                                required
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        )}
                    </div>

                    {/* Info */}
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                        <p className="text-xs text-amber-700">
                            ⚠️ Your withdrawal request will be reviewed by an admin before processing. Funds will be deducted only after approval.
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                        <button
                            type="submit"
                            disabled={submitting}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                        >
                            {submitting ? "Submitting..." : "Submit Request"}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}
