export type UserRole = "MANAGER" | "EMPLOYEE";
export type TaskStatusValue = "TODO" | "IN_PROGRESS" | "REVIEW" | "DONE";
export type TaskPriorityValue = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  jobTitle: string;
  department: string;
  avatarColor: string;
}

export interface ProjectSummary {
  id: string;
  name: string;
  clientName: string;
  clientIndustry: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  totalTasks: number;
  doneTasks: number;
  inProgressTasks: number;
  reviewTasks: number;
  todoTasks: number;
  overdueTasks: number;
  progress: number;
  members: SafeUser[];
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  status: TaskStatusValue;
  priority: TaskPriorityValue;
  dueDate: string;
  projectId: string;
  assigneeId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  project: {
    id: string;
    name: string;
    clientName: string;
  };
  assignee: SafeUser;
  createdBy?: {
    id: string;
    name: string;
  };
}

export interface DashboardMetrics {
  totalTasks: number;
  todoTasks: number;
  inProgressTasks: number;
  reviewTasks: number;
  doneTasks: number;
  overdueTasks: number;
  activeProjects: number;
}

export const TASK_STATUSES: TaskStatusValue[] = [
  "TODO",
  "IN_PROGRESS",
  "REVIEW",
  "DONE",
];

export const TASK_PRIORITIES: TaskPriorityValue[] = [
  "LOW",
  "MEDIUM",
  "HIGH",
  "URGENT",
];

export const STATUS_CONFIG: Record<
  TaskStatusValue,
  {
    label: string;
    pillClass: string;
    dotClass: string;
    columnAccent: string;
  }
> = {
  TODO: {
    label: "To Do",
    pillClass: "bg-slate-100 text-slate-700 border-slate-200",
    dotClass: "bg-slate-400",
    columnAccent: "border-t-slate-400",
  },
  IN_PROGRESS: {
    label: "In Progress",
    pillClass: "bg-blue-50 text-blue-700 border-blue-200",
    dotClass: "bg-blue-600",
    columnAccent: "border-t-blue-600",
  },
  REVIEW: {
    label: "Review",
    pillClass: "bg-amber-50 text-amber-700 border-amber-200",
    dotClass: "bg-amber-500",
    columnAccent: "border-t-amber-500",
  },
  DONE: {
    label: "Done",
    pillClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClass: "bg-emerald-600",
    columnAccent: "border-t-emerald-600",
  },
};

export const PRIORITY_CONFIG: Record<
  TaskPriorityValue,
  {
    label: string;
    pillClass: string;
    dotClass: string;
  }
> = {
  LOW: {
    label: "Low",
    pillClass: "bg-slate-50 text-slate-600 border-slate-200",
    dotClass: "bg-slate-400",
  },
  MEDIUM: {
    label: "Medium",
    pillClass: "bg-sky-50 text-sky-700 border-sky-200",
    dotClass: "bg-sky-500",
  },
  HIGH: {
    label: "High",
    pillClass: "bg-orange-50 text-orange-700 border-orange-200",
    dotClass: "bg-orange-500",
  },
  URGENT: {
    label: "Urgent",
    pillClass: "bg-rose-50 text-rose-700 border-rose-200",
    dotClass: "bg-rose-600",
  },
};

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getDueDateState(
  dueDateIso: string,
  status: TaskStatusValue
): "done" | "overdue" | "soon" | "normal" {
  if (status === "DONE") return "done";
  const due = new Date(dueDateIso);
  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
  const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  const diffDays = Math.round(
    (dueDay.getTime() - startOfToday.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays < 0) return "overdue";
  if (diffDays <= 2) return "soon";
  return "normal";
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function toDateInputValue(iso?: string): string {
  const d = iso ? new Date(iso) : new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
