import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDashboardOutlet } from "../../Dashboard";

// Helper to generate a simple ISO date string N weeks in the past.
function generateStartDate(index) {
  const now = new Date();
  const d = new Date(now);
  d.setDate(d.getDate() - index * 7);
  return d.toISOString().slice(0, 10);
}

// Build frontend-only, API-ready project models from the base projects array.
// This maps the real backend fields (project_id, project_name, etc.) into a
// shape that the UI can work with easily.
function buildDetailedProjects(projects) {
  const teamPresets = [
    ["Fahad (Project Lead)", "Senior Developer", "UI/UX Designer"],
    ["Account Manager", "Full‑stack Engineer", "QA Engineer"],
    ["Tech Lead", "Frontend Dev", "Backend Dev"],
  ];

  const milestoneTemplates = [
    {
      key: "kickoff",
      title: "Kickoff & Requirements",
      description: "Align on goals, scope, and delivery milestones.",
      progress: 100,
      status: "Completed",
      weekOffset: 6,
    },
    {
      key: "design",
      title: "Design & Architecture",
      description: "Wireframes, UX flows, and technical architecture.",
      progress: 60,
      status: "In Progress",
      weekOffset: 4,
    },
    {
      key: "build",
      title: "Implementation",
      description: "Feature development and iterative quality checks.",
      progress: 40,
      status: "In Progress",
      weekOffset: 2,
    },
    {
      key: "launch",
      title: "Launch & Handover",
      description: "Production rollout and documentation.",
      progress: 0,
      status: "Not Started",
      weekOffset: 0,
    },
  ];

  return projects.map((p, index) => {
    const team = teamPresets[index % teamPresets.length];

    const milestones = milestoneTemplates.map((tpl, i) => {
      const due = new Date();
      due.setDate(due.getDate() + tpl.weekOffset * 7);
      return {
        id: `${p.project_id || index}-${tpl.key}`,
        title: tpl.title,
        description: tpl.description,
        status: tpl.status,
        progress: tpl.progress,
        dueDate: due.toISOString().slice(0, 10),
      };
    });

    const backendProgress =
      typeof p.overall_progress === "number" && !Number.isNaN(p.overall_progress)
        ? Math.max(0, Math.min(100, p.overall_progress))
        : null;

    const overallProgress =
      backendProgress != null
        ? backendProgress
        : milestones.length
        ? Math.round(
            milestones.reduce((sum, m) => sum + (m.progress || 0), 0) /
              milestones.length
          )
        : 0;

    const startDate = p.uploaded_at
      ? new Date(p.uploaded_at).toISOString().slice(0, 10)
      : generateStartDate(index);

    const description =
      p.description ||
      p.short_description ||
      `This is your project "${p.project_name || "Untitled"}" inside your virtual software house client portal.`;

    const managerLabel =
      p.manager_name ||
      p.manager_email ||
      (p.manager_id ? `Manager ${p.manager_id}` : "Not yet assigned");

    return {
      id: p.project_id ?? index,
      name: p.project_name || "Untitled project",
      client: "You",
      status: p.status || "Pending",
      startDate,
      description,
      team,
      milestones,
      overallProgress,
      manager: managerLabel,
    };
  });
}

export default function MyProjectsPage() {
  const { projects } = useDashboardOutlet();
  const navigate = useNavigate();

  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");

  // Rebuild detailed models whenever base projects change.
  const detailedProjects = useMemo(
    () => buildDetailedProjects(projects || []),
    [projects]
  );

  // When projects change, make sure we always have a selected project.
  useEffect(() => {
    if (!detailedProjects.length) {
      setSelectedProjectId(null);
      return;
    }
    // Preserve selection if possible; otherwise default to first project.
    const stillExists = detailedProjects.find((p) => p.id === selectedProjectId);
    setSelectedProjectId(stillExists ? stillExists.id : detailedProjects[0].id);
  }, [detailedProjects, selectedProjectId]);

  const filteredProjects = useMemo(() => {
    if (statusFilter === "all") return detailedProjects;
    return detailedProjects.filter(
      (p) => (p.status || "").toLowerCase() === statusFilter.toLowerCase()
    );
  }, [detailedProjects, statusFilter]);

  const selectedProject = detailedProjects.find(
    (p) => p.id === selectedProjectId
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold text-slate-900">
            My Projects
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
            Review active projects in your virtual software house account. Select a
            project on the left to see details, your assigned manager, and overall progress.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <label className="text-slate-600" htmlFor="project-status-filter">
            Status
          </label>
          <select
            id="project-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Review">Review</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      <section className="grid gap-4 md:grid-cols-[1.5fr,2fr]">
        {/* Project list */}
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-600">
              Projects
            </p>
            <span className="text-[10px] uppercase tracking-[0.18em] text-slate-400">
              {detailedProjects.length} total
            </span>
          </div>

          {detailedProjects.length === 0 ? (
            <p className="text-xs text-slate-500">
              You don&apos;t have any projects yet. Use the dashboard overview to add
              your first project.
            </p>
          ) : (
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {filteredProjects.map((project) => {
                const isActive = project.id === selectedProjectId;
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => navigate(`/dashboard/projects/${project.id}`)}
                    className={`w-full text-left rounded-xl border px-3 py-2.5 text-xs transition-colors flex items-center justify-between gap-3
                      ${isActive
                        ? "border-black bg-black text-white shadow-sm"
                        : "border-slate-200 bg-white hover:bg-slate-50"}
                    `}
                  >
                    <div className="space-y-1">
                      <p
                        className={`font-semibold line-clamp-1 ${
                          isActive ? "text-white" : "text-slate-900"
                        }`}
                      >
                        {project.name}
                      </p>
                      <p
                        className={`text-[11px] line-clamp-1 ${
                          isActive ? "text-slate-100" : "text-slate-500"
                        }`}
                      >
                        Manager: {project.manager}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] ${
                          project.status === "Completed"
                            ? isActive
                              ? "border-emerald-200 bg-emerald-500 text-white"
                              : "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : project.status === "In Progress" ||
                              project.status === "Review"
                            ? isActive
                              ? "border-blue-200 bg-blue-500 text-white"
                              : "border-blue-200 bg-blue-50 text-blue-700"
                            : isActive
                            ? "border-amber-200 bg-amber-500 text-white"
                            : "border-amber-200 bg-amber-50 text-amber-700"
                        }`}
                      >
                        {project.status}
                      </span>
                      <span
                        className={`text-[10px] ${
                          isActive ? "text-slate-100" : "text-slate-400"
                        }`}
                      >
                        Started {project.startDate}
                      </span>
                    </div>
                  </button>
                );
              })}

              {filteredProjects.length === 0 && (
                <p className="text-[11px] text-slate-500 pt-2">
                  No projects match this status filter.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Project details */}
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 md:p-5 flex flex-col gap-4">
          {!selectedProject ? (
            <p className="text-xs text-slate-500">
              Select a project from the list to see its details, milestones, and
              progress.
            </p>
          ) : (
            <>
              <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 mb-1">
                    Project Details
                  </p>
                  <h2 className="text-sm md:text-base font-semibold text-slate-900">
                    {selectedProject.name}
                  </h2>
                  <p className="text-[11px] text-slate-500 mt-0.5">{selectedProject.client}</p>
                  <p className="text-[11px] text-slate-500">
                    Manager: {selectedProject.manager}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-slate-400">
                      Overall progress
                    </span>
                    <span className="text-xs font-semibold text-slate-900">
                      {selectedProject.overallProgress}%
                    </span>
                  </div>
                  <div className="w-40 h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-black transition-all"
                      style={{ width: `${selectedProject.overallProgress}%` }}
                    />
                  </div>
                </div>
              </header>

              <section className="space-y-3 text-xs text-slate-600">
                <p className="leading-relaxed">
                  {selectedProject.description}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="text-[10px] uppercase tracking-[0.18em] text-slate-400">
                    Assigned team
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedProject.team.map((member) => (
                      <span
                        key={member}
                        className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10px] text-slate-700"
                      >
                        {member}
                      </span>
                    ))}
                  </div>
                </div>
              </section>

              <section className="pt-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 mb-2">
                  Linked milestones
                </p>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {selectedProject.milestones.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-semibold text-slate-900 line-clamp-1">
                          {m.title}
                        </p>
                        <span className="text-[10px] text-slate-500">
                          Due {m.dueDate}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600 line-clamp-2">
                        {m.description}
                      </p>
                      <div className="flex items-center justify-between gap-3 pt-1">
                        <div className="flex-1 h-1.5 rounded-full bg-white overflow-hidden">
                          <div
                            className="h-full bg-black transition-all"
                            style={{ width: `${m.progress}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-slate-500 w-10 text-right">
                          {m.progress}%
                        </span>
                        <span className="text-[10px] font-medium text-slate-700 w-20 text-right">
                          {m.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
