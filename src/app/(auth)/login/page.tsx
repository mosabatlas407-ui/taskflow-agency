"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Layers,
  Loader2,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { AgencyFooterLinks } from "@/components/layout/AgencyFooterLinks";
import { useToast } from "@/components/ui/ToastProvider";

const DEMO_ACCOUNTS = [
  {
    label: "Manager (Admin)",
    name: "Elena Vance",
    email: "manager@taskflowagency.com",
    password: "Manager123!",
    hint: "Full access to all projects, tasks, and assignments",
    icon: ShieldCheck,
  },
  {
    label: "Employee",
    name: "Maya Lin",
    email: "employee@taskflowagency.com",
    password: "Employee123!",
    hint: "Scoped to assigned client projects and own tasks",
    icon: UserCheck,
  },
];

const ALLOWED_REDIRECT_PREFIXES = [
  "/dashboard",
  "/projects",
  "/tasks",
  "/team",
  "/about",
];

function getSafeRedirectPath(raw: string | null): string {
  if (!raw) return "/dashboard";
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) {
    return "/dashboard";
  }
  if (/[\u0000-\u001F\u007F]/.test(raw)) {
    return "/dashboard";
  }
  try {
    const parsed = new URL(raw, "https://taskflow.local");
    if (parsed.origin !== "https://taskflow.local") {
      return "/dashboard";
    }
    const isAllowed = ALLOWED_REDIRECT_PREFIXES.some(
      (prefix) =>
        parsed.pathname === prefix || parsed.pathname.startsWith(`${prefix}/`)
    );
    return isAllowed ? `${parsed.pathname}${parsed.search}` : "/dashboard";
  } catch {
    return "/dashboard";
  }
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const safeRedirect = getSafeRedirectPath(searchParams.get("redirect"));

  function fillDemo(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrorMsg(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Please enter a valid work email address.");
      return;
    }
    if (!password) {
      setErrorMsg("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Invalid email or password.");
        setSubmitting(false);
        return;
      }

      toast({
        type: "success",
        title: `Welcome back, ${data.user.name.split(" ")[0]}`,
        description: `Signed in as ${data.user.role === "MANAGER" ? "Manager" : "Employee"}.`,
      });

      router.push(safeRedirect);
      router.refresh();
    } catch {
      setErrorMsg("Unable to reach server. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Brand Panel */}
        <div className="relative flex flex-col justify-between bg-[#0F172A] px-6 py-8 text-white sm:px-10 lg:w-[44%] lg:px-14 lg:py-12">
          <div>
            <Link href="/about" className="inline-flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB] shadow-md">
                <Layers className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-base font-bold tracking-tight">
                  TaskFlow Agency
                </p>
                <p className="text-xs text-slate-400">
                  Digital Marketing Operations
                </p>
              </div>
            </Link>

            <div className="mt-10 max-w-md lg:mt-16">
              <p className="text-xs font-semibold tracking-widest text-[#3B82F6] uppercase">
                Client Delivery Workspace
              </p>
              <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                Clarity for every campaign, client, and deadline.
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                Built for TaskFlow Agency&apos;s 12-person digital marketing team
                to coordinate Paid Media, SEO, Creative, and Lifecycle
                deliverables in one structured hub.
              </p>
            </div>

            <div className="mt-8 grid max-w-md grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-800 bg-[#1E293B]/80 p-3.5">
                <p className="text-xl font-bold text-white">12</p>
                <p className="mt-0.5 text-xs text-slate-400">Specialists</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#1E293B]/80 p-3.5">
                <p className="text-xl font-bold text-white">4</p>
                <p className="mt-0.5 text-xs text-slate-400">Workflow States</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#1E293B]/80 p-3.5">
                <p className="text-xl font-bold text-white">RBAC</p>
                <p className="mt-0.5 text-xs text-slate-400">Role-Secured</p>
              </div>
            </div>
          </div>

          <div className="mt-10 hidden border-t border-slate-800 pt-6 lg:block">
            <AgencyFooterLinks variant="dark" />
          </div>
        </div>

        {/* Auth Form Panel */}
        <div className="flex flex-1 flex-col justify-center px-4 py-10 sm:px-8 lg:px-14">
          <div className="mx-auto w-full max-w-md">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">
                  Sign in to your account
                </h2>
                <p className="mt-1.5 text-sm text-slate-500">
                  Enter your agency email and password to access your workspace.
                </p>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="login-email"
                    className="mb-1.5 block text-sm font-medium text-[#1E293B]"
                  >
                    Work Email
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@taskflowagency.com"
                    className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="mb-1.5 block text-sm font-medium text-[#1E293B]"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-lg border border-[#E2E8F0] bg-white py-2.5 pr-10 pl-3.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign In
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              <p className="mt-5 text-center text-sm text-slate-600">
                New team member?{" "}
                <Link
                  href="/signup"
                  className="font-semibold text-[#2563EB] hover:underline"
                >
                  Create an account
                </Link>
              </p>
            </div>

            {/* Subtle Demo Credentials Box */}
            <div className="mt-5 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#1E293B] uppercase">
                <KeyRound className="h-3.5 w-3.5 text-[#2563EB]" />
                <span>Demo Credentials (One-Click Fill)</span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {DEMO_ACCOUNTS.map((demo) => {
                  const Icon = demo.icon;
                  return (
                    <button
                      key={demo.email}
                      type="button"
                      onClick={() => fillDemo(demo.email, demo.password)}
                      className="group rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-left transition-all hover:border-[#2563EB] hover:bg-blue-50/40"
                    >
                      <div className="flex items-center gap-1.5">
                        <Icon className="h-3.5 w-3.5 text-[#2563EB]" />
                        <span className="text-xs font-semibold text-[#0F172A]">
                          {demo.label}
                        </span>
                      </div>
                      <p className="mt-1 truncate font-mono text-[11px] text-slate-600">
                        {demo.email}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500">
                        {demo.password}
                      </p>
                      <p className="mt-1.5 text-[11px] font-medium text-[#2563EB] group-hover:underline">
                        Click to fill
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex justify-center lg:hidden">
              <AgencyFooterLinks variant="light" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC]">
          <Loader2 className="h-6 w-6 animate-spin text-[#2563EB]" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
