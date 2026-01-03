import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

function computeOverallProgress(project, milestones) {
  if (typeof project?.overall_progress === "number" && !Number.isNaN(project.overall_progress)) {
    return Math.max(0, Math.min(100, project.overall_progress));
  }
  if (!milestones || milestones.length === 0) return 0;
  const sum = milestones.reduce((acc, m) => acc + (m.progress || 0), 0);
  return Math.round(sum / milestones.length);
}

export default function ProjectDashboardPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [milestones, setMilestones] = useState([]);
  const [assignedDevelopers, setAssignedDevelopers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const idNum = parseInt(projectId, 10);
    if (!idNum || Number.isNaN(idNum)) {
      setError("Invalid project id.");
      setLoading(false);
      return;
    }

    const token = window.localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    async function load() {
      try {
        const headers = { Authorization: `Bearer ${token}` };

        // Load all projects for this client and pick the one by id
        const projectsRes = await fetch("http://localhost:5000/api/projects", { headers });
        if (!projectsRes.ok) {
          const text = await projectsRes.text();
          throw new Error(text || "Failed to load projects");
        }
        const allProjects = await projectsRes.json();
        const found = (allProjects || []).find((p) => p.project_id === idNum);
        if (!found) {
          setError("Project not found.");
          setLoading(false);
          return;
        }
        setProject(found);

        // Load milestones for this project (if any)
        const msRes = await fetch(`http://localhost:5000/api/milestones/${idNum}`, { headers });
        if (msRes.ok) {
          const ms = await msRes.json();
          setMilestones(ms || []);
        } else if (msRes.status !== 404) {
          // 404 just means no milestones yet; other errors are logged.
          const text = await msRes.text();
          console.error("Error loading milestones:", text);
        }

        // Load assigned developers summary (read-only)
        const devRes = await fetch(`http://localhost:5000/api/projects/${idNum}/developers`, {
          headers,
        });
        if (devRes.ok) {
          const devs = await devRes.json();
          setAssignedDevelopers(devs || []);
        } else if (devRes.status !== 403 && devRes.status !== 404) {
          const text = await devRes.text();
          console.error("Error loading project developers summary:", text);
        }

        setLoading(false);
      } catch (e) {
        console.error("Error loading project dashboard:", e);
        setError(e.message || "Error loading project");
        setLoading(false);
      }
    }

    load();
  }, [projectId, navigate]);

  const overallProgress = useMemo(
    () => computeOverallProgress(project, milestones),
    [project, milestones]
  );

  const milestoneStats = useMemo(() => {
    const stats = { total: milestones.length, notStarted: 0, inProgress: 0, completed: 0 };
    milestones.forEach((m) => {
      if (m.status === "Completed") stats.completed += 1;
      else if (m.status === "In Progress") stats.inProgress += 1;
      else stats.notStarted += 1;
    });
    return stats;
  }, [milestones]);

  if (loading) {
    return <p className="text-xs text-slate-500">Loading project dashboard...</p>;
  }

  if (error) {
    return (
      <div className="rounded-2xl bg-white border border-red-200 shadow-sm p-4">
        <p className="text-sm font-semibold text-red-700">Project dashboard could not be loaded.</p>
        <p className="text-xs text-red-600 mt-1">{error}</p>
        <button
          type="button"
          onClick={() => navigate("/dashboard/projects")}
          className="mt-3 inline-flex items-center rounded-full border border-slate-300 px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
        >
          Back to My Projects
        </button>
      </div>
    );
  }

  const status = project?.status || "Pending";
  const budget = project?.payment_amount != null ? `$${project.payment_amount}` : "-";
  const dueDate = project?.due_date || "-";
  const type = project?.project_type || "Not specified";
  const developers = project?.developers_required || "-";
  const managerName = project?.manager_name || project?.manager_email || (project?.manager_id ? `Manager ${project.manager_id}` : null);

  const isPending = status === "Pending";
  const hasReview = status === "Review";

  return (
    <div className="space-y-4">
      {/* Header + back link */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={() => navigate("/dashboard/projects")}
            className="inline-flex items-center text-[11px] text-slate-500 hover:text-slate-800 mb-1"
          >
            <span className="mr-1">←</span> Back to My Projects
          </button>
          <h1 className="text-xl md:text-2xl font-semibold text-slate-900">
            {project.project_name}
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
            Detailed view for this project. Track milestones, progress, and important details
            in one place.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-[11px] text-slate-600">
          <div className="px-3 py-2 rounded-xl border border-slate-200 bg-white">
            <p className="font-semibold">Status</p>
            <p className="mt-0.5 uppercase tracking-[0.18em] text-[10px] text-slate-500">
              {status}
            </p>
          </div>
          <div className="px-3 py-2 rounded-xl border border-slate-200 bg-white">
            <p className="font-semibold">Overall progress</p>
            <p className="mt-0.5 text-slate-900">{overallProgress}%</p>
          </div>
        </div>
      </section>

      {/* Progress + key metrics */}
      <section className="grid gap-3 md:grid-cols-[2fr,1.3fr]">
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between mb-1">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Project progress
              </p>
              {isPending && (
                <p className="text-[11px] text-amber-700 mt-1">
                  This project is pending admin approval. You can still update details from the
                  main dashboard if needed.
                </p>
              )}
              {hasReview && (
                <p className="text-[11px] text-blue-700 mt-1">
                  This project has been marked as "Review" by the admin. Check your messages for
                  notes and requested changes.
                </p>
              )}
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-500">Due date</p>
              <p className="text-xs font-semibold text-slate-900">{dueDate}</p>
            </div>
          </div>
          <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-black transition-all"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500">
            Progress is based on the milestone completion for this project, combined with any
            status updates from the admin team.
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 flex flex-col gap-3 text-xs text-slate-700">
          <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500 mb-1">
            Project summary
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400 mb-1">Type</p>
              <p className="font-semibold text-slate-900">{type}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400 mb-1">Budget</p>
              <p className="font-semibold text-slate-900">{budget}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400 mb-1">
                Developers required
              </p>
              <p className="font-semibold text-slate-900">{developers}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400 mb-1">Milestones</p>
              <p className="font-semibold text-slate-900">{milestoneStats.total}</p>
            </div>
            <div className="col-span-2 mt-2 border-t border-slate-200 pt-2">
              {managerName && (
                <p className="text-[11px] text-slate-700 mb-1">
                  <span className="font-semibold">Assigned manager:</span> {managerName}
                </p>
              )}
              <p className="text-[11px] text-slate-700">
                <span className="font-semibold">Assigned developers:</span>{" "}
                {assignedDevelopers.length === 0
                  ? "Not yet assigned"
                  : assignedDevelopers
                      .map((d) => d.name || d.email)
                      .join(", ")}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2">
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400 mb-1">
                Not started
              </p>
              <p className="text-sm font-semibold text-slate-900">{milestoneStats.notStarted}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2">
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400 mb-1">
                In progress
              </p>
              <p className="text-sm font-semibold text-slate-900">{milestoneStats.inProgress}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2">
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400 mb-1">
                Completed
              </p>
              <p className="text-sm font-semibold text-slate-900">{milestoneStats.completed}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Milestones */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 mt-2">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            Milestones
          </h2>
          <span className="text-[11px] text-slate-400">
            {milestones.length} total
          </span>
        </div>

        {milestones.length === 0 && (
          <p className="text-[11px] text-slate-500">
            No milestones have been added to this project yet. You will see phase-by-phase progress here
            once the team starts tracking delivery.
          </p>
        )}

        {milestones.length > 0 && (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {milestones.map((m) => (
              <div
                key={m.milestone_id}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 flex flex-col gap-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold text-slate-900 line-clamp-1">
                    {m.title}
                  </p>
                  <span className="text-[10px] text-slate-500">
                    {m.due_date || "No due date"}
                  </span>
                </div>
                {m.description && (
                  <p className="text-[11px] text-slate-600 line-clamp-2">
                    {m.description}
                  </p>
                )}
                <div className="flex items-center justify-between gap-3 pt-1">
                  <div className="flex-1 h-1.5 rounded-full bg-white overflow-hidden">
                    <div
                      className="h-full bg-black transition-all"
                      style={{ width: `${m.progress || 0}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 w-10 text-right">
                    {m.progress || 0}%
                  </span>
                  <span className="text-[10px] font-medium text-slate-700 w-20 text-right">
                    {m.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
