"use client";

import React, { useEffect, useState } from "react";
import { Loader2, X } from "lucide-react";
import {
  PRIORITY_CONFIG,
  STATUS_CONFIG,
  TASK_PRIORITIES,
  TASK_STATUSES,
  toDateInputValue,
  type ProjectSummary,
  type SafeUser,
  type TaskItem,
  type TaskPriorityValue,
  type TaskStatusValue,
} from "@/lib/types";
import { useToast } from "@/components/ui/ToastProvider";

interface TaskDrawerProps {
  open: boolean;
  mode: "create" | "edit";
  task: TaskItem | null;
  user: SafeUser;
  projects: ProjectSummary[];
  teamMembers: SafeUser[];
  fixedProjectId?: string;
  defaultStatus?: TaskStatusValue;
  onClose: () => void;
  onSaved: (saved: TaskItem, mode: "create" | "edit") => void;
}

export function TaskDrawer({
  open,
  mode,
  task,
  user,
  projects,
  teamMembers,
  fixedProjectId,
  defaultStatus = "TODO",
  onClose,
  onSaved,
}: TaskDrawerProps) {
  const { toast } = useToast();
  const isManager = user.role === "MANAGER";

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [priority, setPriority] = useState<TaskPriorityValue>("MEDIUM");
  const [status, setStatus] = useState<TaskStatusValue>("TODO");
  const [dueDate, setDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);

    if (mode === "edit" && task) {
      setTitle(task.title);
      setDescription(task.description || "");
      setProjectId(task.projectId);
      setAssigneeId(task.assigneeId);
      setPriority(task.priority);
      setStatus(task.status);
      setDueDate(toDateInputValue(task.dueDate));
    } else {
      setTitle("");
      setDescription("");
      setProjectId(fixedProjectId || projects[0]?.id || "");
      setAssigneeId(isManager ? teamMembers[0]?.id || user.id : user.id);
      setPriority("MEDIUM");
      setStatus(defaultStatus);
      setDueDate(toDateInputValue());
    }
  }, [open, mode, task, fixedProjectId, projects, teamMembers, user.id, isManager, defaultStatus]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (title.trim().length < 2) {
      setErrorMsg("Task title must be at least 2 characters.");
      return;
    }
    if (!projectId) {
      setErrorMsg("Please select a project.");
      return;
    }
    if (!dueDate) {
      setErrorMsg("Please select a deadline.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        projectId,
        assigneeId: isManager ? assigneeId : user.id,
        priority,
        status,
        dueDate,
      };

      const url =
        mode === "edit" && task ? `/api/tasks/${task.id}` : "/api/tasks";
      const method = mode === "edit" ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to save task.");
        setSubmitting(false);
        return;
      }

      toast({
        type: "success",
        title: mode === "edit" ? "Task updated" : "Task created",
        description: data.task.title,
      });
      onSaved(data.task, mode);
      onClose();
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-drawer-title"
    >
      <div className="fixed inset-0" onClick={() => !submitting && onClose()} />
      <div className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[#E2E8F0] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
          <div>
            <h2
              id="task-drawer-title"
              className="text-lg font-semibold text-[#0F172A]"
            >
              {mode === "edit" ? "Edit Task" : "Create New Task"}
            </h2>
            <p className="text-xs text-slate-500">
              {mode === "edit"
                ? "Update task details, deadline, or workflow status."
                : "Assign a deliverable to a client project."}
            </p>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-y-auto">
          <div className="flex-1 space-y-5 p-6">
            {errorMsg && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {errorMsg}
              </div>
            )}

            <div>
              <label
                htmlFor="task-title"
                className="mb-1.5 block text-sm font-medium text-[#1E293B]"
              >
                Task Title <span className="text-rose-500">*</span>
              </label>
              <input
                id="task-title"
                type="text"
                required
                maxLength={140}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Audit Q1 Paid Search conversion tracking"
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="task-description"
                className="mb-1.5 block text-sm font-medium text-[#1E293B]"
              >
                Description
              </label>
              <textarea
                id="task-description"
                rows={4}
                maxLength={2000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Deliverable scope, campaign specs, review notes..."
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="task-project"
                  className="mb-1.5 block text-sm font-medium text-[#1E293B]"
                >
                  Client Project <span className="text-rose-500">*</span>
                </label>
                <select
                  id="task-project"
                  required
                  disabled={Boolean(fixedProjectId && mode === "create")}
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none disabled:bg-slate-50 disabled:text-slate-500"
                >
                  {projects.length === 0 ? (
                    <option value="">No assigned projects</option>
                  ) : (
                    projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {p.clientName}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label
                  htmlFor="task-assignee"
                  className="mb-1.5 block text-sm font-medium text-[#1E293B]"
                >
                  Assignee <span className="text-rose-500">*</span>
                </label>
                {isManager ? (
                  <select
                    id="task-assignee"
                    required
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                    className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
                  >
                    {teamMembers.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name} ({member.jobTitle})
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id="task-assignee"
                    type="text"
                    readOnly
                    value={`${user.name} (Assigned to you)`}
                    className="w-full rounded-lg border border-[#E2E8F0] bg-slate-50 px-3 py-2.5 text-sm text-slate-600 focus:outline-none"
                  />
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="task-status"
                  className="mb-1.5 block text-sm font-medium text-[#1E293B]"
                >
                  Status
                </label>
                <select
                  id="task-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatusValue)}
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
                >
                  {TASK_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {STATUS_CONFIG[st].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="task-priority"
                  className="mb-1.5 block text-sm font-medium text-[#1E293B]"
                >
                  Priority
                </label>
                <select
                  id="task-priority"
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as TaskPriorityValue)
                  }
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
                >
                  {TASK_PRIORITIES.map((pr) => (
                    <option key={pr} value={pr}>
                      {PRIORITY_CONFIG[pr].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="task-due-date"
                  className="mb-1.5 block text-sm font-medium text-[#1E293B]"
                >
                  Deadline <span className="text-rose-500">*</span>
                </label>
                <input
                  id="task-due-date"
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Footer actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || projects.length === 0}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "edit" ? "Save Changes" : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
