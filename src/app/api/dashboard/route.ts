import { NextResponse } from "next/server";
import {
  getAccessibleProjects,
  getDashboardMetrics,
  getTasksForUser,
  getTeamMembers,
} from "@/lib/queries";
import { requireApiUser } from "@/lib/rbac";

export async function GET() {
  const { user, error } = await requireApiUser();
  if (error) return error;

  try {
    const [metrics, projects, tasksResult, users] = await Promise.all([
      getDashboardMetrics(user),
      getAccessibleProjects(user),
      getTasksForUser(user),
      getTeamMembers(),
    ]);

    return NextResponse.json({
      metrics,
      projects,
      tasks: tasksResult.tasks,
      users,
    });
  } catch (err) {
    console.error("Dashboard API error:", err);
    return NextResponse.json(
      { error: "Failed to load dashboard data" },
      { status: 500 }
    );
  }
}
