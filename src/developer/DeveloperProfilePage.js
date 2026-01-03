import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import PasswordChangeModal from "../components/PasswordChangeModal";

export default function DeveloperProfilePage() {
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [editMode, setEditMode] = useState(false);
    const [fullName, setFullName] = useState("");
    const [bio, setBio] = useState("");
    const [skills, setSkills] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [showPasswordModal, setShowPasswordModal] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) {
            setError("You are not logged in.");
            setLoading(false);
            return;
        }

        fetch("http://localhost:5000/api/profile", {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(async (res) => {
                if (!res.ok) {
                    const text = await res.text();
                    throw new Error(text || "Failed to load profile");
                }
                return res.json();
            })
            .then((data) => {
                const mapped = {
                    email: data?.user?.email || "",
                    name: data?.user?.name || "",
                    bio: data?.user?.bio || "",
                    skills: data?.user?.skills || "",
                    role: data?.user?.role || "user",
                    avatarUrl: data?.user?.avatarUrl || "",
                };
                setProfile(mapped);
                setFullName(mapped.name);
                setBio(mapped.bio);
                setSkills(mapped.skills);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Error loading profile:", err);
                setError(err.message || "Error loading profile");
                setLoading(false);
            });
    }, []);

    const handleSaveProfile = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }

        setIsSaving(true);
        setSuccessMessage("");

        try {
            const res = await fetch("http://localhost:5000/api/profile", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name: fullName,
                    bio: bio,
                    skills: skills,
                }),
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || "Failed to update profile");
            }

            const data = await res.json();
            const user = data?.user || {};

            setProfile({
                email: user.email ?? profile.email,
                name: user.name ?? fullName,
                bio: user.bio ?? bio,
                skills: user.skills ?? skills,
                role: user.role ?? profile.role,
                avatarUrl: user.avatarUrl ?? profile.avatarUrl,
            });

            setEditMode(false);
            setSuccessMessage("Profile updated successfully!");
            setTimeout(() => setSuccessMessage(""), 3000);
        } catch (err) {
            console.error("Error saving profile:", err);
            alert(err.message || "Could not save profile. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) {
        return <p className="text-xs text-slate-500">Loading profile...</p>;
    }

    if (error) {
        return (
            <div className="rounded-2xl bg-white border border-red-200 shadow-sm p-4">
                <p className="text-sm font-semibold text-red-700">Profile could not be loaded.</p>
                <p className="text-xs text-red-600 mt-1">{error}</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <motion.section
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <div>
                    <h1 className="text-xl md:text-2xl font-semibold text-slate-900">Profile Settings</h1>
                    <p className="text-xs text-slate-500 mt-1">
                        Manage your developer profile, skills, and preferences.
                    </p>
                </div>
            </motion.section>

            {successMessage && (
                <motion.div
                    className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <p className="text-sm font-semibold text-emerald-700">{successMessage}</p>
                </motion.div>
            )}

            <motion.section
                className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6 space-y-4"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.05 }}
            >
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-slate-900">Account Information</h2>
                    {!editMode && (
                        <button
                            type="button"
                            onClick={() => setEditMode(true)}
                            className="rounded-full bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-slate-900 transition-colors"
                        >
                            Edit Profile
                        </button>
                    )}
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                        <input
                            type="email"
                            value={profile?.email || ""}
                            disabled
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-slate-50 text-slate-500 cursor-not-allowed"
                        />
                        <p className="text-[10px] text-slate-500 mt-1">Email cannot be changed</p>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Role</label>
                        <input
                            type="text"
                            value={profile?.role || ""}
                            disabled
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-slate-50 text-slate-500 cursor-not-allowed capitalize"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                        <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            disabled={!editMode}
                            className={`w-full rounded-lg border border-slate-300 px-3 py-2 text-sm ${editMode ? "bg-white" : "bg-slate-50"
                                } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                            placeholder="Enter your full name"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Bio</label>
                        <textarea
                            rows={3}
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            disabled={!editMode}
                            className={`w-full rounded-lg border border-slate-300 px-3 py-2 text-sm ${editMode ? "bg-white" : "bg-slate-50"
                                } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                            placeholder="Tell us about yourself"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Skills & Technologies</label>
                        <textarea
                            rows={2}
                            value={skills}
                            onChange={(e) => setSkills(e.target.value)}
                            disabled={!editMode}
                            className={`w-full rounded-lg border border-slate-300 px-3 py-2 text-sm ${editMode ? "bg-white" : "bg-slate-50"
                                } focus:outline-none focus:ring-2 focus:ring-blue-500`}
                            placeholder="e.g., React, Node.js, Python, AWS"
                        />
                    </div>

                    {editMode && (
                        <div className="flex gap-2 pt-2">
                            <button
                                type="button"
                                onClick={handleSaveProfile}
                                disabled={isSaving}
                                className="rounded-full bg-emerald-500 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                            >
                                {isSaving ? "Saving..." : "Save Changes"}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setEditMode(false);
                                    setFullName(profile?.name || "");
                                    setBio(profile?.bio || "");
                                    setSkills(profile?.skills || "");
                                }}
                                disabled={isSaving}
                                className="rounded-full bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-300 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    )}
                </div>
            </motion.section>

            <motion.section
                className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
            >
                <h2 className="text-sm font-semibold text-slate-900 mb-4">Security</h2>
                <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 rounded-lg border border-slate-200 bg-slate-50">
                        <div>
                            <p className="text-sm font-semibold text-slate-900">Change Password</p>
                            <p className="text-xs text-slate-500 mt-0.5">Update your account password</p>
                        </div>
                        <button
                            type="button"
                            className="rounded-full bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-300 transition-colors"
                            onClick={() => setShowPasswordModal(true)}
                        >
                            Change
                        </button>
                    </div>
                </div>
            </motion.section>

            {/* Password Change Modal */}
            <PasswordChangeModal
                isOpen={showPasswordModal}
                onClose={() => setShowPasswordModal(false)}
                onSuccess={() => {
                    setSuccessMessage("Password changed successfully!");
                    setTimeout(() => setSuccessMessage(""), 3000);
                }}
            />
        </div>
    );
}
