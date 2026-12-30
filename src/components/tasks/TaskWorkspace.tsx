"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckSquare,
  Columns3,
  FolderKanban,
  GripVertical,
  List,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import {
  DueDateIndicator,
  PriorityBadge,
  StatusBadge,
  UserAvatar,
} from "@/components/ui/Badges";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/components/ui/ToastProvider";
import { TaskDrawer } from "@/components/tasks/TaskDrawer";
import {
  PRIORITY_CONFIG,
  STATUS_CONFIG,
  TASK_PRIORITIES,
  TASK_STATUSES,
  type ProjectSummary,
  type SafeUser,
  type TaskItem,
  type TaskPriorityValue,
  type TaskStatusValue,
} from "@/lib/types";

interface TaskWorkspaceProps {
  user: SafeUser;
  tasks: TaskItem[];
  projects: ProjectSummary[];
  teamMembers: SafeUser[];
  fixedProjectId?: string;
  defaultView?: "board" | "list";
  hideCreateButton?: boolean;
  onTasksChange: (updater: (prev: TaskItem[]) => TaskItem[]) => void;
}

export function TaskWorkspace({
  user,
  tasks,
  projects,
  teamMembers,
  fixedProjectId,
  defaultView = "board",
  hideCreateButton = false,
  onTasksChange,
}: TaskWorkspaceProps) {
  const { toast } = useToast();
  const isManager = user.role === "MANAGER";

  const [viewMode, setViewMode] = useState<"board" | "list">(defaultView);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [priorityFilter, setPriorityFilter] = useState<string>("ALL");
  const [projectFilter, setProjectFilter] = useState<string>(
    fixedProjectId || "ALL"
  );
  const [assigneeFilter, setAssigneeFilter] = useState<string>("ALL");

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<"create" | "edit">("create");
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [drawerDefaultStatus, setDrawerDefaultStatus] =
    useState<TaskStatusValue>("TODO");

  const [deletingTask, setDeletingTask] = useState<TaskItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<TaskStatusValue | null>(
    null
  );
  const [updatingIds, setUpdatingIds] = useState<Record<string, boolean>>({});

  const canCreate = projects.length > 0;

  function canEdit(task: TaskItem): boolean {
    return isManager || task.assigneeId === user.id;
  }

  function canDelete(task: TaskItem): boolean {
    return (
      isManager ||
      (task.assigneeId === user.id && task.createdById === user.id)
    );
  }

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((task) => {
      if (statusFilter !== "ALL" && task.status !== statusFilter) return false;
      if (priorityFilter !== "ALL" && task.priority !== priorityFilter)
        return false;
      if (
        !fixedProjectId &&
        projectFilter !== "ALL" &&
        task.projectId !== projectFilter
      ) {
        return false;
      }
      if (assigneeFilter !== "ALL" && task.assigneeId !== assigneeFilter) {
        return false;
      }
      if (q) {
        const hay = `${task.title} ${task.description} ${task.project.name} ${task.project.clientName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    tasks,
    search,
    statusFilter,
    priorityFilter,
    projectFilter,
    assigneeFilter,
    fixedProjectId,
  ]);

  const hasActiveFilters =
    search.trim().length > 0 ||
    statusFilter !== "ALL" ||
    priorityFilter !== "ALL" ||
    (!fixedProjectId && projectFilter !== "ALL") ||
    assigneeFilter !== "ALL";

  function clearFilters() {
    setSearch("");
    setStatusFilter("ALL");
    setPriorityFilter("ALL");
    if (!fixedProjectId) setProjectFilter("ALL");
    setAssigneeFilter("ALL");
  }

  function openCreateDrawer(defaultStatus: TaskStatusValue = "TODO") {
    setDrawerMode("create");
    setEditingTask(null);
    setDrawerDefaultStatus(defaultStatus);
    setDrawerOpen(true);
  }

  function openEditDrawer(task: TaskItem) {
    setDrawerMode("edit");
    setEditingTask(task);
    setDrawerOpen(true);
  }

  function handleSaved(saved: TaskItem, mode: "create" | "edit") {
    onTasksChange((prev) => {
      if (mode === "create") return [saved, ...prev];
      return prev.map((t) => (t.id === saved.id ? saved : t));
    });
  }

  async function handleStatusChange(task: TaskItem, newStatus: TaskStatusValue) {
    if (task.status === newStatus || !canEdit(task)) return;

    const previousStatus = task.status;
    setUpdatingIds((prev) => ({ ...prev, [task.id]: true }));

    // Optimistic update
    onTasksChange((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, status: newStatus } : t))
    );

    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to update task status");
      }
      onTasksChange((prev) =>
        prev.map((t) => (t.id === task.id ? data.task : t))
      );
      toast({
        type: "success",
        title: `Moved to ${STATUS_CONFIG[newStatus].label}`,
        description: task.title,
      });
    } catch (err) {
      // Rollback
      onTasksChange((prev) =>
        prev.map((t) =>
          t.id === task.id ? { ...t, status: previousStatus } : t
        )
      );
      toast({
        type: "error",
        title: "Status update failed",
        description:
          err instanceof Error ? err.message : "Please try again.",
      });
    } finally {
      setUpdatingIds((prev) => {
        const next = { ...prev };
        delete next[task.id];
        return next;
      });
    }
  }

  async function confirmDeleteTask() {
    if (!deletingTask) return;
    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/tasks/${deletingTask.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Unable to delete task");
      }
      const removedId = deletingTask.id;
      const removedTitle = deletingTask.title;
      onTasksChange((prev) => prev.filter((t) => t.id !== removedId));
      setDeletingTask(null);
      toast({
        type: "success",
        title: "Task deleted",
        description: removedTitle,
      });
    } catch (err) {
      toast({
        type: "error",
        title: "Delete failed",
        description:
          err instanceof Error ? err.message : "You cannot delete this task.",
      });
    } finally {
      setDeleteLoading(false);
    }
  }

  const showAssigneeFilter = isManager || Boolean(fixedProjectId);

  return (
    <div className="space-y-4">
      {/* Toolbar & Filters */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative flex-1 lg:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks by title..."
              aria-label="Search tasks by title"
              className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] py-2 pr-3 pl-9 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
            />
          </div>

          {/* Filters + View Switcher + Create */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none"
            >
              <option value="ALL">All Statuses</option>
              {TASK_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {STATUS_CONFIG[st].label}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              aria-label="Filter by priority"
              className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none"
            >
              <option value="ALL">All Priorities</option>
              {TASK_PRIORITIES.map((pr) => (
                <option key={pr} value={pr}>
                  {PRIORITY_CONFIG[pr as TaskPriorityValue].label}
                </option>
              ))}
            </select>

            {!fixedProjectId && (
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                aria-label="Filter by project"
                className="max-w-[180px] rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none"
              >
                <option value="ALL">All Projects</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            )}

            {showAssigneeFilter && (
              <select
                value={assigneeFilter}
                onChange={(e) => setAssigneeFilter(e.target.value)}
                aria-label="Filter by assignee"
                className="max-w-[170px] rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-[#2563EB] focus:outline-none"
              >
                <option value="ALL">All Assignees</option>
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}

            {/* Board / List Switcher */}
            <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("board")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  viewMode === "board"
                    ? "bg-white text-[#0F172A] shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Columns3 className="h-3.5 w-3.5" />
                Board
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  viewMode === "list"
                    ? "bg-white text-[#0F172A] shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                List
              </button>
            </div>

            {!hideCreateButton && (
              <button
                type="button"
                disabled={!canCreate}
                title={
                  canCreate
                    ? "Create a new task"
                    : "You need to be assigned to a project before creating tasks"
                }
                onClick={() => openCreateDrawer("TODO")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8] disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                New Task
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredTasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <CheckSquare className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-[#0F172A]">
            {hasActiveFilters ? "No tasks match your filters" : "No tasks yet"}
          </h3>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-500">
            {hasActiveFilters
              ? "Try adjusting your search query or resetting the active filters."
              : canCreate
                ? "Create your first task to start tracking agency deliverables."
                : "Once a manager assigns you to a client project, your tasks will appear here."}
          </p>
          <div className="mt-5 flex items-center justify-center gap-2.5">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Clear Filters
              </button>
            )}
            {canCreate && (
              <button
                type="button"
                onClick={() => openCreateDrawer("TODO")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
              >
                <Plus className="h-4 w-4" />
                New Task
              </button>
            )}
          </div>
        </div>
      ) : viewMode === "board" ? (
        /* KANBAN BOARD VIEW (4 strict statuses) */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {TASK_STATUSES.map((colStatus) => {
            const colTasks = filteredTasks.filter((t) => t.status === colStatus);
            const cfg = STATUS_CONFIG[colStatus];
            const isDropTarget = dragOverStatus === colStatus;

            return (
              <div
                key={colStatus}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverStatus !== colStatus) setDragOverStatus(colStatus);
                }}
                onDragLeave={() => {
                  if (dragOverStatus === colStatus) setDragOverStatus(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverStatus(null);
                  const droppedId =
                    e.dataTransfer.getData("text/plain") || draggingTaskId;
                  setDraggingTaskId(null);
                  if (!droppedId) return;
                  const task = tasks.find((t) => t.id === droppedId);
                  if (task && canEdit(task)) {
                    void handleStatusChange(task, colStatus);
                  }
                }}
                className={`flex min-h-[260px] flex-col rounded-xl border border-t-2 border-[#E2E8F0] ${cfg.columnAccent} transition-colors ${
                  isDropTarget ? "bg-blue-50/60 ring-2 ring-[#2563EB]/30" : "bg-slate-50/80"
                }`}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-white/80 px-3.5 py-3 rounded-t-xl">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${cfg.dotClass}`} />
                    <h3 className="text-sm font-semibold text-[#0F172A]">
                      {cfg.label}
                    </h3>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                      {colTasks.length}
                    </span>
                  </div>
                  {canCreate && (
                    <button
                      type="button"
                      onClick={() => openCreateDrawer(colStatus)}
                      className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-[#2563EB]"
                      title={`Add task in ${cfg.label}`}
                      aria-label={`Add task in ${cfg.label}`}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {/* Column Cards */}
                <div className="flex-1 space-y-3 p-3">
                  {colTasks.length === 0 ? (
                    <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-slate-200 px-3 text-center text-xs text-slate-400">
                      No tasks in {cfg.label}
                    </div>
                  ) : (
                    colTasks.map((task) => {
                      const editable = canEdit(task);
                      const deletable = canDelete(task);
                      const busy = Boolean(updatingIds[task.id]);

                      return (
                        <article
                          key={task.id}
                          draggable={editable}
                          onDragStart={(e) => {
                            if (!editable) return;
                            setDraggingTaskId(task.id);
                            e.dataTransfer.setData("text/plain", task.id);
                            e.dataTransfer.effectAllowed = "move";
                          }}
                          onDragEnd={() => {
                            setDraggingTaskId(null);
                            setDragOverStatus(null);
                          }}
                          className={`group rounded-xl border border-[#E2E8F0] bg-white p-3.5 shadow-xs transition-all hover:border-slate-300 hover:shadow-sm ${
                            draggingTaskId === task.id ? "opacity-50" : ""
                          } ${busy ? "opacity-75" : ""}`}
                        >
                          {/* Top row: Priority + Actions */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              {editable && (
                                <GripVertical className="h-3.5 w-3.5 shrink-0 cursor-grab text-slate-300 group-hover:text-slate-400" />
                              )}
                              <PriorityBadge priority={task.priority} />
                            </div>
                            <div className="flex items-center gap-1">
                              {editable ? (
                                <button
                                  type="button"
                                  onClick={() => openEditDrawer(task)}
                                  className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-[#2563EB]"
                                  aria-label={`Edit ${task.title}`}
                                  title="Edit task"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                              ) : (
                                <span
                                  className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium text-slate-400"
                                  title="Assigned to another team member"
                                >
                                  <Lock className="h-3 w-3" />
                                </span>
                              )}
                              {deletable && (
                                <button
                                  type="button"
                                  onClick={() => setDeletingTask(task)}
                                  className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                  aria-label={`Delete ${task.title}`}
                                  title="Delete task"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Title & Description */}
                          <h4 className="mt-2.5 text-sm font-semibold leading-snug text-[#0F172A]">
                            {task.title}
                          </h4>
                          {task.description && (
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                              {task.description}
                            </p>
                          )}

                          {/* Project link */}
                          {!fixedProjectId && (
                            <Link
                              href={`/projects/${task.project.id}`}
                              className="mt-2.5 inline-flex max-w-full items-center gap-1.5 rounded-md bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:bg-blue-50 hover:text-[#2563EB]"
                            >
                              <FolderKanban className="h-3 w-3 shrink-0" />
                              <span className="truncate">{task.project.name}</span>
                            </Link>
                          )}

                          {/* Footer: Assignee & Due date */}
                          <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                            <div className="flex min-w-0 items-center gap-1.5">
                              <UserAvatar user={task.assignee} size="xs" />
                              <span className="truncate text-xs font-medium text-slate-600">
                                {task.assignee.name}
                              </span>
                            </div>
                            <DueDateIndicator
                              dueDate={task.dueDate}
                              status={task.status}
                              compact
                            />
                          </div>

                          {/* Quick inline status dropdown for editable cards */}
                          {editable && (
                            <div className="mt-2.5 pt-2 border-t border-slate-100">
                              <select
                                aria-label={`Change status for ${task.title}`}
                                disabled={busy}
                                value={task.status}
                                onChange={(e) =>
                                  void handleStatusChange(
                                    task,
                                    e.target.value as TaskStatusValue
                                  )
                                }
                                className="w-full rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 text-xs font-medium text-slate-700 hover:border-slate-300 focus:border-[#2563EB] focus:bg-white focus:outline-none"
                              >
                                {TASK_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    Status: {STATUS_CONFIG[st].label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </article>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* STRUCTURED LIST VIEW */
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  <th className="px-5 py-3.5">Task</th>
                  {!fixedProjectId && <th className="px-4 py-3.5">Project</th>}
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Priority</th>
                  <th className="px-4 py-3.5">Assignee</th>
                  <th className="px-4 py-3.5">Deadline</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-sm">
                {filteredTasks.map((task) => {
                  const editable = canEdit(task);
                  const deletable = canDelete(task);
                  const busy = Boolean(updatingIds[task.id]);

                  return (
                    <tr
                      key={task.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="max-w-xs px-5 py-3.5">
                        <p className="font-semibold text-[#0F172A]">
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                            {task.description}
                          </p>
                        )}
                      </td>
                      {!fixedProjectId && (
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <Link
                            href={`/projects/${task.project.id}`}
                            className="text-xs font-medium text-[#2563EB] hover:underline"
                          >
                            {task.project.name}
                          </Link>
                          <p className="text-[11px] text-slate-500">
                            {task.project.clientName}
                          </p>
                        </td>
                      )}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {editable ? (
                          <select
                            aria-label={`Change status for ${task.title}`}
                            disabled={busy}
                            value={task.status}
                            onChange={(e) =>
                              void handleStatusChange(
                                task,
                                e.target.value as TaskStatusValue
                              )
                            }
                            className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                          >
                            {TASK_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {STATUS_CONFIG[st].label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <StatusBadge status={task.status} />
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <PriorityBadge priority={task.priority} />
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <UserAvatar user={task.assignee} size="xs" />
                          <span className="text-xs font-medium text-slate-700">
                            {task.assignee.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <DueDateIndicator
                          dueDate={task.dueDate}
                          status={task.status}
                        />
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1">
                          {editable ? (
                            <button
                              type="button"
                              onClick={() => openEditDrawer(task)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#2563EB]"
                              aria-label={`Edit ${task.title}`}
                              title="Edit task"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                          ) : (
                            <span
                              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-400"
                              title="Assigned to another team member"
                            >
                              <Lock className="h-3.5 w-3.5" />
                              Read-only
                            </span>
                          )}
                          {deletable && (
                            <button
                              type="button"
                              onClick={() => setDeletingTask(task)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                              aria-label={`Delete ${task.title}`}
                              title="Delete task"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="divide-y divide-[#E2E8F0] md:hidden">
            {filteredTasks.map((task) => {
              const editable = canEdit(task);
              const deletable = canDelete(task);
              const busy = Boolean(updatingIds[task.id]);

              return (
                <div key={task.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusBadge status={task.status} />
                      <PriorityBadge priority={task.priority} />
                    </div>
                    <div className="flex items-center gap-1">
                      {editable && (
                        <button
                          type="button"
                          onClick={() => openEditDrawer(task)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#2563EB]"
                          aria-label={`Edit ${task.title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      )}
                      {deletable && (
                        <button
                          type="button"
                          onClick={() => setDeletingTask(task)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Delete ${task.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-[#0F172A]">
                      {task.title}
                    </h4>
                    {!fixedProjectId && (
                      <Link
                        href={`/projects/${task.project.id}`}
                        className="mt-0.5 inline-block text-xs font-medium text-[#2563EB]"
                      >
                        {task.project.name} · {task.project.clientName}
                      </Link>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <UserAvatar user={task.assignee} size="xs" />
                      <span className="text-xs font-medium text-slate-600">
                        {task.assignee.name}
                      </span>
                    </div>
                    <DueDateIndicator
                      dueDate={task.dueDate}
                      status={task.status}
                    />
                  </div>

                  {editable && (
                    <select
                      aria-label={`Change status for ${task.title}`}
                      disabled={busy}
                      value={task.status}
                      onChange={(e) =>
                        void handleStatusChange(
                          task,
                          e.target.value as TaskStatusValue
                        )
                      }
                      className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#0F172A]"
                    >
                      {TASK_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          Move to: {STATUS_CONFIG[st].label}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Slide-over Create / Edit Task Drawer */}
      <TaskDrawer
        open={drawerOpen}
        mode={drawerMode}
        task={editingTask}
        user={user}
        projects={projects}
        teamMembers={teamMembers}
        fixedProjectId={fixedProjectId}
        defaultStatus={drawerDefaultStatus}
        onClose={() => setDrawerOpen(false)}
        onSaved={handleSaved}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        open={Boolean(deletingTask)}
        title="Delete task?"
        description={
          deletingTask
            ? `Are you sure you want to permanently delete "${deletingTask.title}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Task"
        loading={deleteLoading}
        onConfirm={confirmDeleteTask}
        onCancel={() => setDeletingTask(null)}
      />
    </div>
  );
}
