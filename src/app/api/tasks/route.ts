import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTasksForUser, serializeTask, TASK_INCLUDE } from "@/lib/queries";
import {
  badRequestResponse,
  canAccessProject,
  forbiddenResponse,
  isManager,
  notFoundResponse,
  requireApiUser,
} from "@/lib/rbac";
import {
  createTaskSchema,
  getZodValidationError,
  parseDueDate,
} from "@/lib/validation";

export async function GET(request: Request) {
  const { user, error } = await requireApiUser();
  if (error) return error;

  try {
    const { searchParams } = new URL(request.url);
    const result = await getTasksForUser(user, {
      status: searchParams.get("status"),
      priority: searchParams.get("priority"),
      projectId: searchParams.get("projectId"),
      assigneeId: searchParams.get("assigneeId"),
      search: searchParams.get("search"),
      scope: searchParams.get("scope"),
    });

    if (result.forbidden) {
      return forbiddenResponse(
        "You do not have access to tasks in this project"
      );
    }

    return NextResponse.json({ tasks: result.tasks });
  } catch (err) {
    console.error("GET /api/tasks error:", err);
    return NextResponse.json(
      { error: "Failed to fetch tasks" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const { user, error } = await requireApiUser();
  if (error) return error;

  try {
    const body = await request.json().catch(() => null);
    if (!body) return badRequestResponse("Invalid JSON request body");

    const parsed = createTaskSchema.safeParse(body);
    if (!parsed.success) {
      const { message, fieldErrors } = getZodValidationError(parsed.error);
      return badRequestResponse(message, fieldErrors);
    }

    const { title, description, projectId, assigneeId, priority, status, dueDate } =
      parsed.data;

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    });
    if (!project) return notFoundResponse("Selected project not found");

    let resolvedAssigneeId: string;

    if (isManager(user)) {
      resolvedAssigneeId = assigneeId || user.id;
      const assigneeExists = await prisma.user.findUnique({
        where: { id: resolvedAssigneeId },
        select: { id: true },
      });
      if (!assigneeExists) {
        return badRequestResponse("Selected assignee does not exist");
      }
    } else {
      const hasAccess = await canAccessProject(user, projectId);
      if (!hasAccess) {
        return forbiddenResponse(
          "You can only create tasks inside projects you are assigned to"
        );
      }
      if (assigneeId && assigneeId !== user.id) {
        return forbiddenResponse(
          "Employees can only assign new tasks to themselves"
        );
      }
      resolvedAssigneeId = user.id;
    }

    const created = await prisma.$transaction(async (tx) => {
      await tx.projectMember.upsert({
        where: {
          projectId_userId: {
            projectId,
            userId: resolvedAssigneeId,
          },
        },
        update: {},
        create: {
          projectId,
          userId: resolvedAssigneeId,
        },
      });

      return tx.task.create({
        data: {
          title,
          description: description ?? "",
          projectId,
          assigneeId: resolvedAssigneeId,
          createdById: user.id,
          priority,
          status,
          dueDate: parseDueDate(dueDate),
        },
        include: TASK_INCLUDE,
      });
    });

    return NextResponse.json({ task: serializeTask(created) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/tasks error:", err);
    return NextResponse.json(
      { error: "Failed to create task" },
      { status: 500 }
    );
  }
}
