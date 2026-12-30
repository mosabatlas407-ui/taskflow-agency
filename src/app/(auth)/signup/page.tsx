"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Layers,
  Loader2,
} from "lucide-react";
import { AgencyFooterLinks } from "@/components/layout/AgencyFooterLinks";
import { useToast } from "@/components/ui/ToastProvider";

export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const hasMinLen = password.length >= 8;
  const hasLetter = /[A-Za-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (name.trim().length < 2) {
      setErrorMsg("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!hasMinLen || !hasLetter || !hasNumber) {
      setErrorMsg(
        "Password must be at least 8 characters and include both a letter and a number."
      );
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          jobTitle: jobTitle.trim() || undefined,
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to create account.");
        setSubmitting(false);
        return;
      }

      toast({
        type: "success",
        title: "Account created",
        description: `Welcome to TaskFlow Agency, ${data.user.name}!`,
      });
      router.push("/dashboard");
      router.refresh();
    } catch {
      setErrorMsg("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F8FAFC] px-4 py-8 sm:px-6">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        {/* Logo */}
        <div className="mb-6 flex justify-center">
          <Link href="/about" className="inline-flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2563EB] shadow-sm">
              <Layers className="h-5 w-5 text-white" />
            </div>
            <div className="leading-tight">
              <p className="text-base font-bold tracking-tight text-[#0F172A]">
                TaskFlow Agency
              </p>
              <p className="text-xs text-slate-500">Team Workspace</p>
            </div>
          </Link>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
              Create your account
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Join the TaskFlow Agency workspace. New accounts start with
              Employee permissions.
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
                htmlFor="signup-name"
                className="mb-1.5 block text-sm font-medium text-[#1E293B]"
              >
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jordan Blake"
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="signup-email"
                className="mb-1.5 block text-sm font-medium text-[#1E293B]"
              >
                Work Email <span className="text-rose-500">*</span>
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jordan@taskflowagency.com"
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="signup-title"
                className="mb-1.5 block text-sm font-medium text-[#1E293B]"
              >
                Job Title <span className="text-xs font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="signup-title"
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="e.g., Paid Media Specialist, Copywriter"
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="signup-password"
                className="mb-1.5 block text-sm font-medium text-[#1E293B]"
              >
                Password <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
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
              <div className="mt-2 flex flex-wrap gap-3 text-[11px]">
                <span
                  className={`inline-flex items-center gap-1 ${hasMinLen ? "text-emerald-600" : "text-slate-400"}`}
                >
                  <CheckCircle2 className="h-3 w-3" /> 8+ characters
                </span>
                <span
                  className={`inline-flex items-center gap-1 ${hasLetter ? "text-emerald-600" : "text-slate-400"}`}
                >
                  <CheckCircle2 className="h-3 w-3" /> Letter
                </span>
                <span
                  className={`inline-flex items-center gap-1 ${hasNumber ? "text-emerald-600" : "text-slate-400"}`}
                >
                  <CheckCircle2 className="h-3 w-3" /> Number
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="signup-confirm"
                className="mb-1.5 block text-sm font-medium text-[#1E293B]"
              >
                Confirm Password <span className="text-rose-500">*</span>
              </label>
              <input
                id="signup-confirm"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#2563EB] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>

      <footer className="mt-8 flex justify-center">
        <AgencyFooterLinks variant="light" />
      </footer>
    </div>
  );
}
