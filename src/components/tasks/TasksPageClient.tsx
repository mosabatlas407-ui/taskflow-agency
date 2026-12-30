"use client";

import React, { useState } from "react";
import { TaskWorkspace } from "@/components/tasks/TaskWorkspace";
import type { ProjectSummary, SafeUser, TaskItem } from "@/lib/types";

interface TasksPageClientProps {
  user: SafeUser;
  initialTasks: TaskItem[];
  projects: ProjectSummary[];
  teamMembers: SafeUser[];
}

export function TasksPageClient({
  user,
  initialTasks,
  projects,
  teamMembers,
}: TasksPageClientProps) {
  const [tasks, setTasks] = useState<TaskItem[]>(initialTasks);
  const isManager = user.role === "MANAGER";

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
          Task Management
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
          {isManager ? "All Agency Tasks" : "My Assigned Tasks"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {isManager
            ? "Create, assign, prioritize, and track deliverables across all 12 specialists and client projects."
            : "Update task progress across To Do, In Progress, Review, and Done, or create new tasks in your assigned projects."}
        </p>
      </div>

      <TaskWorkspace
        user={user}
        tasks={tasks}
        projects={projects}
        teamMembers={teamMembers}
        defaultView="board"
        onTasksChange={setTasks}
      />
    </div>
  );
}
