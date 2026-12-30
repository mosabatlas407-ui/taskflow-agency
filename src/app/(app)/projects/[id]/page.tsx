import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { ProjectDetailClient } from "@/components/projects/ProjectDetailClient";
import { getCurrentUser } from "@/lib/auth";
import { getProjectDetail, getTeamMembers } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const [result, teamMembers] = await Promise.all([
    getProjectDetail(user, id),
    getTeamMembers(),
  ]);

  if (result.kind === "not_found") {
    notFound();
  }

  if (result.kind === "forbidden") {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-[#0F172A]">
          Access Restricted
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          This client project is only accessible to assigned project members and
          agency managers. If you believe you should have access, please contact
          your account director.
        </p>
        <div className="mt-6">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Your Projects
          </Link>
        </div>
      </div>
    );
  }

  return (
    <ProjectDetailClient
      user={user}
      initialProject={result.project}
      initialTasks={result.tasks}
      teamMembers={teamMembers}
    />
  );
}
