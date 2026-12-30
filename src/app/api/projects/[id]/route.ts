import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getProjectDetail,
  serializeProject,
  USER_PUBLIC_SELECT,
} from "@/lib/queries";
import {
  badRequestResponse,
  forbiddenResponse,
  isManager,
  notFoundResponse,
  requireApiUser,
} from "@/lib/rbac";
import { getZodValidationError, updateProjectSchema } from "@/lib/validation";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireApiUser();
  if (error) return error;

  const { id } = await context.params;

  try {
    const result = await getProjectDetail(user, id);
    if (result.kind === "not_found") {
      return notFoundResponse("Project not found");
    }
    if (result.kind === "forbidden") {
      return forbiddenResponse(
        "You do not have access to this client project"
      );
    }

    return NextResponse.json({
      project: result.project,
      tasks: result.tasks,
    });
  } catch (err) {
    console.error("GET /api/projects/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to load project details" },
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

  if (!isManager(user)) {
    return forbiddenResponse("Only managers can edit projects");
  }

  const { id } = await context.params;

  try {
    const existing = await prisma.project.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) return notFoundResponse("Project not found");

    const body = await request.json().catch(() => null);
    if (!body) return badRequestResponse("Invalid JSON request body");

    const parsed = updateProjectSchema.safeParse(body);
    if (!parsed.success) {
      const { message, fieldErrors } = getZodValidationError(parsed.error);
      return badRequestResponse(message, fieldErrors);
    }

    const { memberIds, ...fields } = parsed.data;

    const updated = await prisma.$transaction(async (tx) => {
      if (memberIds !== undefined) {
        const uniqueIds = Array.from(new Set(memberIds));
        const validUsers = await tx.user.findMany({
          where: { id: { in: uniqueIds } },
          select: { id: true },
        });
        const validSet = new Set(validUsers.map((u) => u.id));

        await tx.projectMember.deleteMany({
          where: { projectId: id },
        });

        if (validSet.size > 0) {
          await tx.projectMember.createMany({
            data: Array.from(validSet).map((userId) => ({
              projectId: id,
              userId,
            })),
            skipDuplicates: true,
          });
        }
      }

      return tx.project.update({
        where: { id },
        data: fields,
        include: {
          members: {
            include: {
              user: { select: USER_PUBLIC_SELECT },
            },
          },
          tasks: {
            select: { id: true, status: true, dueDate: true },
          },
        },
      });
    });

    return NextResponse.json({ project: serializeProject(updated) });
  } catch (err) {
    console.error("PATCH /api/projects/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update project" },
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

  if (!isManager(user)) {
    return forbiddenResponse("Only managers can delete projects");
  }

  const { id } = await context.params;

  try {
    const existing = await prisma.project.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) return notFoundResponse("Project not found");

    await prisma.project.delete({ where: { id } });
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    console.error("DELETE /api/projects/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete project" },
      { status: 500 }
    );
  }
}
