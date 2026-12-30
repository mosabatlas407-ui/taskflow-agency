import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeTask, TASK_INCLUDE } from "@/lib/queries";
import {
  badRequestResponse,
  canAccessProject,
  canDeleteTask,
  canEditTask,
  forbiddenResponse,
  isManager,
  notFoundResponse,
  requireApiUser,
} from "@/lib/rbac";
import {
  getZodValidationError,
  parseDueDate,
  updateTaskSchema,
} from "@/lib/validation";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireApiUser();
  if (error) return error;

  const { id } = await context.params;

  try {
    const task = await prisma.task.findUnique({
      where: { id },
      include: TASK_INCLUDE,
    });

    if (!task) return notFoundResponse("Task not found");

    if (!isManager(user) && task.assigneeId !== user.id) {
      const hasProjectAccess = await canAccessProject(user, task.projectId);
      if (!hasProjectAccess) {
        return forbiddenResponse("You do not have permission to view this task");
      }
    }

    return NextResponse.json({ task: serializeTask(task) });
  } catch (err) {
    console.error("GET /api/tasks/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to fetch task" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireApiUser();
  if (error) return error;

  const { id } = await context.params;

  try {
    const existing = await prisma.task.findUnique({
      where: { id },
      select: {
        id: true,
        projectId: true,
        assigneeId: true,
        createdById: true,
      },
    });
    if (!existing) return notFoundResponse("Task not found");

    if (!canEditTask(user, existing)) {
      return forbiddenResponse("You can only edit tasks assigned to you");
    }

    const body = await request.json().catch(() => null);
    if (!body) return badRequestResponse("Invalid JSON request body");

    const parsed = updateTaskSchema.safeParse(body);
    if (!parsed.success) {
      const { message, fieldErrors } = getZodValidationError(parsed.error);
      return badRequestResponse(message, fieldErrors);
    }

    const { title, description, projectId, assigneeId, priority, status, dueDate } =
      parsed.data;

    if (!isManager(user)) {
      if (assigneeId !== undefined && assigneeId !== user.id) {
        return forbiddenResponse(
          "Only managers can reassign tasks to another team member"
        );
      }
      if (projectId !== undefined && projectId !== existing.projectId) {
        const hasTargetAccess = await canAccessProject(user, projectId);
        if (!hasTargetAccess) {
          return forbiddenResponse(
            "You cannot move a task to a project you are not assigned to"
          );
        }
      }
    } else {
      if (assigneeId !== undefined) {
        const targetUser = await prisma.user.findUnique({
          where: { id: assigneeId },
          select: { id: true },
        });
        if (!targetUser) {
          return badRequestResponse("Selected assignee does not exist");
        }
      }
      if (projectId !== undefined) {
        const targetProject = await prisma.project.findUnique({
          where: { id: projectId },
          select: { id: true },
        });
        if (!targetProject) {
          return notFoundResponse("Selected project does not exist");
        }
      }
    }

    const finalProjectId = projectId ?? existing.projectId;
    const finalAssigneeId = assigneeId ?? existing.assigneeId;

    const updated = await prisma.$transaction(async (tx) => {
      if (
        finalProjectId !== existing.projectId ||
        finalAssigneeId !== existing.assigneeId
      ) {
        await tx.projectMember.upsert({
          where: {
            projectId_userId: {
              projectId: finalProjectId,
              userId: finalAssigneeId,
            },
          },
          update: {},
          create: {
            projectId: finalProjectId,
            userId: finalAssigneeId,
          },
        });
      }

      return tx.task.update({
        where: { id },
        data: {
          ...(title !== undefined ? { title } : {}),
          ...(description !== undefined ? { description } : {}),
          ...(projectId !== undefined ? { projectId } : {}),
          ...(assigneeId !== undefined ? { assigneeId } : {}),
          ...(priority !== undefined ? { priority } : {}),
          ...(status !== undefined ? { status } : {}),
          ...(dueDate !== undefined ? { dueDate: parseDueDate(dueDate) } : {}),
        },
        include: TASK_INCLUDE,
      });
    });

    return NextResponse.json({ task: serializeTask(updated) });
  } catch (err) {
    console.error("PATCH /api/tasks/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update task" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireApiUser();
  if (error) return error;

  const { id } = await context.params;

  try {
    const existing = await prisma.task.findUnique({
      where: { id },
      select: {
        id: true,
        assigneeId: true,
        createdById: true,
      },
    });
    if (!existing) return notFoundResponse("Task not found");

    if (!canDeleteTask(user, existing)) {
      return forbiddenResponse(
        "You do not have permission to delete this task"
      );
    }

    await prisma.task.delete({ where: { id } });
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("DELETE /api/tasks/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete task" },
      { status: 500 }
    );
  }
}
