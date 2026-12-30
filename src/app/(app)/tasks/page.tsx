import { redirect } from "next/navigation";
import { TasksPageClient } from "@/components/tasks/TasksPageClient";
import { getCurrentUser } from "@/lib/auth";
import {
  getAccessibleProjects,
  getTasksForUser,
  getTeamMembers,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [projects, tasksResult, teamMembers] = await Promise.all([
    getAccessibleProjects(user),
    getTasksForUser(user),
    getTeamMembers(),
  ]);

  return (
    <TasksPageClient
      user={user}
      initialTasks={tasksResult.tasks}
      projects={projects}
      teamMembers={teamMembers}
    />
  );
}
