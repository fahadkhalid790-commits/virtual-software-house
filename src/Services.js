import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadFull } from "tsparticles";
import { Link, NavLink } from "react-router-dom";

function ServicesPage() {
  const [particlesReady, setParticlesReady] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadFull(engine);
    }).then(() => setParticlesReady(true));
  }, []);

  const services = [
    {
      title: "Web Application Development",
      description:
        "Custom web apps built with modern frameworks, clean architecture, and responsive design.",
      bullets: [
        "Single-page applications and dashboards",
        "Admin panels, client portals, and internal tools",
        "Performance-optimized, SEO-friendly frontends",
      ],
    },
    {
      title: "Mobile App Development",
      description:
        "Cross-platform mobile apps for iOS and Android using modern toolchains.",
      bullets: [
        "Prototypes and MVPs",
        "Production-ready apps with API integration",
        "App Store and Play Store launch support",
      ],
    },
    {
      title: "Backend & API Development",
      description:
        "Secure and scalable backend services that connect your apps and data.",
      bullets: [
        "REST and GraphQL APIs",
        "Authentication, authorization, and role-based access",
        "Integrations with third-party SaaS tools",
      ],
    },
    {
      title: "UI/UX Design",
      description:
        "Interfaces that are simple, clear, and on-brand for your product and customers.",
      bullets: [
        "Wireframes and clickable prototypes",
        "Design systems and component libraries",
        "Design handoff ready for development",
      ],
    },
    {
      title: "QA & Automated Testing",
      description:
        "We make sure your product behaves correctly before and after launch.",
      bullets: [
        "Unit and integration tests",
        "End-to-end test flows for critical paths",
        "Regression testing for new releases",
      ],
    },
    {
      title: "DevOps & Cloud Infrastructure",
      description:
        "Reliable deployments and monitoring so your app stays healthy in production.",
      bullets: [
        "CI/CD pipelines",
        "Containerization and environment setup",
        "Monitoring, logging, and alerts",
      ],
    },
    {
      title: "Maintenance & Support",
      description:
        "Ongoing improvements, bug fixes, and performance tuning after launch.",
      bullets: [
        "Feature updates and refactors",
        "Security patches and dependency updates",
        "Performance reviews and cleanups",
      ],
    },
    {
      title: "Product Discovery & Consulting",
      description:
        "Help shaping the right scope before writing code so your budget is used wisely.",
      bullets: [
        "Workshops and requirements gathering",
        "Technical discovery and system design",
        "Roadmap and release planning",
      ],
    },
  ];

  const engagementSteps = [
    "1. Intro call – understand your idea, constraints, and deadlines.",
    "2. Scope & estimate – a clear, written breakdown of work.",
    "3. Design & build – short, focused iterations with demos.",
    "4. Launch & support – deployment, monitoring, and follow-up.",
  ];

  const techTags = [
    "React & React Native",
    "Node.js & Express",
    "REST & GraphQL APIs",
    "MySQL & PostgreSQL",
    "Tailwind CSS",
    "Docker",
  ];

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
                `ml-2 inline-flex items-center rounded-full border border-black px-4 py-1 text-xs font-semibold tracking-widest transition-colors hover:bg-black hover:text-white ${isActive ? "bg-black text-white" : ""}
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
            id="services-tsparticles"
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
                Our Services
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="text-slate-600 text-base md:text-lg max-w-2xl mx-auto font-medium"
              >
                Everything you need from a modern software house
              </motion.p>
            </header>

            <section className="space-y-10 text-sm md:text-base leading-relaxed text-slate-700">
              {/* Services grid */}
              <motion.div
                className="grid gap-6 md:grid-cols-2"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={{
                  hidden: {},
                  visible: {
                    transition: {
                      staggerChildren: 0.15
                    }
                  }
                }}
              >
                {services.map((service, index) => (
                  <motion.article
                    key={service.title}
                    variants={{
                      hidden: { opacity: 0, y: 30 },
                      visible: { opacity: 1, y: 0 }
                    }}
                    whileHover={{ y: -6, scale: 1.02 }}
                    transition={{ duration: 0.3 }}
                    className="border-2 border-slate-200 rounded-2xl p-6 shadow-md bg-white/95 backdrop-blur-sm hover:border-black hover:shadow-xl hover:shadow-black/10"
                  >
                    <h2 className="text-lg font-bold mb-3 text-slate-900">
                      {service.title}
                    </h2>
                    <p className="text-sm text-slate-600 mb-4 leading-relaxed">
                      {service.description}
                    </p>
                    <ul className="text-sm text-slate-600 space-y-2">
                      {service.bullets.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <svg className="h-5 w-5 text-black flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.article>
                ))}
              </motion.div>

              {/* Engagement steps + tech tags */}
              <div className="grid gap-6 md:grid-cols-[1.6fr,1.2fr] items-start">
                <section className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
                  <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-600 mb-3">
                    How we work with you
                  </h3>
                  <ol className="list-decimal list-inside space-y-2 text-xs md:text-sm text-slate-700">
                    {engagementSteps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </section>

                <section className="rounded-2xl bg-slate-900 text-white shadow-sm p-5 space-y-3 text-sm">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-slate-300">
                    Typical tech stack
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {techTags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center rounded-full border border-slate-600 px-3 py-1 text-[11px] font-medium text-slate-100 bg-slate-800/70"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-slate-300">
                    Stack choices depend on your needs, budget, and existing systems. During discovery we help
                    you pick the right tools, not just the newest ones.
                  </p>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link
                      to="/contact"
                      className="inline-flex items-center rounded-xl bg-white text-slate-900 px-6 py-3 text-sm font-bold tracking-widest hover:bg-slate-100 transition-all shadow-md"
                    >
                      Talk about a project
                      <svg className="ml-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </Link>
                  </motion.div>
                </section>
              </div>
            </section>
          </div>
        </motion.div>
      </section>
    </div>
  );
}

export default ServicesPage;
