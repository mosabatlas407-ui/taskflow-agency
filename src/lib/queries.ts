import { Prisma, TaskPriority, TaskStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isManager } from "@/lib/rbac";
import type {
  DashboardMetrics,
  ProjectSummary,
  SafeUser,
  TaskItem,
  TaskPriorityValue,
  TaskStatusValue,
} from "@/lib/types";

export const USER_PUBLIC_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  jobTitle: true,
  department: true,
  avatarColor: true,
} as const;

export const TASK_INCLUDE = {
  project: {
    select: {
      id: true,
      name: true,
      clientName: true,
    },
  },
  assignee: {
    select: USER_PUBLIC_SELECT,
  },
  createdBy: {
    select: {
      id: true,
      name: true,
    },
  },
} as const;

type ProjectWithRelations = Prisma.ProjectGetPayload<{
  include: {
    members: {
      include: {
        user: { select: typeof USER_PUBLIC_SELECT };
      };
    };
    tasks: {
      select: {
        id: true;
        status: true;
        dueDate: true;
      };
    };
  };
}>;

type TaskWithRelations = Prisma.TaskGetPayload<{
  include: typeof TASK_INCLUDE;
}>;

function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function serializeProject(project: ProjectWithRelations): ProjectSummary {
  const today = startOfToday();
  let doneTasks = 0;
  let inProgressTasks = 0;
  let reviewTasks = 0;
  let todoTasks = 0;
  let overdueTasks = 0;

  for (const t of project.tasks) {
    if (t.status === "DONE") doneTasks++;
    else if (t.status === "IN_PROGRESS") inProgressTasks++;
    else if (t.status === "REVIEW") reviewTasks++;
    else todoTasks++;

    if (t.status !== "DONE" && new Date(t.dueDate) < today) {
      overdueTasks++;
    }
  }

  const totalTasks = project.tasks.length;
  const progress =
    totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100);

  return {
    id: project.id,
    name: project.name,
    clientName: project.clientName,
    clientIndustry: project.clientIndustry,
    description: project.description,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
    totalTasks,
    doneTasks,
    inProgressTasks,
    reviewTasks,
    todoTasks,
    overdueTasks,
    progress,
    members: project.members
      .map((m) => m.user as SafeUser)
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
}

export function serializeTask(task: TaskWithRelations): TaskItem {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    status: task.status as TaskStatusValue,
    priority: task.priority as TaskPriorityValue,
    dueDate: task.dueDate.toISOString(),
    projectId: task.projectId,
    assigneeId: task.assigneeId,
    createdById: task.createdById,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
    project: task.project,
    assignee: task.assignee as SafeUser,
    createdBy: task.createdBy,
  };
}

export async function getAccessibleProjects(
  user: SafeUser
): Promise<ProjectSummary[]> {
  const where: Prisma.ProjectWhereInput = isManager(user)
    ? {}
    : {
        OR: [
          { members: { some: { userId: user.id } } },
          { tasks: { some: { assigneeId: user.id } } },
        ],
      };

  const projects = await prisma.project.findMany({
    where,
    include: {
      members: {
        include: {
          user: { select: USER_PUBLIC_SELECT },
        },
      },
      tasks: {
        select: {
          id: true,
          status: true,
          dueDate: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return projects.map(serializeProject);
}

export async function getProjectDetail(
  user: SafeUser,
  projectId: string
): Promise<
  | { kind: "not_found" }
  | { kind: "forbidden" }
  | { kind: "ok"; project: ProjectSummary; tasks: TaskItem[] }
> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      members: {
        include: {
          user: { select: USER_PUBLIC_SELECT },
        },
      },
      tasks: {
        include: TASK_INCLUDE,
        orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
      },
    },
  });

  if (!project) return { kind: "not_found" };

  if (!isManager(user)) {
    const isMember = project.members.some((m) => m.userId === user.id);
    const hasAssignedTask = project.tasks.some((t) => t.assigneeId === user.id);
    if (!isMember && !hasAssignedTask) {
      return { kind: "forbidden" };
    }
  }

  return {
    kind: "ok",
    project: serializeProject(project),
    tasks: project.tasks.map(serializeTask),
  };
}

export interface TaskFilterParams {
  status?: string | null;
  priority?: string | null;
  projectId?: string | null;
  assigneeId?: string | null;
  search?: string | null;
  scope?: string | null;
}

export async function getTasksForUser(
  user: SafeUser,
  filters: TaskFilterParams = {}
): Promise<{ forbidden: boolean; tasks: TaskItem[] }> {
  const where: Prisma.TaskWhereInput = {};

  if (!isManager(user)) {
    if (filters.scope === "project" && filters.projectId) {
      const [membership, assignedTask] = await Promise.all([
        prisma.projectMember.findUnique({
          where: {
            projectId_userId: {
              projectId: filters.projectId,
              userId: user.id,
            },
          },
          select: { id: true },
        }),
        prisma.task.findFirst({
          where: { projectId: filters.projectId, assigneeId: user.id },
          select: { id: true },
        }),
      ]);

      if (!membership && !assignedTask) {
        return { forbidden: true, tasks: [] };
      }
      where.projectId = filters.projectId;
    } else {
      where.assigneeId = user.id;
    }
  } else {
    if (filters.assigneeId && filters.assigneeId !== "ALL") {
      where.assigneeId = filters.assigneeId;
    }
  }

  if (filters.projectId && filters.projectId !== "ALL") {
    where.projectId = filters.projectId;
  }

  if (
    filters.status &&
    filters.status !== "ALL" &&
    ["TODO", "IN_PROGRESS", "REVIEW", "DONE"].includes(filters.status)
  ) {
    where.status = filters.status as TaskStatus;
  }

  if (
    filters.priority &&
    filters.priority !== "ALL" &&
    ["LOW", "MEDIUM", "HIGH", "URGENT"].includes(filters.priority)
  ) {
    where.priority = filters.priority as TaskPriority;
  }

  if (filters.search && filters.search.trim().length > 0) {
    const q = filters.search.trim().slice(0, 120);
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }

  const tasks = await prisma.task.findMany({
    where,
    include: TASK_INCLUDE,
    orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
  });

  return { forbidden: false, tasks: tasks.map(serializeTask) };
}

export async function getDashboardMetrics(
  user: SafeUser
): Promise<DashboardMetrics> {
  const taskWhere: Prisma.TaskWhereInput = isManager(user)
    ? {}
    : { assigneeId: user.id };
  const projectWhere: Prisma.ProjectWhereInput = isManager(user)
    ? {}
    : {
        OR: [
          { members: { some: { userId: user.id } } },
          { tasks: { some: { assigneeId: user.id } } },
        ],
      };

  const today = startOfToday();

  const [grouped, overdueTasks, activeProjects] = await Promise.all([
    prisma.task.groupBy({
      by: ["status"],
      where: taskWhere,
      _count: { _all: true },
    }),
    prisma.task.count({
      where: {
        ...taskWhere,
        status: { not: TaskStatus.DONE },
        dueDate: { lt: today },
      },
    }),
    prisma.project.count({ where: projectWhere }),
  ]);

  const counts: Record<TaskStatusValue, number> = {
    TODO: 0,
    IN_PROGRESS: 0,
    REVIEW: 0,
    DONE: 0,
  };

  for (const row of grouped) {
    counts[row.status as TaskStatusValue] = row._count._all;
  }

  const totalTasks =
    counts.TODO + counts.IN_PROGRESS + counts.REVIEW + counts.DONE;

  return {
    totalTasks,
    todoTasks: counts.TODO,
    inProgressTasks: counts.IN_PROGRESS,
    reviewTasks: counts.REVIEW,
    doneTasks: counts.DONE,
    overdueTasks,
    activeProjects,
  };
}

export interface TeamMemberWithStats extends SafeUser {
  projectCount: number;
  activeTaskCount: number;
  completedTaskCount: number;
  overdueTaskCount: number;
}

export async function getTeamMembers(): Promise<SafeUser[]> {
  const users = await prisma.user.findMany({
    select: USER_PUBLIC_SELECT,
    orderBy: [{ role: "asc" }, { name: "asc" }],
  });
  return users as SafeUser[];
}

export async function getTeamMembersWithStats(): Promise<TeamMemberWithStats[]> {
  const today = startOfToday();
  const users = await prisma.user.findMany({
    select: {
      ...USER_PUBLIC_SELECT,
      projectMemberships: {
        select: { projectId: true },
      },
      assignedTasks: {
        select: {
          status: true,
          dueDate: true,
        },
      },
    },
    orderBy: [{ role: "asc" }, { name: "asc" }],
  });

  return users.map((u) => {
    let activeTaskCount = 0;
    let completedTaskCount = 0;
    let overdueTaskCount = 0;

    for (const t of u.assignedTasks) {
      if (t.status === "DONE") {
        completedTaskCount++;
      } else {
        activeTaskCount++;
        if (new Date(t.dueDate) < today) overdueTaskCount++;
      }
    }

    return {
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      jobTitle: u.jobTitle,
      department: u.department,
      avatarColor: u.avatarColor,
      projectCount: u.projectMemberships.length,
      activeTaskCount,
      completedTaskCount,
      overdueTaskCount,
    };
  });
}
