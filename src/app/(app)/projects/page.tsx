import { redirect } from "next/navigation";
import { ProjectsClient } from "@/components/projects/ProjectsClient";
import { getCurrentUser } from "@/lib/auth";
import { getAccessibleProjects, getTeamMembers } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [projects, teamMembers] = await Promise.all([
    getAccessibleProjects(user),
    getTeamMembers(),
  ]);

  return (
    <ProjectsClient
      user={user}
      initialProjects={projects}
      teamMembers={teamMembers}
    />
  );
}
