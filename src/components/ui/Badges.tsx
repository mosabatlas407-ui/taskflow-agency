import { AlertTriangle, Calendar, Clock } from "lucide-react";
import {
  formatShortDate,
  getDueDateState,
  getInitials,
  PRIORITY_CONFIG,
  STATUS_CONFIG,
  type SafeUser,
  type TaskPriorityValue,
  type TaskStatusValue,
} from "@/lib/types";

export function StatusBadge({ status }: { status: TaskStatusValue }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cfg.pillClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dotClass}`} />
      {cfg.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: TaskPriorityValue }) {
  const cfg = PRIORITY_CONFIG[priority];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cfg.pillClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dotClass}`} />
      {cfg.label}
    </span>
  );
}

export function DueDateIndicator({
  dueDate,
  status,
  compact = false,
}: {
  dueDate: string;
  status: TaskStatusValue;
  compact?: boolean;
}) {
  const state = getDueDateState(dueDate, status);
  const formatted = formatShortDate(dueDate);

  if (state === "overdue") {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 whitespace-nowrap">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-600" />
        <span>{formatted}</span>
        {!compact && <span className="text-[11px] font-semibold">(Overdue)</span>}
      </span>
    );
  }

  if (state === "soon") {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 whitespace-nowrap">
        <Clock className="h-3.5 w-3.5 shrink-0 text-amber-600" />
        <span>{formatted}</span>
        {!compact && <span className="text-[11px] font-medium">(Soon)</span>}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-xs text-slate-500 whitespace-nowrap">
      <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
      <span>{formatted}</span>
    </span>
  );
}

export function UserAvatar({
  user,
  size = "sm",
}: {
  user: Pick<SafeUser, "name" | "avatarColor">;
  size?: "xs" | "sm" | "md" | "lg";
}) {
  const sizeClass =
    size === "xs"
      ? "h-6 w-6 text-[10px]"
      : size === "sm"
        ? "h-7 w-7 text-[11px]"
        : size === "md"
          ? "h-9 w-9 text-xs"
          : "h-11 w-11 text-sm";

  return (
    <span
      title={user.name}
      style={{ backgroundColor: user.avatarColor || "#2563EB" }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ring-2 ring-white ${sizeClass}`}
    >
      {getInitials(user.name)}
    </span>
  );
}
