import { motion } from "framer-motion";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadFull } from "tsparticles";
// React Router v6+ routing primitives
import { BrowserRouter as Router, Routes, Route, Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import React, { useState, useEffect } from "react";
import DashboardLayout, { DashboardOverview, DashboardProfileSettings } from "./Dashboard"; // Dashboard layout + overview
import MyProjectsPage from "./dashboard/projects/MyProjectsPage";
import ProjectDashboardPage from "./dashboard/projects/ProjectDashboardPage";
import ClientSubmitProjectPage from "./dashboard/ClientSubmitProjectPage";
import ClientMessagesPage from "./dashboard/ClientMessagesPage";
import ClientProjectsPage from "./dashboard/ClientProjectsPage";
import ClientProjectDetailPage from "./dashboard/ClientProjectDetailPage";
import ClientProjectUpdatesPage from "./dashboard/ClientProjectUpdatesPage";
import AboutPage from "./About";
import AdminDashboardLayout, { AdminOverview, AdminProjectsPage } from "./admin/AdminDashboard";
import AdminApprovalsPage from "./admin/AdminApprovalsPage";
import AdminMessagesPage from "./admin/AdminMessagesPage";
import AdminTeamPage from "./admin/AdminTeamPage";
import AdminProfilePage from "./admin/AdminProfilePage";
import AdminReportsPage from "./admin/AdminReportsPage";
import AdminTasksPage from "./admin/AdminTasksPage";
import ManagerDashboardLayout from "./manager/ManagerDashboard";
import ManagerOverview from "./manager/ManagerOverview";
import ManagerProjectsPage from "./manager/ManagerProjectsPage";
import ManagerProfilePage from "./manager/ManagerProfilePage";
import ManagerMessagesPage from "./manager/ManagerMessagesPage";
import ManagerClientUpdatesPage from "./manager/ManagerClientUpdatesPage";
import ManagerTeamPage from "./manager/ManagerTeamPage";
import ManagerReportsPage from "./manager/ManagerReportsPage";
import ManagerProjectDetailPage from "./manager/ManagerProjectDetailPage";
import ManagerTasksPage from "./manager/ManagerTasksPage";
import DeveloperDashboardLayout from "./developer/DeveloperDashboard";
import DeveloperOverview from "./developer/DeveloperOverview";
import DeveloperProfilePage from "./developer/DeveloperProfilePage";
import DeveloperTasksPage from "./developer/DeveloperTasksPage";
import DeveloperProjectsPage from "./developer/DeveloperProjectsPage";
import DeveloperMessagesPage from "./developer/DeveloperMessagesPage";
import DeveloperTimesheetPage from "./developer/DeveloperTimesheetPage";
import TeamPage from "./Team";
import ServicesPage from "./Services";
import PaymentsPage from "./dashboard/PaymentsPage";
import SupportPage from "./dashboard/SupportPage";
import TicketDetailPage from "./dashboard/TicketDetailPage";
import AdminTicketsPage from "./admin/AdminTicketsPage";
import AdminWalletPage from "./admin/AdminWalletPage";
import AdminFinancialPage from "./admin/AdminFinancialPage";
import ManagerWalletPage from "./manager/ManagerWalletPage";
import DeveloperWalletPage from "./developer/DeveloperWalletPage";
import ClientWalletPage from "./dashboard/ClientWalletPage";



// ---------------------- Login Page ----------------------
function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [particlesReady, setParticlesReady] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadFull(engine);
    }).then(() => setParticlesReady(true));
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        // Try to get error message from response
        let errorMessage = "Login failed!";
        try {
          const text = await res.text();
          errorMessage = text || errorMessage;
        } catch (e) {
          console.error("Could not parse error response:", e);
        }

        // For 401 or 400, show wrong credentials message
        if (res.status === 400 || res.status === 401) {
          alert("Wrong credentials. Please check your email and password.");
        } else {
          alert(errorMessage);
        }
        console.error("Login failed with status:", res.status, "Message:", errorMessage);
        return;
      }

      const data = await res.json();

      if (data.token && data.user) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        const role = data.user.role || "client";
        if (role === "admin") {
          navigate("/admin");
        } else if (role === "manager") {
          navigate("/manager");
        } else if (role === "developer") {
          navigate("/developer");
        } else {
          navigate("/dashboard");
        }
      } else {
        alert("Login failed!");
      }
    } catch (err) {
      console.error("Login error:", err);
      alert("Could not reach the server. Please try again.");
    }
  };

  return (
    <div className="App font-sans text-black min-h-screen">
      {/* Background particles */}
      {particlesReady && (
        <Particles
          id="login-tsparticles"
          className="fixed inset-0 -z-10"
          options={{
            background: { color: { value: "#ffffff" } },
            fpsLimit: 30,
            interactivity: {
              events: {
                onHover: { enable: true, mode: "repulse" },
                onClick: { enable: true, mode: "push" },
                resize: true,
              },
              modes: {
                repulse: { distance: 120, duration: 0.4 },
                push: { quantity: 3 },
              },
            },
            particles: {
              number: { value: 40, density: { enable: true, area: 800 } },
              color: { value: "#000000" },
              shape: { type: "circle" },
              opacity: { value: 0.5 },
              size: { value: { min: 1, max: 3 } },
              links: {
                enable: true,
                distance: 130,
                color: "#000000",
                opacity: 0.25,
                width: 1,
              },
              move: {
                enable: true,
                speed: 1.3,
                direction: "none",
                outModes: { default: "bounce" },
              },
            },
            detectRetina: true,
          }}
        />
      )}

      {/* Header (same layout as main page, Login highlighted) */}
      <header className="glass fixed w-full top-0 z-50">
        <div className="container mx-auto flex justify-between items-center py-4 px-6">
          <h1 className="font-display text-2xl font-bold tracking-wide">
            <span className="inline-flex items-center gap-3">
              <span className="h-10 w-10 rounded-full bg-black text-white flex items-center justify-center text-xs font-bold tracking-[0.2em]">
                VS
              </span>
              <span className="flex flex-col items-start leading-tight">
                <span className="uppercase tracking-[0.35em] text-[10px] text-slate-500">VIRTUAL</span>
                <span className="text-sm text-slate-900">SOFTWARE HOUSE</span>
              </span>
            </span>
          </h1>
          <nav className="flex items-center space-x-4 text-sm uppercase tracking-wider">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `hover:underline ${isActive ? "font-semibold underline" : ""}`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/services"
              className={({ isActive }) =>
                `hover:underline ${isActive ? "font-semibold underline" : ""}`
              }
            >
              Services
            </NavLink>
            <NavLink
              to="/portfolio"
              className={({ isActive }) =>
                `hover:underline ${isActive ? "font-semibold underline" : ""}`
              }
            >
              Portfolio
            </NavLink>
            <NavLink
              to="/team"
              className={({ isActive }) =>
                `hover:underline ${isActive ? "font-semibold underline" : ""}`
              }
            >
              Team
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `hover:underline ${isActive ? "font-semibold underline" : ""}`
              }
            >
              About
            </NavLink>
            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `hover:underline ${isActive ? "font-semibold underline" : ""}`
              }
            >
              Contact
            </NavLink>
            <NavLink
              to="/login"
              className={({ isActive }) =>
                `ml-2 inline-flex items-center rounded-full border border-black px-4 py-1 text-xs font-semibold tracking-widest transition-colors hover:bg-black hover:text-white ${isActive ? "bg-black text-white" : ""
                }`
              }
            >
              Login
            </NavLink>
          </nav>
        </div>
      </header>

      {/* Login content */}
      <main className="pt-28 pb-16 flex items-center justify-center px-4 min-h-screen">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="bg-white/90 backdrop-blur-2xl border border-slate-200/60 rounded-3xl shadow-2xl p-8 md:p-10 relative overflow-hidden">
            {/* Decorative gradient */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-black via-slate-700 to-black"></div>

            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <h2 className="text-2xl md:text-3xl font-bold mb-2 text-center bg-gradient-to-r from-black to-slate-700 bg-clip-text text-transparent">
                Welcome Back
              </h2>
              <p className="text-center text-sm text-slate-600 mb-8">
                Log in to access your dashboard and manage your projects.
              </p>
            </motion.div>

            <form onSubmit={handleLogin} className="space-y-5">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                <label className="block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="you@company.com"
                  className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-black bg-white/80 transition-all duration-300 hover:border-slate-300"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
              >
                <label className="block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-black bg-white/80 transition-all duration-300 hover:border-slate-300"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </motion.div>

              <motion.button
                type="submit"
                className="w-full bg-gradient-to-r from-black to-slate-800 text-white py-3.5 rounded-xl text-sm font-bold tracking-widest uppercase shadow-lg shadow-black/20 hover:shadow-xl hover:shadow-black/30 transition-all duration-300"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              >
                Login
              </motion.button>
            </form>

            <motion.p
              className="mt-6 text-sm text-center text-slate-600"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.5 }}
            >
              Don’t have an account?{" "}
              <Link to="/signup" className="text-black hover:underline font-semibold transition-colors">
                Sign up
              </Link>
            </motion.p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

// ---------------------- Signup Page ----------------------
function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [particlesReady, setParticlesReady] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadFull(engine);
    }).then(() => setParticlesReady(true));
  }, []);

  const handleSignup = async (e) => {
    e.preventDefault();
    const res = await fetch("http://localhost:5000/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.text();
    alert(data); // "User registered successfully!"
  };

  return (
    <div className="App font-sans text-black min-h-screen">
      {/* Background particles */}
      {particlesReady && (
        <Particles
          id="signup-tsparticles"
          className="fixed inset-0 -z-10"
          options={{
            background: { color: { value: "#ffffff" } },
            fpsLimit: 30,
            interactivity: {
              events: {
                onHover: { enable: true, mode: "repulse" },
                onClick: { enable: true, mode: "push" },
                resize: true,
              },
              modes: {
                repulse: { distance: 120, duration: 0.4 },
                push: { quantity: 3 },
              },
            },
            particles: {
              number: { value: 40, density: { enable: true, area: 800 } },
              color: { value: "#000000" },
              shape: { type: "circle" },
              opacity: { value: 0.5 },
              size: { value: { min: 1, max: 3 } },
              links: {
                enable: true,
                distance: 130,
                color: "#000000",
                opacity: 0.25,
                width: 1,
              },
              move: {
                enable: true,
                speed: 1.3,
                direction: "none",
                outModes: { default: "bounce" },
              },
            },
            detectRetina: true,
          }}
        />
      )}

      {/* Header (same layout as main page, Sign Up highlighted) */}
      <header className="glass fixed w-full top-0 z-50">
        <div className="container mx-auto flex justify-between items-center py-4 px-6">
          <h1 className="font-display text-2xl font-bold tracking-wide">
            <span className="inline-flex items-center gap-3">
              <span className="h-10 w-10 rounded-full bg-black text-white flex items-center justify-center text-xs font-bold tracking-[0.2em]">
                VS
              </span>
              <span className="flex flex-col items-start leading-tight">
                <span className="uppercase tracking-[0.35em] text-[10px] text-slate-500">VIRTUAL</span>
                <span className="text-sm text-slate-900">SOFTWARE HOUSE</span>
              </span>
            </span>
          </h1>
          <nav className="flex items-center space-x-4 text-sm uppercase tracking-wider">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `hover:underline ${isActive ? "font-semibold underline" : ""}`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/services"
              className={({ isActive }) =>
                `hover:underline ${isActive ? "font-semibold underline" : ""}`
              }
            >
              Services
            </NavLink>
            <NavLink
              to="/portfolio"
              className={({ isActive }) =>
                `hover:underline ${isActive ? "font-semibold underline" : ""}`
              }
            >
              Portfolio
            </NavLink>
            <NavLink
              to="/team"
              className={({ isActive }) =>
                `hover:underline ${isActive ? "font-semibold underline" : ""}`
              }
            >
              Team
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `hover:underline ${isActive ? "font-semibold underline" : ""}`
              }
            >
              About
            </NavLink>
            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `hover:underline ${isActive ? "font-semibold underline" : ""}`
              }
            >
              Contact
            </NavLink>
            <NavLink
              to="/signup"
              className={({ isActive }) =>
                `ml-2 inline-flex items-center rounded-full border border-black px-4 py-1 text-xs font-semibold tracking-widest transition-colors hover:bg-black hover:text-white ${isActive ? "bg-black text-white" : ""
                }`
              }
            >
              Sign Up
            </NavLink>
          </nav>
        </div>
      </header>

      {/* Signup content */}
      <main className="pt-28 pb-16 flex items-center justify-center px-4 min-h-screen">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="bg-white/90 backdrop-blur-2xl border border-slate-200/60 rounded-3xl shadow-2xl p-8 md:p-10 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-black via-slate-700 to-black"></div>

            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <h2 className="text-2xl md:text-3xl font-bold mb-2 text-center bg-gradient-to-r from-black to-slate-700 bg-clip-text text-transparent">
                Create Your Account
              </h2>
              <p className="text-center text-sm text-slate-600 mb-8">
                Join Virtual Software House and start building amazing projects.
              </p>
            </motion.div>

            <form onSubmit={handleSignup} className="space-y-4">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                <label className="block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="Your name"
                  className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-black bg-white/80 transition-all duration-300 hover:border-slate-300"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
              >
                <label className="block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="you@company.com"
                  className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-black bg-white/80 transition-all duration-300 hover:border-slate-300"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, duration: 0.5 }}
              >
                <label className="block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  placeholder="Create a strong password"
                  className="w-full rounded-xl border-2 border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:border-black bg-white/80 transition-all duration-300 hover:border-slate-300"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </motion.div>

              <motion.button
                type="submit"
                className="w-full bg-gradient-to-r from-black to-slate-800 text-white py-3.5 rounded-xl text-sm font-bold tracking-widest uppercase shadow-lg shadow-black/20 hover:shadow-xl hover:shadow-black/30 transition-all duration-300"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.5 }}
              >
                Create Account
              </motion.button>
            </form>

            <motion.p
              className="mt-6 text-sm text-center text-slate-600"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7, duration: 0.5 }}
            >
              Already have an account?{" "}
              <Link to="/login" className="text-black hover:underline font-semibold transition-colors">
                Log in
              </Link>
            </motion.p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

// ---------------------- Home Page ----------------------
// HomePage is used for "/" and also for "/portfolio" and "/contact".
// The optional initialSection prop lets specific routes scroll to a
// section (e.g. portfolio/contact) after the page mounts.
function HomePage({ initialSection }) {
  const [particlesReady, setParticlesReady] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadFull(engine);
    }).then(() => {
      setParticlesReady(true);
    });
  }, []);

  useEffect(() => {
    if (!initialSection) return;
    const el = document.getElementById(initialSection);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }, [initialSection]);

  return (
    <div className="App font-sans text-black">
      {/* Global particles background */}
      {particlesReady && (
        <Particles
          id="tsparticles"
          className="fixed inset-0 -z-10"
          options={{
            background: { color: { value: "#ffffff" } },
            fpsLimit: 30,
            interactivity: {
              events: {
                onHover: { enable: true, mode: "repulse" },
                onClick: { enable: true, mode: "push" },
                resize: true,
              },
              modes: {
                repulse: { distance: 120, duration: 0.4 },
                push: { quantity: 4 },
              },
            },
            particles: {
              number: { value: 100, density: { enable: true, area: 800 } },
              color: { value: "#000000" },
              shape: { type: "circle" },
              opacity: { value: 0.6 },
              size: { value: { min: 1, max: 4 } },
              links: {
                enable: true,
                distance: 150,
                color: "#000000",
                opacity: 0.25,
                width: 1,
              },
              move: {
                enable: true,
                speed: 1.5,
                direction: "none",
                outModes: { default: "bounce" },
              },
            },
            detectRetina: true,
          }}
        />
      )}

      {/* Navbar */}
      <header className="glass fixed w-full top-0 z-50">
        <div className="container mx-auto flex justify-between items-center py-4 px-6">
          <h1 className="font-display text-2xl font-bold tracking-wide">
            <span className="inline-flex items-center gap-3">
              <span className="h-10 w-10 rounded-full bg-black text-white flex items-center justify-center text-xs font-bold tracking-[0.2em]">
                VS
              </span>
              <span className="flex flex-col items-start leading-tight">
                <span className="uppercase tracking-[0.35em] text-[10px] text-slate-500">VIRTUAL</span>
                <span className="text-sm text-slate-900">SOFTWARE HOUSE</span>
              </span>
            </span>
          </h1>
          <nav className="flex items-center space-x-4 text-sm uppercase tracking-wider">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `hover:underline ${isActive ? "font-semibold underline" : ""}`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/services"
              className={({ isActive }) =>
                `hover:underline ${isActive ? "font-semibold underline" : ""}`
              }
            >
              Services
            </NavLink>
            <NavLink
              to="/portfolio"
              className={({ isActive }) =>
                `hover:underline ${isActive ? "font-semibold underline" : ""}`
              }
            >
              Portfolio
            </NavLink>
            <NavLink
              to="/team"
              className={({ isActive }) =>
                `hover:underline ${isActive ? "font-semibold underline" : ""}`
              }
            >
              Team
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `hover:underline ${isActive ? "font-semibold underline" : ""}`
              }
            >
              About
            </NavLink>
            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `hover:underline ${isActive ? "font-semibold underline" : ""}`
              }
            >
              Contact
            </NavLink>
            <NavLink
              to="/login"
              className={({ isActive }) =>
                `ml-2 inline-flex items-center rounded-full border border-black px-4 py-1 text-xs font-semibold tracking-widest transition-colors hover:bg-black hover:text-white ${isActive ? "bg-black text-white" : ""
                }`
              }
            >
              Login
            </NavLink>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-transparent min-h-screen flex items-center justify-center">
        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="font-display text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-gradient-to-r from-black via-slate-800 to-black bg-clip-text text-transparent uppercase"
          >
            Virtual Software House
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl md:text-2xl max-w-3xl mx-auto text-slate-700 leading-relaxed mb-12 font-medium"
          >
            Building futuristic digital experiences with cutting-edge technology
          </motion.p>

          <motion.div
            className="flex flex-wrap justify-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <motion.a
              href="#services"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center px-8 py-4 text-sm font-bold uppercase tracking-widest bg-gradient-to-r from-black to-slate-800 text-white rounded-xl shadow-lg shadow-black/20 hover:shadow-xl hover:shadow-black/30 transition-all duration-300"
            >
              Get Started
              <svg className="ml-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </motion.a>

            <motion.div
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
            >
              <Link
                to="/about"
                className="inline-flex items-center px-8 py-4 text-sm font-bold uppercase tracking-widest border-2 border-black text-black rounded-xl hover:bg-black hover:text-white transition-all duration-300 shadow-md"
              >
                Learn More
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Three primary options always visible at the bottom of the first screen */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 w-full px-6">
          <div className="max-w-4xl mx-auto grid md:grid-cols-3 gap-4">
            {["Web Applications", "Mobile Apps", "AI Solutions"].map((label, i) => (
              <button
                key={i}
                className="w-full bg-white text-slate-900 border border-slate-500 rounded-full py-3 px-4 text-sm font-medium shadow-md hover:shadow-lg hover:-translate-y-1 transition-transform"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-24">
        <div className="container mx-auto text-center">
          <h3 className="font-display text-3xl font-bold mb-14 tracking-wide text-slate-900">
            Our Services
          </h3>
          <div className="grid md:grid-cols-3 gap-10">
            {["Web Applications", "Mobile Apps", "AI Solutions"].map((service, i) => (
              <div
                key={i}
                className="rounded-2xl p-8 border border-slate-500/70 bg-white/5 backdrop-blur-sm"
              >
                <h4 className="text-2xl font-semibold mb-3 text-slate-900">{service}</h4>
                <p className="text-base leading-relaxed text-slate-800">
                  High-quality {service.toLowerCase()} built by our expert team to look polished and perform fast.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio */}
      <section id="portfolio" className="py-24 border-t border-slate-200/70">
        <div className="container mx-auto px-6 max-w-6xl">
          <h3 className="font-display text-3xl font-bold mb-10 tracking-wide text-slate-900 text-center">
            Recent Work
          </h3>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                title: "SaaS Analytics Dashboard",
                desc: "End-to-end web platform with real-time metrics and role-based access.",
              },
              {
                title: "On-Demand Delivery App",
                desc: "Cross-platform mobile app for couriers, customers, and dispatch.",
              },
              {
                title: "AI Support Assistant",
                desc: "Chat-based assistant integrated into an existing customer portal.",
              },
            ].map((project) => (
              <article
                key={project.title}
                className="border border-slate-200/70 rounded-2xl p-6 shadow-sm flex flex-col justify-between bg-white/5 backdrop-blur-sm"
              >
                <div>
                  <h4 className="text-xl font-semibold mb-2 text-slate-900">{project.title}</h4>
                  <p className="text-sm text-slate-600 mb-4">{project.desc}</p>
                </div>
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
                  Design · Development · Launch
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Team Snapshot */}
      <section id="team" className="py-24 border-t border-slate-200/70">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-10">
            <div className="max-w-xl">
              <h3 className="font-display text-3xl font-bold mb-4 tracking-wide text-slate-900">
                Your Project Team
              </h3>
              <p className="text-slate-700 mb-4 text-sm md:text-base">
                We keep teams small and senior so you always work with designers and engineers who can make
                decisions, not just take tickets.
              </p>
              <ul className="space-y-2 text-sm text-slate-700 list-disc list-inside">
                <li>Product lead to help shape scope and roadmap.</li>
                <li>Full‑stack engineers focused on performance and reliability.</li>
                <li>UI/UX support to keep everything usable and on‑brand.</li>
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm text-slate-800">
              <div className="border border-slate-200/70 rounded-xl p-4 shadow-sm bg-white/5 backdrop-blur-sm">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500 mb-1">Experience</p>
                <p className="text-lg font-semibold">5+ years avg.</p>
              </div>
              <div className="border border-slate-200/70 rounded-xl p-4 shadow-sm bg-white/5 backdrop-blur-sm">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500 mb-1">Projects shipped</p>
                <p className="text-lg font-semibold">40+</p>
              </div>
              <div className="border border-slate-200/70 rounded-xl p-4 shadow-sm bg-white/5 backdrop-blur-sm">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500 mb-1">Client retention</p>
                <p className="text-lg font-semibold">90%</p>
              </div>
              <div className="border border-slate-200/70 rounded-xl p-4 shadow-sm bg-white/5 backdrop-blur-sm">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500 mb-1">Time zones</p>
                <p className="text-lg font-semibold">EU · US · Asia</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pre-Footer: Call to Action & Highlights */}
      <section
        id="connect"
        aria-labelledby="prefooter-heading"
        className="py-20 border-t border-slate-200/70"
      >
        <div className="container mx-auto px-6 max-w-6xl grid gap-16 lg:grid-cols-[3fr,2fr] items-start">
          {/* CTA Block */}
          <div>
            <h2
              id="prefooter-heading"
              className="font-display text-3xl md:text-4xl font-bold text-slate-900 mb-4"
            >
              Have a project in mind? Let's build it together.
            </h2>
            <p className="text-slate-600 mb-8 max-w-xl">
              Partner with GlobalDev Studio to turn your ideas into scalable, secure, and beautifully crafted digital products.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="#contact"
                className="inline-flex justify-center items-center rounded-full bg-blue-600 text-white px-7 py-3 text-sm font-semibold tracking-wide shadow-md hover:bg-blue-700 transition-colors"
              >
                Get a Quote
              </a>
              <a
                href="#contact"
                className="inline-flex justify-center items-center rounded-full border border-slate-400 px-7 py-3 text-sm font-semibold tracking-wide text-slate-900 hover:bg-slate-100 transition-colors"
              >
                Contact Us
              </a>
            </div>
          </div>

          {/* Why Choose Us & Tech Stack */}
          <div className="space-y-10">
            <section aria-labelledby="why-choose-us-heading" className="text-left">
              <h3
                id="why-choose-us-heading"
                className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500 mb-4"
              >
                Why Choose Us
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left text-slate-800 text-sm">
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
                  <p className="font-medium mb-1">Experienced development team</p>
                  <p className="text-xs text-slate-500">Senior engineers focused on quality and reliability.</p>
                </div>
                <div className="border border-slate-200/70 rounded-xl p-4 shadow-sm bg-white/5 backdrop-blur-sm">
                  <p className="font-medium mb-1">Scalable &amp; secure solutions</p>
                  <p className="text-xs text-slate-500">Architected to grow with your customers and data.</p>
                </div>
                <div className="border border-slate-200/70 rounded-xl p-4 shadow-sm bg-white/5 backdrop-blur-sm">
                  <p className="font-medium mb-1">On-time delivery</p>
                  <p className="text-xs text-slate-500">Structured processes that keep projects on track.</p>
                </div>
                <div className="border border-slate-200/70 rounded-xl p-4 shadow-sm bg-white/5 backdrop-blur-sm">
                  <p className="font-medium mb-1">Long-term support</p>
                  <p className="text-xs text-slate-500">We partner with you beyond launch for ongoing success.</p>
                </div>
              </div>
            </section>

            <section aria-labelledby="tech-stack-heading">
              <h3
                id="tech-stack-heading"
                className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500 mb-4"
              >
                Our Expertise
              </h3>
              <div className="flex flex-wrap gap-3">
                {["Web Applications", "Mobile Apps", "Backend Systems", "Databases (MySQL)"].map(
                  (item) => (
                    <span
                      key={item}
                      className="inline-flex items-center rounded-full border border-slate-300/70 bg-white/5 px-4 py-1 text-xs font-medium text-slate-800 shadow-sm backdrop-blur-sm"
                    >
                      {item}
                    </span>
                  )
                )}
              </div>
            </section>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-16">
        <div className="container mx-auto px-6 max-w-4xl grid gap-10 md:grid-cols-[3fr,2fr] items-start text-white bg-black/70 rounded-3xl border border-slate-700 backdrop-blur-sm p-8 md:p-10">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-bold mb-4">Tell us about your project</h2>
            <p className="text-slate-300 mb-6 text-sm md:text-base">
              To share details about your project and track everything in one place, start by creating an
              account. Once you sign up, you can submit a project brief from your client dashboard and our
              team will review it for approval.
            </p>
            <Link
              to="/signup"
              className="inline-flex items-center justify-center rounded-full bg-blue-600 px-7 py-2.5 text-sm font-semibold tracking-wide text-white hover:bg-blue-700 transition-colors"
            >
              Get started
            </Link>
          </div>
          <div className="space-y-4 text-sm text-slate-200">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-slate-400 mb-1">Email</p>
              <p>hello@virtualsoftwarehouse.com</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-slate-400 mb-1">Typical project size</p>
              <p>$5k – $50k, from MVPs to long‑term retainers.</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-slate-400 mb-1">Location</p>
              <p>Remote‑first team working across time zones.</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-slate-400 mb-1">Next step</p>
              <p className="text-xs text-slate-300">
                Click “Get started” to create an account and submit your first project for review.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer is rendered globally in the main App layout */}
    </div>
  );
}

// Simple placeholder for dashboard sub-pages while we wire up navigation.
// Each real page (projects, milestones, messages, etc.) will replace this component.
function DashboardPlaceholder({ title }) {
  return (
    <div className="space-y-3">
      <h1 className="text-xl md:text-2xl font-semibold text-slate-900">{title}</h1>
      <p className="text-xs text-slate-500">
        This section is wired to the sidebar and routed under /dashboard, but its detailed functionality
        hasn&apos;t been implemented yet.
      </p>
    </div>
  );
}

// ---------------------- Main App with Routing ----------------------
function App() {
  return (
    // BrowserRouter wraps the whole app so all pages & the navbar
    // participate in client-side routing without full page reloads.
    <Router>
      {/* All top-level page routes for the marketing site and dashboard */}
      <Routes>
        {/* Marketing site */}
        <Route path="/" element={<HomePage />} />
        {/* Reuse HomePage for these URLs but scroll directly to the section */}
        <Route path="/portfolio" element={<HomePage initialSection="portfolio" />} />
        <Route path="/contact" element={<HomePage initialSection="contact" />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Client dashboard area with nested routes under /dashboard */}
        <Route path="/dashboard" element={<DashboardLayout basePath="/dashboard" />}>
          <Route index element={<DashboardOverview />} />
          {/* My Projects: list of projects for the client */}
          <Route path="projects" element={<ClientProjectsPage />} />
          {/* Enhanced per-project dashboard view */}
          <Route path="projects/:id" element={<ClientProjectDetailPage />} />
          <Route path="projects/:projectId/legacy" element={<ProjectDashboardPage />} />
          {/* Submit new project */}
          <Route path="submit" element={<ClientSubmitProjectPage />} />
          {/* Messages */}
          <Route path="messages" element={<ClientMessagesPage />} />
          {/* Project Updates */}
          <Route path="updates" element={<ClientProjectUpdatesPage />} />
          {/* Payment and Support pages */}
          <Route path="billing" element={<PaymentsPage />} />
          <Route path="support" element={<SupportPage />} />
          <Route path="support/:id" element={<TicketDetailPage />} />
          <Route path="profile" element={<DashboardProfileSettings />} />
          <Route path="wallet" element={<ClientWalletPage />} />
        </Route>

        {/* Admin portal with nested routes for different sections */}
        <Route path="/admin" element={<AdminDashboardLayout />}>
          <Route index element={<AdminOverview />} />
          <Route path="projects" element={<AdminProjectsPage />} />
          <Route path="approvals" element={<AdminApprovalsPage />} />
          <Route path="tasks" element={<AdminTasksPage />} />
          <Route path="projects" element={<AdminProjectsPage />} />
          <Route path="team" element={<AdminTeamPage />} />
          <Route path="tickets" element={<AdminTicketsPage />} />
          <Route path="support/:id" element={<TicketDetailPage />} />
          <Route path="reports" element={<AdminReportsPage />} />
          <Route path="profile" element={<AdminProfilePage />} />
          <Route path="wallet" element={<AdminWalletPage />} />
          <Route path="financial" element={<AdminFinancialPage />} />
        </Route>

        {/* Project Manager portal with nested routes */}
        <Route path="/manager" element={<ManagerDashboardLayout />}>
          <Route index element={<ManagerOverview />} />
          <Route path="projects" element={<ManagerProjectsPage />} />
          <Route path="projects/:projectId" element={<ManagerProjectDetailPage />} />
          <Route path="tasks" element={<ManagerTasksPage />} />
          <Route path="messages" element={<ManagerMessagesPage />} />
          <Route path="clients" element={<ManagerClientUpdatesPage />} />
          <Route path="team" element={<ManagerTeamPage />} />
          <Route path="reports" element={<ManagerReportsPage />} />
          <Route path="profile" element={<ManagerProfilePage />} />
          <Route path="wallet" element={<ManagerWalletPage />} />
        </Route>

        {/* Developer portal with nested routes */}
        <Route path="/developer" element={<DeveloperDashboardLayout />}>
          <Route index element={<DeveloperOverview />} />
          <Route path="tasks" element={<DeveloperTasksPage />} />
          <Route path="projects" element={<DeveloperProjectsPage />} />
          <Route path="messages" element={<DeveloperMessagesPage />} />
          <Route path="timesheet" element={<DeveloperTimesheetPage />} />
          <Route path="profile" element={<DeveloperProfilePage />} />
          <Route path="wallet" element={<DeveloperWalletPage />} />
        </Route>
      </Routes>
      {/* Footer is outside <Routes> so it is visible on every page */}
      <Footer />
    </Router>
  );
}

// ---------------------- Footer ----------------------
function Footer() {
  const location = useLocation();

  // Hide footer on dashboard routes
  const isDashboardRoute = location.pathname.startsWith('/dashboard') ||
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/manager') ||
    location.pathname.startsWith('/developer');

  if (isDashboardRoute) return null;

  return (
    <footer className="relative z-50 bg-black text-white py-6 mt-10 w-full">
      <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between">
        {/* Website Name */}
        <h2 className="text-lg font-bold mb-4 md:mb-0">
          VIRTUAL SOFTWARE HOUSE
        </h2>

        {/* Social Links */}
        <div className="flex space-x-6 mb-4 md:mb-0 text-sm">
          <a href="https://instagram.com" className="hover:text-blue-400" target="_blank" rel="noreferrer">
            Instagram
          </a>
          <a href="https://twitter.com" className="hover:text-blue-400" target="_blank" rel="noreferrer">
            Twitter
          </a>
          <a href="https://facebook.com" className="hover:text-blue-400" target="_blank" rel="noreferrer">
            Facebook
          </a>
          <a href="https://linkedin.com" className="hover:text-blue-400" target="_blank" rel="noreferrer">
            LinkedIn
          </a>
          <a href="https://github.com" className="hover:text-blue-400" target="_blank" rel="noreferrer">
            GitHub
          </a>
        </div>

        {/* Copyright */}
        <p className="text-sm">
          © {new Date().getFullYear()} VIRTUAL SOFTWARE HOUSE. All rights reserved.
        </p>
      </div>
    </footer>
  );
}



export default App;