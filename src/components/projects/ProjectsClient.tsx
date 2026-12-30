"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  FolderKanban,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { ProjectModal } from "@/components/projects/ProjectModal";
import { UserAvatar } from "@/components/ui/Badges";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/ToastProvider";
import type { ProjectSummary, SafeUser } from "@/lib/types";

interface ProjectsClientProps {
  user: SafeUser;
  initialProjects: ProjectSummary[];
  teamMembers: SafeUser[];
}

export function ProjectsClient({
  user,
  initialProjects,
  teamMembers,
}: ProjectsClientProps) {
  const { toast } = useToast();
  const isManager = user.role === "MANAGER";

  const [projects, setProjects] = useState<ProjectSummary[]>(initialProjects);
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingProject, setEditingProject] = useState<ProjectSummary | null>(
    null
  );

  const [deletingProject, setDeletingProject] = useState<ProjectSummary | null>(
    null
  );
  const [deleteLoading, setDeleteLoading] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter((p) =>
      `${p.name} ${p.clientName} ${p.clientIndustry} ${p.description}`
        .toLowerCase()
        .includes(q)
    );
  }, [projects, search]);

  function openCreate() {
    setModalMode("create");
    setEditingProject(null);
    setModalOpen(true);
  }

  function openEdit(project: ProjectSummary) {
    setModalMode("edit");
    setEditingProject(project);
    setModalOpen(true);
  }

  function handleSaved(saved: ProjectSummary, mode: "create" | "edit") {
    setProjects((prev) =>
      mode === "create"
        ? [saved, ...prev]
        : prev.map((p) => (p.id === saved.id ? saved : p))
    );
  }

  async function confirmDelete() {
    if (!deletingProject) return;
    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/projects/${deletingProject.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to delete project");
      }
      const removedId = deletingProject.id;
      const removedName = deletingProject.name;
      setProjects((prev) => prev.filter((p) => p.id !== removedId));
      setDeletingProject(null);
      toast({
        type: "success",
        title: "Project deleted",
        description: removedName,
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Delete failed",
        description:
          err instanceof Error ? err.message : "Unable to delete project.",
      });
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
            Client Engagements
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            {isManager ? "Client Projects" : "Assigned Projects"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isManager
              ? "Manage active client campaigns, assign specialists, and track milestone completion."
              : "Client projects you are assigned to. Open any project to view details and update your deliverables."}
          </p>
        </div>

        {isManager && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8]"
          >
            <Plus className="h-4 w-4" />
            New Project
          </button>
        )}
      </div>

      {/* Search bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects or clients..."
            aria-label="Search projects or clients"
            className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2.5 pr-3.5 pl-10 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
          />
        </div>
        <p className="text-xs font-medium text-slate-500">
          Showing {filtered.length} of {projects.length}{" "}
          {projects.length === 1 ? "project" : "projects"}
        </p>
      </div>

      {/* Project Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <FolderKanban className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-[#0F172A]">
            {search ? "No matching projects found" : "No projects available"}
          </h3>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-500">
            {search
              ? "Try a different project or client name."
              : isManager
                ? "Create your first client project to start organizing agency work."
                : "You haven't been assigned to a client project yet. Contact an agency manager to get added."}
          </p>
          {isManager && !search && (
            <button
              type="button"
              onClick={openCreate}
              className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
            >
              <Plus className="h-4 w-4" />
              New Project
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((project) => (
            <article
              key={project.id}
              className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs transition-all hover:border-slate-300 hover:shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                        <Building2 className="h-3.5 w-3.5" />
                        {project.clientName}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-xs text-slate-500">
                        {project.clientIndustry}
                      </span>
                    </div>
                    <Link
                      href={`/projects/${project.id}`}
                      className="mt-1.5 block text-lg font-bold tracking-tight text-[#0F172A] transition-colors hover:text-[#2563EB]"
                    >
                      {project.name}
                    </Link>
                  </div>

                  {isManager && (
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(project)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#2563EB]"
                        aria-label={`Edit ${project.name}`}
                        title="Edit project"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingProject(project)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Delete ${project.name}`}
                        title="Delete project"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                  {project.description}
                </p>
              </div>

              <div className="mt-6 space-y-4">
                {/* Progress Bar */}
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600">
                      Overall Progress ({project.doneTasks} of {project.totalTasks}{" "}
                      tasks done)
                    </span>
                    <span className="font-bold text-[#0F172A]">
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

                {/* Task Mini Stats */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span>{project.todoTasks} To Do</span>
                  <span>{project.inProgressTasks} In Progress</span>
                  <span>{project.reviewTasks} Review</span>
                  {project.overdueTasks > 0 && (
                    <span className="inline-flex items-center gap-1 font-medium text-rose-600">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {project.overdueTasks} Overdue
                    </span>
                  )}
                </div>

                {/* Footer: Members + Open Link */}
                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {project.members.slice(0, 5).map((member) => (
                        <UserAvatar key={member.id} user={member} size="xs" />
                      ))}
                      {project.members.length > 5 && (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-[10px] font-semibold text-slate-600 ring-2 ring-white">
                          +{project.members.length - 5}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-500">
                      {project.members.length}{" "}
                      {project.members.length === 1 ? "member" : "members"}
                    </span>
                  </div>

                  <Link
                    href={`/projects/${project.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    Open Project
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Manager Create / Edit Project Modal */}
      {isManager && (
        <ProjectModal
          open={modalOpen}
          mode={modalMode}
          project={editingProject}
          teamMembers={teamMembers}
          currentUserId={user.id}
          onClose={() => setModalOpen(false)}
          onSaved={handleSaved}
        />
      )}

      {/* Manager Delete Project Confirmation */}
      <ConfirmDialog
        open={Boolean(deletingProject)}
        title="Delete client project?"
        description={
          deletingProject
            ? `Are you sure you want to permanently delete "${deletingProject.name}" (${deletingProject.clientName}) and all ${deletingProject.totalTasks} tasks inside it? This cannot be undone.`
            : ""
        }
        confirmLabel="Delete Project"
        loading={deleteLoading}
        onConfirm={confirmDelete}
        onCancel={() => setDeletingProject(null)}
      />
    </div>
  );
}
