"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  FolderKanban,
  ListTodo,
  Plus,
} from "lucide-react";
import { TaskDrawer } from "@/components/tasks/TaskDrawer";
import { TaskWorkspace } from "@/components/tasks/TaskWorkspace";
import { UserAvatar } from "@/components/ui/Badges";
import {
  getDueDateState,
  type ProjectSummary,
  type SafeUser,
  type TaskItem,
} from "@/lib/types";

interface DashboardClientProps {
  user: SafeUser;
  initialProjects: ProjectSummary[];
  initialTasks: TaskItem[];
  teamMembers: SafeUser[];
}

export function DashboardClient({
  user,
  initialProjects,
  initialTasks,
  teamMembers,
}: DashboardClientProps) {
  const [tasks, setTasks] = useState<TaskItem[]>(initialTasks);
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);

  const isManager = user.role === "MANAGER";

  // Live KPI metrics derived from real DB tasks (updates instantaneously on CRUD)
  const kpis = useMemo(() => {
    let inProgress = 0;
    let inReview = 0;
    let done = 0;
    let overdue = 0;

    for (const t of tasks) {
      if (t.status === "IN_PROGRESS") inProgress++;
      else if (t.status === "REVIEW") inReview++;
      else if (t.status === "DONE") done++;

      if (getDueDateState(t.dueDate, t.status) === "overdue") {
        overdue++;
      }
    }

    return {
      total: tasks.length,
      inProgress,
      inReview,
      done,
      overdue,
    };
  }, [tasks]);

  // Keep project cards' progress synced if tasks change in manager view
  const projects = useMemo(() => {
    if (!isManager) return initialProjects;
    return initialProjects.map((proj) => {
      const pTasks = tasks.filter((t) => t.projectId === proj.id);
      const doneCount = pTasks.filter((t) => t.status === "DONE").length;
      const total = pTasks.length;
      return {
        ...proj,
        totalTasks: total,
        doneTasks: doneCount,
        progress: total === 0 ? 0 : Math.round((doneCount / total) * 100),
      };
    });
  }, [initialProjects, tasks, isManager]);

  const kpiCards = [
    {
      label: "Total Tasks",
      value: kpis.total,
      sub: isManager ? "Across all client projects" : "Assigned to you",
      icon: ListTodo,
      iconBg: "bg-slate-100 text-[#0F172A]",
      border: "border-[#E2E8F0]",
    },
    {
      label: "In Progress",
      value: kpis.inProgress,
      sub: "Actively being worked on",
      icon: Clock,
      iconBg: "bg-blue-50 text-[#2563EB]",
      border: "border-[#E2E8F0]",
    },
    {
      label: "In Review",
      value: kpis.inReview,
      sub: "Awaiting client or QA sign-off",
      icon: Eye,
      iconBg: "bg-amber-50 text-amber-600",
      border: "border-[#E2E8F0]",
    },
    {
      label: "Completed",
      value: kpis.done,
      sub:
        kpis.total > 0
          ? `${Math.round((kpis.done / kpis.total) * 100)}% completion rate`
          : "No tasks completed yet",
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-600",
      border: "border-[#E2E8F0]",
    },
    {
      label: "Overdue",
      value: kpis.overdue,
      sub: kpis.overdue > 0 ? "Requires immediate attention" : "All deadlines on track",
      icon: AlertTriangle,
      iconBg:
        kpis.overdue > 0
          ? "bg-rose-50 text-rose-600"
          : "bg-slate-100 text-slate-500",
      border: kpis.overdue > 0 ? "border-rose-200" : "border-[#E2E8F0]",
      highlightDanger: kpis.overdue > 0,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
            {isManager ? "Agency-Wide Overview" : "Personal Workspace"}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            Welcome back, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isManager
              ? `Monitoring ${projects.length} active client projects and ${teamMembers.length} agency specialists.`
              : `You are assigned to ${projects.length} client ${projects.length === 1 ? "project" : "projects"} with ${kpis.total} assigned ${kpis.total === 1 ? "task" : "tasks"}.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2.5 text-sm font-medium text-[#1E293B] shadow-xs transition-colors hover:bg-slate-50"
          >
            <FolderKanban className="h-4 w-4 text-slate-500" />
            Projects
          </Link>
          <button
            type="button"
            disabled={projects.length === 0}
            title={
              projects.length === 0
                ? "You need to be assigned to a project before creating a task"
                : "Create a new task"
            }
            onClick={() => setQuickCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8] disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            New Task
          </button>
        </div>
      </div>

      {/* KPI Statistics Cards */}
      <section aria-label="Task statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className={`rounded-xl border ${card.border} bg-white p-5 shadow-xs transition-shadow hover:shadow-sm`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                    {card.label}
                  </p>
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.iconBg}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <p
                  className={`mt-3 text-3xl font-bold tracking-tight ${
                    card.highlightDanger ? "text-rose-600" : "text-[#0F172A]"
                  }`}
                >
                  {card.value}
                </p>
                <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Active Projects Snapshot */}
      <section aria-label="Client projects snapshot" className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#0F172A]">
              {isManager ? "Active Client Projects" : "Your Assigned Projects"}
            </h2>
            <p className="text-xs text-slate-500">
              Progress calculated from completed deliverables across each engagement.
            </p>
          </div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white p-8 text-center">
            <p className="text-sm font-medium text-[#0F172A]">
              No projects assigned yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              A manager will add you to client projects as engagements kick off.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {projects.slice(0, 4).map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition-all hover:border-[#2563EB]/40 hover:shadow-sm"
              >
                <div>
                  <p className="text-[11px] font-semibold tracking-wide text-[#2563EB] uppercase">
                    {project.clientName}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-[#0F172A] group-hover:text-[#2563EB]">
                    {project.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                    {project.description}
                  </p>
                </div>

                <div className="mt-5 space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-600">
                        Progress
                      </span>
                      <span className="font-semibold text-[#0F172A]">
                        {project.progress}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <div className="flex -space-x-2">
                      {project.members.slice(0, 4).map((member) => (
                        <UserAvatar key={member.id} user={member} size="xs" />
                      ))}
                      {project.members.length > 4 && (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600 ring-2 ring-white">
                          +{project.members.length - 4}
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-medium text-slate-500">
                      {project.doneTasks}/{project.totalTasks} done
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Quick Task Overview with Full Filters & Search */}
      <section aria-label="Task overview" className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#0F172A]">
              Task Overview
            </h2>
            <p className="text-xs text-slate-500">
              Filter by status, priority, project, or assignee, or switch between
              list and Kanban views.
            </p>
          </div>
          <Link
            href="/tasks"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
          >
            Open full board
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <TaskWorkspace
          user={user}
          tasks={tasks}
          projects={projects}
          teamMembers={teamMembers}
          defaultView="list"
          hideCreateButton
          onTasksChange={setTasks}
        />
      </section>

      {/* Quick Create Task Drawer */}
      <TaskDrawer
        open={quickCreateOpen}
        mode="create"
        task={null}
        user={user}
        projects={projects}
        teamMembers={teamMembers}
        onClose={() => setQuickCreateOpen(false)}
        onSaved={(saved) => setTasks((prev) => [saved, ...prev])}
      />
    </div>
  );
}
