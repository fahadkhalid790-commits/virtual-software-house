import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadFull } from "tsparticles";
import { Link, NavLink } from "react-router-dom";

// About page with strong glassmorphism over dark particles background
function AboutPage() {
  const [particlesReady, setParticlesReady] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadFull(engine);
    }).then(() => setParticlesReady(true));
  }, []);

  return (
    <div className="App font-sans text-black min-h-screen">
      {/* Navbar copied from HomePage for consistent header */}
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

      <section className="pt-24 relative min-h-[80vh] flex items-center justify-center overflow-hidden">
        {particlesReady && (
          <Particles
            id="about-tsparticles"
            className="absolute inset-0 -z-10"
            options={{
              background: { color: { value: "#ffffff" } },
              fpsLimit: 60,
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
                number: { value: 120, density: { enable: true, area: 800 } },
                color: { value: "#94a3b8" },
                shape: { type: "circle" },
                opacity: { value: 0.4 },
                size: { value: { min: 1, max: 3 } },
                links: {
                  enable: true,
                  distance: 140,
                  color: "#cbd5f5",
                  opacity: 0.3,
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

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 w-full px-6"
        >
          <div className="max-w-5xl mx-auto p-8 md:p-12">
            <header className="mb-12 text-center">
              <motion.h1
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="font-display text-4xl md:text-5xl font-extrabold mb-4 bg-gradient-to-r from-black via-slate-800 to-black bg-clip-text text-transparent"
              >
                About Us
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-slate-600 text-base md:text-lg max-w-2xl mx-auto font-medium"
              >
                Building futuristic digital experiences with passion and precision
              </motion.p>
            </header>

            <section className="space-y-8 text-sm md:text-base leading-relaxed text-slate-700">
              <p>
                VIRTUAL SOFTWARE HOUSE is a modern software house focused on crafting high-quality web and mobile
                experiences. We combine thoughtful design, solid engineering, and reliable delivery to help
                businesses ship products that feel fast, secure, and polished.
              </p>

              <p>
                Our team brings experience across product strategy, UI/UX, full-stack development, and cloud
                infrastructure. Whether you're validating an idea or scaling an existing platform, we work as a
                partner to understand your goals and ship solutions that last.
              </p>

              <motion.div
                className="grid md:grid-cols-3 gap-6"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                variants={{
                  hidden: {},
                  visible: {
                    transition: {
                      staggerChildren: 0.2
                    }
                  }
                }}
              >
                <motion.div
                  variants={{
                    hidden: { opacity: 0, scale: 0.9 },
                    visible: { opacity: 1, scale: 1 }
                  }}
                  whileHover={{ y: -8, scale: 1.05 }}
                  transition={{ duration: 0.3 }}
                  className="border-2 border-slate-200 rounded-2xl p-6 shadow-md bg-white hover:border-black hover:shadow-xl hover:shadow-black/10"
                >
                  <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-black text-white mb-4">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                    </svg>
                  </div>
                  <h2 className="text-base font-bold mb-3 text-slate-900">What we value</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Clarity, transparency, and craftsmanship in every project—from kickoff to launch and beyond.
                  </p>
                </motion.div>
                <motion.div
                  variants={{
                    hidden: { opacity: 0, scale: 0.9 },
                    visible: { opacity: 1, scale: 1 }
                  }}
                  whileHover={{ y: -8, scale: 1.05 }}
                  transition={{ duration: 0.3 }}
                  className="border-2 border-slate-200 rounded-2xl p-6 shadow-md bg-white hover:border-black hover:shadow-xl hover:shadow-black/10"
                >
                  <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-black text-white mb-4">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <h2 className="text-base font-bold mb-3 text-slate-900">How we work</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Lean, collaborative teams with clear communication, regular demos, and honest timelines.
                  </p>
                </motion.div>
                <motion.div
                  variants={{
                    hidden: { opacity: 0, scale: 0.9 },
                    visible: { opacity: 1, scale: 1 }
                  }}
                  whileHover={{ y: -8, scale: 1.05 }}
                  transition={{ duration: 0.3 }}
                  className="border-2 border-slate-200 rounded-2xl p-6 shadow-md bg-white hover:border-black hover:shadow-xl hover:shadow-black/10"
                >
                  <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-black text-white mb-4">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h2 className="text-base font-bold mb-3 text-slate-900">Who we help</h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Startups, growing businesses, and teams that need a reliable technical partner they can trust.
                  </p>
                </motion.div>
              </motion.div>

              <p>
                Ready to talk about your next project? Head back to the home page to explore our services or reach
                out via the contact section to start the conversation.
              </p>
            </section>
          </div>
        </motion.div>
      </section>
    </div>
  );
}

export default AboutPage;
