import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getAccessibleProjects,
  serializeProject,
  USER_PUBLIC_SELECT,
} from "@/lib/queries";
import {
  badRequestResponse,
  forbiddenResponse,
  isManager,
  requireApiUser,
} from "@/lib/rbac";
import { createProjectSchema, getZodValidationError } from "@/lib/validation";

export async function GET() {
  const { user, error } = await requireApiUser();
  if (error) return error;

  try {
    const projects = await getAccessibleProjects(user);
    return NextResponse.json({ projects });
  } catch (err) {
    console.error("GET /api/projects error:", err);
    return NextResponse.json(
      { error: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const { user, error } = await requireApiUser();
  if (error) return error;

  if (!isManager(user)) {
    return forbiddenResponse("Only managers can create projects");
  }

  try {
    const body = await request.json().catch(() => null);
    if (!body) return badRequestResponse("Invalid JSON request body");

    const parsed = createProjectSchema.safeParse(body);
    if (!parsed.success) {
      const { message, fieldErrors } = getZodValidationError(parsed.error);
      return badRequestResponse(message, fieldErrors);
    }

    const { name, clientName, clientIndustry, description, memberIds } =
      parsed.data;

    const uniqueMemberIds = Array.from(new Set([user.id, ...memberIds]));

    const validUsers = await prisma.user.findMany({
      where: { id: { in: uniqueMemberIds } },
      select: { id: true },
    });
    const validIds = validUsers.map((u) => u.id);

    const created = await prisma.project.create({
      data: {
        name,
        clientName,
        clientIndustry,
        description,
        createdById: user.id,
        members: {
          create: validIds.map((userId) => ({ userId })),
        },
      },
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

    return NextResponse.json(
      { project: serializeProject(created) },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/projects error:", err);
    return NextResponse.json(
      { error: "Failed to create project" },
      { status: 500 }
    );
  }
}
