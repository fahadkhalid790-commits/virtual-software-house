import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadFull } from "tsparticles";
import { Link, NavLink } from "react-router-dom";

function TeamPage() {
  const [particlesReady, setParticlesReady] = useState(false);

  const admin = {
    name: "Fahad Khalid",
    role: "Founder & Lead Engineer",
    email: "fahadkhalid790@gmail.com",
    location: "Remote · Pakistan",
    languages: "English, Urdu",
  };

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadFull(engine);
    }).then(() => setParticlesReady(true));
  }, []);

  return (
    <div className="App font-sans text-black min-h-screen">
      {/* Navbar copied from AboutPage for consistent header */}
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
                `ml-2 inline-flex items-center rounded-full border border-black px-4 py-1 text-xs font-semibold tracking-widest transition-colors hover:bg-black hover:text-white ${
                  isActive ? "bg-black text-white" : ""}
                `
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
            id="team-tsparticles"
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
            <header className="mb-8 text-center">
              <motion.h1
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="font-display text-3xl md:text-4xl font-bold mb-3 tracking-[0.35em] uppercase text-slate-900"
              >
                Our Team
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.8 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-slate-500 text-xs md:text-sm uppercase tracking-[0.25em]"
              >
                Led by a hands-on admin and engineer
              </motion.p>
            </header>

            <section className="grid gap-8 md:grid-cols-[2fr,1.4fr] items-start text-sm md:text-base leading-relaxed text-slate-700">
              {/* Admin summary and philosophy */}
              <div className="space-y-5">
                <p>
                  {admin.name} is the admin behind this virtual software house. As {admin.role}, he works
                  directly with clients to understand goals, shape realistic roadmaps, and turn ideas into
                  reliable products.
                </p>
                <p>
                  The focus is on clean architecture, maintainable code, and clear communication. Instead of
                  throwing features together, every project is treated like a long-term product.
                </p>
                <ul className="space-y-2 text-sm list-disc list-inside">
                  <li>Location: {admin.location}</li>
                  <li>Languages: {admin.languages}</li>
                  <li>Typical work: dashboards, internal tools, MVPs, and client portals.</li>
                </ul>
              </div>

              {/* Admin card + contact & socials */}
              <aside className="space-y-5">
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-full bg-slate-900 text-white flex items-center justify-center text-xl font-semibold">
                      FK
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-slate-900">{admin.name}</h2>
                      <p className="text-xs text-slate-600">{admin.role}</p>
                      <p className="text-[11px] text-slate-500 mt-1">{admin.location}</p>
                    </div>
                  </div>

                  <div className="border-t border-slate-200 pt-4 grid grid-cols-1 gap-3 text-sm">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500 mb-1">Email</p>
                      <a
                        href={`mailto:${admin.email}`}
                        className="text-blue-600 hover:underline break-all"
                      >
                        {admin.email}
                      </a>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500 mb-1">Socials</p>
                      <ul className="space-y-1 text-sm">
                        <li>
                          <a
                            href="https://instagram.com/"
                            target="_blank"
                            rel="noreferrer"
                            className="text-slate-800 hover:text-blue-600"
                          >
                            Instagram
                          </a>
                        </li>
                        <li>
                          <a
                            href="https://github.com/"
                            target="_blank"
                            rel="noreferrer"
                            className="text-slate-800 hover:text-blue-600"
                          >
                            GitHub
                          </a>
                        </li>
                        <li>
                          <a
                            href="https://linkedin.com/"
                            target="_blank"
                            rel="noreferrer"
                            className="text-slate-800 hover:text-blue-600"
                          >
                            LinkedIn
                          </a>
                        </li>
                        <li>
                          <a
                            href="https://facebook.com/"
                            target="_blank"
                            rel="noreferrer"
                            className="text-slate-800 hover:text-blue-600"
                          >
                            Facebook
                          </a>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 text-white rounded-2xl shadow-sm p-5 space-y-3 text-sm">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-slate-300">Project fit</p>
                  <p>
                    Best fit for teams that want direct contact with the person building their product and
                    honest, realistic timelines.
                  </p>
                  <p className="text-xs text-slate-300">
                    If you already have an idea or an existing product, you can start with a small scoped
                    engagement and grow from there.
                  </p>
                  <Link
                    to="/contact"
                    className="inline-flex items-center rounded-full bg-white text-slate-900 px-4 py-2 text-xs font-semibold tracking-widest hover:bg-slate-100 transition-colors"
                  >
                    Discuss a project
                  </Link>
                </div>
              </aside>
            </section>
          </div>
        </motion.div>
      </section>
    </div>
  );
}

export default TeamPage;
