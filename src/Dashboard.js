
import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, Link, Outlet, useLocation, useOutletContext } from "react-router-dom";
import { HiSparkles } from "react-icons/hi2";

// Helper Profile API
async function updateProfileApi(profile) {
  const token = window.localStorage.getItem("token");
  if (!token) throw new Error("You are not logged in.");

  const res = await fetch("http://localhost:5000/api/profile", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token} `,
    },
    body: JSON.stringify({
      name: profile.name,
      bio: profile.bio,
      avatarUrl: profile.avatarUrl,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Failed to update profile");
  }

  const data = await res.json();
  const user = data?.user || {};
  await new Promise((resolve) => setTimeout(resolve, 300));

  return {
    email: user.email ?? profile.email,
    name: user.name ?? profile.name,
    bio: user.bio ?? profile.bio,
    avatarUrl: user.avatarUrl ?? profile.avatarUrl,
  };
}

export default function DashboardLayout({ basePath = "/dashboard" }) {
  const navigate = useNavigate();
  const location = useLocation();

  // Profile State
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Project & UI State
  const [projects, setProjects] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Notification State
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    if (showNotifications) {
      const token = localStorage.getItem("token");
      fetch("http://localhost:5000/api/notifications", {
        headers: { Authorization: `Bearer ${token} ` }
      })
        .then(res => res.json())
        .then(data => setNotifications(data))
        .catch(err => console.error(err));
    }
  }, [showNotifications]);

  // New Project Form State
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectClient, setNewProjectClient] = useState("");
  const [newProjectDue, setNewProjectDue] = useState("");
  const [newProjectDevelopers, setNewProjectDevelopers] = useState("");
  const [newProjectBudget, setNewProjectBudget] = useState("");
  const [newProjectType, setNewProjectType] = useState("");
  const [newProjectSummary, setNewProjectSummary] = useState("");

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    // Parallel fetch: Profile & Projects
    Promise.all([
      fetch("http://localhost:5000/api/profile", { headers: { Authorization: `Bearer ${token} ` } }),
      fetch("http://localhost:5000/api/projects", { headers: { Authorization: `Bearer ${token} ` } })
    ]).then(async ([profRes, projRes]) => {
      if (profRes.status === 401 || projRes.status === 401) {
        handleLogout();
        return;
      }

      const profData = await profRes.json();
      const projData = await projRes.json();

      setProfile(profData);
      setProjects(projData || []);
      setLoading(false);
    }).catch(err => {
      console.error("Dashboard Load Error:", err);
      setError("Failed to load dashboard data.");
      setLoading(false);
    });
  }, [navigate]);

  const userEmail = profile?.user?.email || "";
  const userRole = profile?.user?.role || "user";
  const userName = profile?.user?.name || "Client";

  // Shared Add Project Logic
  const handleAddProject = async (e) => {
    e.preventDefault();
    const name = newProjectName.trim();
    if (!name) return;

    const token = localStorage.getItem("token");
    if (!token) return navigate("/login");

    try {
      const res = await fetch("http://localhost:5000/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token} ` },
        body: JSON.stringify({
          projectName: name,
          shortDescription: newProjectSummary.trim() || null,
          developersRequired: newProjectDevelopers || null,
          budget: newProjectBudget || null,
          dueDate: newProjectDue || null,
          projectType: newProjectType.trim() || null,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        alert(text || "Failed to create project");
        return;
      }

      const data = await res.json();
      setProjects((prev) => [
        {
          id: data.project_id,
          name: data.project_name || name,
          client: newProjectClient.trim() || "",
          status: data.status || "Pending",
          due_date: data.due_date || newProjectDue || null,
          developers_required: data.developers_required,
          payment_amount: data.payment_amount,
          project_type: data.project_type,
        },
        ...prev,
      ]);

      setNewProjectName("");
      setNewProjectClient("");
      setNewProjectDue("");
      setNewProjectDevelopers("");
      setNewProjectBudget("");
      setNewProjectType("");
      setNewProjectSummary("");
      alert("Project created successfully!");
    } catch (err) {
      console.error("Create Project Error:", err);
      alert("Error creating project.");
    }
  };

  const menuItems = [
    { key: "overview", label: "Overview", path: basePath, icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
    { key: "projects", label: "My Projects", path: `${basePath}/projects`, icon: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" },
    { key: "submit", label: "Start Project", path: `${basePath}/submit`, icon: "M12 4v16m8-8H4" },
    { key: "messages", label: "Messages", path: `${basePath}/messages`, icon: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" },
    { key: "updates", label: "Updates", path: `${basePath}/updates`, icon: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" },
    { key: "payments", label: "Billing", path: `${basePath}/billing`, icon: "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" },
    { key: "wallet", label: "Wallet", path: `${basePath}/wallet`, icon: "M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" },
    { key: "support", label: "Support", path: `${basePath}/support`, icon: "M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" },
    { key: "settings", label: "Settings", path: `${basePath}/profile`, icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" },
  ];

  const outletContext = {
    userEmail, userRole, projects,
    newProjectName, setNewProjectName,
    newProjectClient, setNewProjectClient,
    newProjectDue, setNewProjectDue,
    newProjectDevelopers, setNewProjectDevelopers,
    newProjectBudget, setNewProjectBudget,
    newProjectType, setNewProjectType,
    newProjectSummary, setNewProjectSummary,
    handleAddProject,
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 selection:bg-blue-100 selection:text-blue-900">
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900/95 backdrop-blur-xl border-r border-white/10 text-white transition-transform duration-300 md:relative md:translate-x-0 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex flex-col h-full">
          <div className="px-6 py-8 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <span className="font-bold text-white text-sm">VS</span>
              </div>
              <div>
                <h1 className="text-sm font-bold tracking-wide">VIRTUAL</h1>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest">Workspace</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            <p className="px-3 mb-4 text-[10px] font-semibold uppercase tracking-widest text-slate-500">Menu</p>
            {menuItems.map((item) => {
              const active = location.pathname === item.path || location.pathname.startsWith(item.path + "/");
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
                  <svg className={`h-5 w-5 ${active ? "text-blue-400" : "text-slate-500 group-hover:text-slate-300"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                  </svg>
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-white/10">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-xs font-bold ring-2 ring-black">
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
              {menuItems.find(i => location.pathname === i.path || location.pathname.startsWith(i.path + "/"))?.label || "Dashboard"}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors focus:outline-none focus:bg-slate-100"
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

        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-gradient-to-br from-slate-50 to-blue-50/30">
          <div className="max-w-6xl mx-auto space-y-8">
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

export function useDashboardOutlet() {
  return useOutletContext();
}

export function DashboardOverview() {
  const { projects, userEmail } = useDashboardOutlet();

  const activeCount = projects.filter(p => ["In Progress", "Approved"].includes(p.status)).length;
  const pendingCount = projects.filter(p => ["Pending", "Planning"].includes(p.status)).length;
  const completedCount = projects.filter(p => p.status === "Completed").length;

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="glass-panel rounded-3xl p-8 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-12 -mt-6 -mr-6 bg-gradient-to-br from-blue-500/20 to-purple-500/20 blur-3xl rounded-full h-64 w-64" />
        <div className="flex items-center gap-3 relative z-10">
          <h2 className="text-3xl font-bold text-slate-900">Welcome back, {userEmail?.split('@')[0] || "Client"}!</h2>
          <motion.div
            animate={{ rotate: [0, 14, -8, 14, -4, 10, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 3 }}
            className="text-3xl"
          >
            <HiSparkles className="text-yellow-400" />
          </motion.div>
        </div>
        <p className="text-slate-600 mt-2 max-w-xl relative z-10">
          Here's what's happening with your projects today. You have {activeCount} active projects.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <StatCard label="Active" value={activeCount} color="blue" icon="M13 10V3L4 14h7v7l9-11h-7z" />
        <StatCard label="Pending" value={pendingCount} color="amber" icon="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        <StatCard label="Completed" value={completedCount} color="emerald" icon="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="font-bold text-slate-800">Recent Projects</h3>
          <Link to="projects" className="text-sm text-blue-600 font-medium hover:text-blue-700">View All &rarr;</Link>
        </div>
        <div className="divide-y divide-slate-100">
          {projects.slice(0, 5).map(p => (
            <div key={p.project_id || p.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
              <div>
                <p className="font-semibold text-slate-900 text-sm">{p.project_name || p.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{p.project_type || "General Project"}</p>
              </div>
              <StatusBadge status={p.status} />
            </div>
          ))}
          {projects.length === 0 && (
            <div className="p-8 text-center text-slate-500 text-sm">No projects found. Start one today!</div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function StatCard({ label, value, color, icon }) {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
  };

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ duration: 0.2 }}
      className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4 hover:shadow-lg hover:border-slate-300 transition-all"
    >
      <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${colorClasses[color]}`}>
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
        </svg>
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{label} Projects</p>
        <p className="text-3xl font-bold text-slate-800">{value}</p>
      </div>
    </motion.div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    "In Progress": "bg-blue-100 text-blue-700",
    "Completed": "bg-emerald-100 text-emerald-700",
    "Pending": "bg-amber-100 text-amber-700",
    "Approved": "bg-indigo-100 text-indigo-700",
    "Planning": "bg-purple-100 text-purple-700",
  }[status] || "bg-slate-100 text-slate-700";

  return (
    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${styles}`}>
      {status || "Pending"}
    </span>
  );
}

export { DashboardProfileSettings } from "./DashboardProfileSettings";
