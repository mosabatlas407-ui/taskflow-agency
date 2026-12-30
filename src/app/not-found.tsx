import Link from "next/link";
import { ArrowLeft, Layers } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0F172A] text-white">
        <Layers className="h-6 w-6" />
      </div>
      <p className="mt-5 text-xs font-semibold tracking-wider text-[#2563EB] uppercase">
        404 — Not Found
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600">
        The project, task, or workspace page you requested does not exist or may
        have been removed.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>
    </div>
  );
}
