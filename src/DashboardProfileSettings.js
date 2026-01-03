import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import PasswordChangeModal from "./components/PasswordChangeModal";

export function DashboardProfileSettings() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [editMode, setEditMode] = useState(false);
    const [fullName, setFullName] = useState("");
    const [bio, setBio] = useState("");
    const [avatarPreview, setAvatarPreview] = useState("");
    const [avatarFile, setAvatarFile] = useState(null);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) return;

        fetch("http://localhost:5000/api/profile", {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((res) => res.json())
            .then((data) => {
                const user = data.user || {};
                setProfile(user);
                setFullName(user.name || "");
                setBio(user.bio || "");
                setAvatarPreview(user.avatarUrl || "");
                setLoading(false);
            })
            .catch((err) => {
                console.error("Profile Load Error:", err);
                setLoading(false);
            });
    }, []);

    const handleSave = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("token");

        // In a real app, handle file upload for avatar here first
        // For now, we update text fields
        try {
            const res = await fetch("http://localhost:5000/api/profile", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ name: fullName, bio }),
            });

            if (res.ok) {
                alert("Profile updated!");
                setEditMode(false);
                setProfile(prev => ({ ...prev, name: fullName, bio }));
            }
        } catch (err) {
            alert("Failed to update profile");
        }
    };

    if (loading) return <div className="p-8">Loading profile...</div>;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-2xl mx-auto"
        >
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h2 className="text-lg font-bold text-slate-800">Profile Settings</h2>
                    {!editMode && (
                        <button
                            onClick={() => setEditMode(true)}
                            className="text-sm font-medium text-blue-600 hover:text-blue-700"
                        >
                            Edit Profile
                        </button>
                    )}
                </div>

                <div className="p-8">
                    <div className="flex items-center gap-6 mb-8">
                        <div className="h-20 w-20 rounded-full bg-slate-200 flex items-center justify-center text-xl font-bold text-slate-500 overflow-hidden ring-4 ring-slate-50">
                            {avatarPreview ? (
                                <img src={avatarPreview} alt="Avatar" className="h-full w-full object-cover" />
                            ) : (
                                fullName.charAt(0)
                            )}
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-slate-900">{profile?.name}</h3>
                            <p className="text-slate-500">{profile?.email}</p>
                            <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider">{profile?.role}</p>
                        </div>
                    </div>

                    <form onSubmit={handleSave} className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
                            <input
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                disabled={!editMode}
                                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-50 disabled:text-slate-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Bio</label>
                            <textarea
                                rows={4}
                                value={bio}
                                onChange={(e) => setBio(e.target.value)}
                                disabled={!editMode}
                                className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-slate-50 disabled:text-slate-500"
                                placeholder="Tell us a bit about yourself..."
                            />
                        </div>

                        {editMode && (
                            <div className="flex gap-4 pt-4">
                                <button
                                    type="submit"
                                    className="px-6 py-2 bg-black text-white rounded-lg font-medium hover:bg-slate-800 transition-colors"
                                >
                                    Save Changes
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditMode(false);
                                        setFullName(profile.name);
                                        setBio(profile.bio);
                                    }}
                                    className="px-6 py-2 bg-slate-100 text-slate-700 rounded-lg font-medium hover:bg-slate-200 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        )}
                    </form>
                </div>
            </div>

            {/* Success Message */}
            {successMessage && (
                <motion.div
                    className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 mt-4"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <p className="text-sm font-semibold text-emerald-700">{successMessage}</p>
                </motion.div>
            )}

            {/* Security Section */}
            <motion.div
                className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mt-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
            >
                <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50">
                    <h2 className="text-lg font-bold text-slate-800">Security</h2>
                </div>
                <div className="p-8">
                    <div className="flex items-center justify-between p-4 rounded-lg border border-slate-200 bg-slate-50">
                        <div>
                            <p className="text-sm font-semibold text-slate-900">Change Password</p>
                            <p className="text-xs text-slate-500 mt-0.5">Update your account password</p>
                        </div>
                        <button
                            type="button"
                            className="rounded-full bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
                            onClick={() => setShowPasswordModal(true)}
                        >
                            Change
                        </button>
                    </div>
                </div>
            </motion.div>

            {/* Password Change Modal */}
            <PasswordChangeModal
                isOpen={showPasswordModal}
                onClose={() => setShowPasswordModal(false)}
                onSuccess={() => {
                    setSuccessMessage("Password changed successfully!");
                    setTimeout(() => setSuccessMessage(""), 3000);
                }}
            />
        </motion.div>
    );
}
