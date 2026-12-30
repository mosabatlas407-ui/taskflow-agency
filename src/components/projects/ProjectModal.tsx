"use client";

import React, { useEffect, useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import { UserAvatar } from "@/components/ui/Badges";
import { useToast } from "@/components/ui/ToastProvider";
import type { ProjectSummary, SafeUser } from "@/lib/types";

interface ProjectModalProps {
  open: boolean;
  mode: "create" | "edit";
  project: ProjectSummary | null;
  teamMembers: SafeUser[];
  currentUserId: string;
  onClose: () => void;
  onSaved: (project: ProjectSummary, mode: "create" | "edit") => void;
}

export function ProjectModal({
  open,
  mode,
  project,
  teamMembers,
  currentUserId,
  onClose,
  onSaved,
}: ProjectModalProps) {
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientIndustry, setClientIndustry] = useState("");
  const [description, setDescription] = useState("");
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    if (mode === "edit" && project) {
      setName(project.name);
      setClientName(project.clientName);
      setClientIndustry(project.clientIndustry);
      setDescription(project.description);
      setSelectedMemberIds(project.members.map((m) => m.id));
    } else {
      setName("");
      setClientName("");
      setClientIndustry("Digital Marketing");
      setDescription("");
      setSelectedMemberIds([currentUserId]);
    }
  }, [open, mode, project, currentUserId]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  function toggleMember(id: string) {
    setSelectedMemberIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (name.trim().length < 2) {
      setErrorMsg("Project name must be at least 2 characters.");
      return;
    }
    if (clientName.trim().length < 2) {
      setErrorMsg("Client name must be at least 2 characters.");
      return;
    }
    if (description.trim().length < 5) {
      setErrorMsg("Please add a brief project description.");
      return;
    }

    setSubmitting(true);
    try {
      const url =
        mode === "edit" && project
          ? `/api/projects/${project.id}`
          : "/api/projects";
      const method = mode === "edit" ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          clientName: clientName.trim(),
          clientIndustry: clientIndustry.trim() || "Digital Marketing",
          description: description.trim(),
          memberIds: selectedMemberIds,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to save project.");
        setSubmitting(false);
        return;
      }

      toast({
        type: "success",
        title: mode === "edit" ? "Project updated" : "Project created",
        description: `${data.project.name} (${data.project.clientName})`,
      });
      onSaved(data.project, mode);
      onClose();
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div className="fixed inset-0" onClick={() => !submitting && onClose()} />
      <div className="relative z-10 flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
          <div>
            <h2
              id="project-modal-title"
              className="text-lg font-semibold text-[#0F172A]"
            >
              {mode === "edit" ? "Edit Client Project" : "New Client Project"}
            </h2>
            <p className="text-xs text-slate-500">
              Configure client details and assign agency specialists.
            </p>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto p-6">
            {errorMsg && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                {errorMsg}
              </div>
            )}

            <div>
              <label
                htmlFor="proj-name"
                className="mb-1.5 block text-sm font-medium text-[#1E293B]"
              >
                Project Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="proj-name"
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Q2 Paid Social Expansion"
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="proj-client"
                  className="mb-1.5 block text-sm font-medium text-[#1E293B]"
                >
                  Client Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="proj-client"
                  type="text"
                  required
                  maxLength={100}
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g., Northstar Health"
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="proj-industry"
                  className="mb-1.5 block text-sm font-medium text-[#1E293B]"
                >
                  Client Industry
                </label>
                <input
                  id="proj-industry"
                  type="text"
                  maxLength={80}
                  value={clientIndustry}
                  onChange={(e) => setClientIndustry(e.target.value)}
                  placeholder="e.g., B2B SaaS, D2C Beauty"
                  className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="proj-desc"
                className="mb-1.5 block text-sm font-medium text-[#1E293B]"
              >
                Project Brief <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="proj-desc"
                rows={3}
                required
                maxLength={1000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Outline campaign goals, key channels, and client deliverables..."
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium text-[#1E293B]">
                  Assigned Team Members ({selectedMemberIds.length})
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedMemberIds(
                      selectedMemberIds.length === teamMembers.length
                        ? [currentUserId]
                        : teamMembers.map((m) => m.id)
                    )
                  }
                  className="text-xs font-medium text-[#2563EB] hover:underline"
                >
                  {selectedMemberIds.length === teamMembers.length
                    ? "Keep only me"
                    : "Select all"}
                </button>
              </div>
              <div className="grid max-h-48 grid-cols-1 gap-2 overflow-y-auto rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 sm:grid-cols-2">
                {teamMembers.map((member) => {
                  const selected = selectedMemberIds.includes(member.id);
                  return (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => toggleMember(member.id)}
                      className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                        selected
                          ? "border-[#2563EB] bg-blue-50/70"
                          : "border-transparent bg-white hover:border-slate-200"
                      }`}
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
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          selected
                            ? "border-[#2563EB] bg-[#2563EB] text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {selected && <Check className="h-3 w-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer */}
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
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "edit" ? "Save Project" : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
