import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  Globe,
  Instagram,
  Layers,
  Linkedin,
  Mail,
  Megaphone,
  Palette,
  Users,
} from "lucide-react";
import {
  AGENCY_CONTACT,
  AgencyFooterLinks,
} from "@/components/layout/AgencyFooterLinks";
import { AppShell } from "@/components/layout/AppShell";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const PRACTICE_AREAS = [
  {
    title: "Paid Media & Acquisition",
    description:
      "Full-funnel Meta, Google Search, and YouTube campaigns engineered for predictable ROAS and disciplined pacing.",
    icon: Megaphone,
  },
  {
    title: "Technical SEO & Organic Growth",
    description:
      "Site architecture audits, Core Web Vitals optimization, and high-intent commercial content programs.",
    icon: Globe,
  },
  {
    title: "Creative Studio & Social Brand",
    description:
      "Campaign visual systems, motion templates, copywriting playbooks, and multi-channel social calendars.",
    icon: Palette,
  },
  {
    title: "Analytics, CRO & Retention",
    description:
      "Server-side attribution, landing page testing, and lifecycle email journeys that compound customer LTV.",
    icon: BarChart3,
  },
];

function AboutContent() {
  return (
    <div className="space-y-8">
      {/* Intro Hero */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-[#0F172A] px-6 py-10 text-white shadow-sm sm:px-10 sm:py-12">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-[#1E293B] px-3 py-1 text-xs font-medium text-slate-200">
            <Users className="h-3.5 w-3.5 text-[#3B82F6]" />
            <span>12 Specialists · Full-Service Digital Marketing</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            About TaskFlow Agency
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
            TaskFlow Agency is a focused 12-person digital marketing agency
            partnering with high-growth D2C, B2B SaaS, and lifestyle brands. We
            combine performance media buyers, technical SEO strategists,
            designers, copywriters, and lifecycle specialists into tight,
            accountable client squads.
          </p>
        </div>
      </section>

      {/* Core Disciplines */}
      <section aria-label="Agency capabilities" className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-[#0F172A]">
            What Our Team Delivers
          </h2>
          <p className="text-sm text-slate-500">
            Cross-functional marketing programs managed with transparent
            milestones and clear ownership.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {PRACTICE_AREAS.map((area) => {
            const Icon = area.icon;
            return (
              <div
                key={area.title}
                className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#0F172A]">
                  {area.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {area.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Official Contact & Social Channels */}
      <section
        aria-label="Contact TaskFlow Agency"
        className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
            Contact & Social
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-[#0F172A]">
            Connect with TaskFlow Agency
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            For client inquiries, campaign collaborations, or press requests,
            reach our team directly by email or follow our latest work online.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Official Email */}
          <a
            href={`mailto:${AGENCY_CONTACT.email}`}
            className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 transition-all hover:border-[#2563EB] hover:bg-white"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#2563EB] shadow-xs ring-1 ring-[#E2E8F0]">
                <Mail className="h-5 w-5" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2563EB]" />
            </div>
            <div className="mt-4">
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Official Email
              </p>
              <p className="mt-1 break-all text-sm font-semibold text-[#0F172A] group-hover:text-[#2563EB]">
                {AGENCY_CONTACT.email}
              </p>
            </div>
          </a>

          {/* LinkedIn */}
          <a
            href={AGENCY_CONTACT.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 transition-all hover:border-[#2563EB] hover:bg-white"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#2563EB] shadow-xs ring-1 ring-[#E2E8F0]">
                <Linkedin className="h-5 w-5" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2563EB]" />
            </div>
            <div className="mt-4">
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                LinkedIn
              </p>
              <p className="mt-1 text-sm font-semibold text-[#0F172A] group-hover:text-[#2563EB]">
                @taskflow-agency
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Case studies & agency updates
              </p>
            </div>
          </a>

          {/* Instagram */}
          <a
            href={AGENCY_CONTACT.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 transition-all hover:border-[#2563EB] hover:bg-white"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#2563EB] shadow-xs ring-1 ring-[#E2E8F0]">
                <Instagram className="h-5 w-5" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2563EB]" />
            </div>
            <div className="mt-4">
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Instagram
              </p>
              <p className="mt-1 text-sm font-semibold text-[#0F172A] group-hover:text-[#2563EB]">
                @taskflowagency
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Creative studio & behind the scenes
              </p>
            </div>
          </a>
        </div>
      </section>
    </div>
  );
}

export default async function AboutPage() {
  const user = await getCurrentUser();

  if (user) {
    return (
      <AppShell user={user}>
        <AboutContent />
      </AppShell>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <header className="border-b border-[#E2E8F0] bg-[#0F172A] text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/about" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB]">
              <Layers className="h-5 w-5 text-white" />
            </div>
            <span className="text-sm font-bold tracking-tight">
              TaskFlow Agency
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-[#1E293B] hover:text-white"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <AboutContent />
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white px-4 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} TaskFlow Agency. All rights reserved.
          </p>
          <AgencyFooterLinks variant="light" />
        </div>
      </footer>
    </div>
  );
}
