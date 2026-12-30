"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Pencil,
  Trash2,
  Users,
} from "lucide-react";
import { ProjectModal } from "@/components/projects/ProjectModal";
import { TaskWorkspace } from "@/components/tasks/TaskWorkspace";
import { UserAvatar } from "@/components/ui/Badges";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/ToastProvider";
import {
  getDueDateState,
  type ProjectSummary,
  type SafeUser,
  type TaskItem,
} from "@/lib/types";

interface ProjectDetailClientProps {
  user: SafeUser;
  initialProject: ProjectSummary;
  initialTasks: TaskItem[];
  teamMembers: SafeUser[];
}

export function ProjectDetailClient({
  user,
  initialProject,
  initialTasks,
  teamMembers,
}: ProjectDetailClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const isManager = user.role === "MANAGER";

  const [project, setProject] = useState<ProjectSummary>(initialProject);
  const [tasks, setTasks] = useState<TaskItem[]>(initialTasks);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Recalculate progress & status counts in real time as tasks change
  const stats = useMemo(() => {
    let todo = 0;
    let inProgress = 0;
    let review = 0;
    let done = 0;
    let overdue = 0;

    for (const t of tasks) {
      if (t.status === "TODO") todo++;
      else if (t.status === "IN_PROGRESS") inProgress++;
      else if (t.status === "REVIEW") review++;
      else done++;

      if (getDueDateState(t.dueDate, t.status) === "overdue") overdue++;
    }

    const total = tasks.length;
    const progress = total === 0 ? 0 : Math.round((done / total) * 100);
    return { total, todo, inProgress, review, done, overdue, progress };
  }, [tasks]);

  async function confirmDeleteProject() {
    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to delete project");
      }
      toast({
        type: "success",
        title: "Project deleted",
        description: project.name,
      });
      router.push("/projects");
      router.refresh();
    } catch (err) {
      toast({
        type: "error",
        title: "Delete failed",
        description:
          err instanceof Error ? err.message : "Unable to delete project.",
      });
      setDeleteLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div>
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-[#2563EB]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Projects
        </Link>
      </div>

      {/* Project Hero Card */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#2563EB]">
                <Building2 className="h-3.5 w-3.5" />
                {project.clientName}
              </span>
              <span className="text-slate-300">•</span>
              <span className="font-medium text-slate-500">
                {project.clientIndustry}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              {project.name}
            </h1>
            <p className="text-sm leading-relaxed text-slate-600">
              {project.description}
            </p>
          </div>

          {isManager && (
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#1E293B] hover:bg-slate-50"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Project
              </button>
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          )}
        </div>

        {/* Overall Progress Bar + Breakdown */}
        <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#E2E8F0] pt-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                  Overall Progress
                </p>
                <p className="mt-0.5 text-sm text-slate-600">
                  <strong className="font-semibold text-[#0F172A]">
                    {stats.done}
                  </strong>{" "}
                  of{" "}
                  <strong className="font-semibold text-[#0F172A]">
                    {stats.total}
                  </strong>{" "}
                  deliverables completed
                </p>
              </div>
              <span className="text-2xl font-bold tracking-tight text-[#0F172A]">
                {stats.progress}%
              </span>
            </div>

            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                style={{ width: `${stats.progress}%` }}
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
                <p className="text-[11px] font-medium text-slate-500">To Do</p>
                <p className="mt-0.5 text-base font-bold text-[#0F172A]">
                  {stats.todo}
                </p>
              </div>
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
                <p className="text-[11px] font-medium text-slate-500">
                  In Progress
                </p>
                <p className="mt-0.5 text-base font-bold text-[#2563EB]">
                  {stats.inProgress}
                </p>
              </div>
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
                <p className="text-[11px] font-medium text-slate-500">Review</p>
                <p className="mt-0.5 text-base font-bold text-amber-600">
                  {stats.review}
                </p>
              </div>
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
                <p className="text-[11px] font-medium text-slate-500">Done</p>
                <p className="mt-0.5 text-base font-bold text-emerald-600">
                  {stats.done}
                </p>
              </div>
              <div
                className={`rounded-lg border px-3 py-2 ${
                  stats.overdue > 0
                    ? "border-rose-200 bg-rose-50/70"
                    : "border-[#E2E8F0] bg-[#F8FAFC]"
                }`}
              >
                <p className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
                  {stats.overdue > 0 && (
                    <AlertTriangle className="h-3 w-3 text-rose-600" />
                  )}
                  Overdue
                </p>
                <p
                  className={`mt-0.5 text-base font-bold ${
                    stats.overdue > 0 ? "text-rose-600" : "text-[#0F172A]"
                  }`}
                >
                  {stats.overdue}
                </p>
              </div>
            </div>
          </div>

          {/* Assigned Team Members */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#1E293B] uppercase">
                <Users className="h-3.5 w-3.5 text-[#2563EB]" />
                <span>Team Members ({project.members.length})</span>
              </div>
              {isManager && (
                <button
                  type="button"
                  onClick={() => setEditOpen(true)}
                  className="text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  Manage
                </button>
              )}
            </div>

            <div className="mt-3 max-h-44 space-y-2 overflow-y-auto pr-1">
              {project.members.length === 0 ? (
                <p className="text-xs text-slate-500">No members assigned yet.</p>
              ) : (
                project.members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-2.5 rounded-lg bg-white px-2.5 py-2 border border-[#E2E8F0]/70"
                  >
                    <UserAvatar user={member} size="xs" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#0F172A]">
                        {member.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {member.jobTitle}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Project-Scoped Tasks Board / List */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold text-[#0F172A]">
            Project Tasks
          </h2>
          <p className="text-xs text-slate-500">
            {isManager
              ? "Manage all deliverables for this client engagement."
              : "View all project deliverables and update the status or details of your assigned tasks."}
          </p>
        </div>

        <TaskWorkspace
          user={user}
          tasks={tasks}
          projects={[project]}
          teamMembers={teamMembers}
          fixedProjectId={project.id}
          defaultView="board"
          onTasksChange={setTasks}
        />
      </section>

      {/* Manager Modals */}
      {isManager && (
        <>
          <ProjectModal
            open={editOpen}
            mode="edit"
            project={project}
            teamMembers={teamMembers}
            currentUserId={user.id}
            onClose={() => setEditOpen(false)}
            onSaved={(updated) => setProject(updated)}
          />
          <ConfirmDialog
            open={deleteOpen}
            title="Delete this client project?"
            description={`This will permanently delete "${project.name}" and all ${stats.total} tasks associated with it. This action cannot be undone.`}
            confirmLabel="Delete Project"
            loading={deleteLoading}
            onConfirm={confirmDeleteProject}
            onCancel={() => setDeleteOpen(false)}
          />
        </>
      )}
    </div>
  );
}
