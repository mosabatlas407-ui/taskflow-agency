import { redirect } from "next/navigation";
import { Briefcase, Mail, Shield, Users } from "lucide-react";
import { UserAvatar } from "@/components/ui/Badges";
import { getCurrentUser } from "@/lib/auth";
import { getTeamMembersWithStats } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const members = await getTeamMembersWithStats();
  const managerCount = members.filter((m) => m.role === "MANAGER").length;
  const employeeCount = members.length - managerCount;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
            Agency Directory
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            TaskFlow Agency Team
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Read-only roster of our {members.length} digital marketing
            specialists across leadership, accounts, paid media, SEO, creative,
            and retention.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2">
            <Shield className="h-3.5 w-3.5 text-[#2563EB]" />
            {managerCount} Managers
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2">
            <Users className="h-3.5 w-3.5 text-slate-500" />
            {employeeCount} Specialists
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((member) => (
          <article
            key={member.id}
            className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition-shadow hover:shadow-sm"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <UserAvatar user={member} size="lg" />
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold text-[#0F172A]">
                      {member.name}
                      {member.id === user.id && (
                        <span className="ml-1.5 text-xs font-normal text-slate-400">
                          (You)
                        </span>
                      )}
                    </h2>
                    <p className="truncate text-xs font-medium text-slate-600">
                      {member.jobTitle}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                    member.role === "MANAGER"
                      ? "bg-[#0F172A] text-white"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {member.role === "MANAGER" ? "Manager" : "Employee"}
                </span>
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-500">
                <p className="flex items-center gap-2">
                  <Briefcase className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span>{member.department}</span>
                </p>
                <a
                  href={`mailto:${member.email}`}
                  className="flex items-center gap-2 truncate text-slate-600 hover:text-[#2563EB] hover:underline"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span className="truncate">{member.email}</span>
                </a>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 text-center">
              <div className="rounded-lg bg-[#F8FAFC] py-2">
                <p className="text-sm font-bold text-[#0F172A]">
                  {member.projectCount}
                </p>
                <p className="text-[11px] text-slate-500">Projects</p>
              </div>
              <div className="rounded-lg bg-[#F8FAFC] py-2">
                <p className="text-sm font-bold text-[#2563EB]">
                  {member.activeTaskCount}
                </p>
                <p className="text-[11px] text-slate-500">Active</p>
              </div>
              <div className="rounded-lg bg-[#F8FAFC] py-2">
                <p className="text-sm font-bold text-emerald-600">
                  {member.completedTaskCount}
                </p>
                <p className="text-[11px] text-slate-500">Done</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
