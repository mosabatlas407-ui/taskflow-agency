import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { SafeUser } from "@/lib/types";

export function unauthorizedResponse(message = "Authentication required") {
  return NextResponse.json({ error: message }, { status: 401 });
}

export function forbiddenResponse(
  message = "You do not have permission to perform this action"
) {
  return NextResponse.json({ error: message }, { status: 403 });
}

export function badRequestResponse(message: string, details?: unknown) {
  return NextResponse.json(
    details ? { error: message, details } : { error: message },
    { status: 400 }
  );
}

export function notFoundResponse(message = "Resource not found") {
  return NextResponse.json({ error: message }, { status: 404 });
}

export async function requireApiUser(): Promise<
  { user: SafeUser; error: null } | { user: null; error: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return { user: null, error: unauthorizedResponse() };
  }
  return { user, error: null };
}

export function isManager(user: SafeUser): boolean {
  return user.role === "MANAGER";
}

export async function isUserAssignedToProject(
  userId: string,
  projectId: string
): Promise<boolean> {
  const [membership, assignedTask] = await Promise.all([
    prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } },
      select: { id: true },
    }),
    prisma.task.findFirst({
      where: { projectId, assigneeId: userId },
      select: { id: true },
    }),
  ]);
  return Boolean(membership || assignedTask);
}

export async function canAccessProject(
  user: SafeUser,
  projectId: string
): Promise<boolean> {
  if (isManager(user)) return true;
  return isUserAssignedToProject(user.id, projectId);
}

export function canEditTask(
  user: SafeUser,
  task: { assigneeId: string }
): boolean {
  if (isManager(user)) return true;
  return task.assigneeId === user.id;
}

export function canDeleteTask(
  user: SafeUser,
  task: { assigneeId: string; createdById: string }
): boolean {
  if (isManager(user)) return true;
  return task.assigneeId === user.id && task.createdById === user.id;
}
