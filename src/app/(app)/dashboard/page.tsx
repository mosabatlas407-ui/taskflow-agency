import { redirect } from "next/navigation";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import { getCurrentUser } from "@/lib/auth";
import {
  getAccessibleProjects,
  getTasksForUser,
  getTeamMembers,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [projects, tasksResult, teamMembers] = await Promise.all([
    getAccessibleProjects(user),
    getTasksForUser(user),
    getTeamMembers(),
  ]);

  return (
    <DashboardClient
      user={user}
      initialProjects={projects}
      initialTasks={tasksResult.tasks}
      teamMembers={teamMembers}
    />
  );
}
