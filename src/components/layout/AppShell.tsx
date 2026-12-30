"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  CheckSquare,
  FolderKanban,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Shield,
  Users,
  X,
} from "lucide-react";
import { AgencyFooterLinks } from "@/components/layout/AgencyFooterLinks";
import { UserAvatar } from "@/components/ui/Badges";
import { useToast } from "@/components/ui/ToastProvider";
import type { SafeUser } from "@/lib/types";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/team", label: "Team", icon: Users },
  { href: "/about", label: "About & Contact", icon: Building2 },
];

export function AppShell({
  user,
  children,
}: {
  user: SafeUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast({ type: "info", title: "Signed out", description: "See you next time." });
      router.push("/login");
      router.refresh();
    } catch {
      toast({
        type: "error",
        title: "Sign out failed",
        description: "Please try again.",
      });
      setSigningOut(false);
    }
  }

  function renderSidebarContent(onNavigate?: () => void) {
    return (
      <div className="flex h-full flex-col bg-[#0F172A] text-white">
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <Link
            href="/dashboard"
            onClick={onNavigate}
            className="flex items-center gap-2.5"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-sm">
              <Layers className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold tracking-tight text-white">
                TaskFlow
              </p>
              <p className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">
                Agency
              </p>
            </div>
          </Link>
          {onNavigate && (
            <button
              type="button"
              onClick={onNavigate}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5" aria-label="Main navigation">
          <p className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            Workspace
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#2563EB] text-white shadow-sm"
                    : "text-slate-300 hover:bg-[#1E293B] hover:text-white"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? "text-white" : "text-slate-400"}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User profile & Sign out */}
        <div className="border-t border-slate-800 p-4">
          <div className="rounded-xl bg-[#1E293B] p-3">
            <div className="flex items-center gap-3">
              <UserAvatar user={user} size="md" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">
                  {user.name}
                </p>
                <p className="truncate text-xs text-slate-400">{user.jobTitle}</p>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-slate-700/70 pt-2.5">
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-200">
                <Shield className="h-3 w-3 text-[#3B82F6]" />
                {user.role === "MANAGER" ? "Manager" : "Employee"}
              </span>
              <button
                type="button"
                disabled={signingOut}
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white disabled:opacity-60"
              >
                {signingOut ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <LogOut className="h-3.5 w-3.5" />
                )}
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          <div className="mt-4 px-1">
            <AgencyFooterLinks variant="dark" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] lg:flex">
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {renderSidebarContent()}
      </aside>

      {/* Mobile/Tablet top bar */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E2E8F0] bg-[#0F172A] px-4 text-white lg:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-slate-300 hover:bg-[#1E293B] hover:text-white"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]">
              <Layers className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-bold tracking-tight">
              TaskFlow Agency
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden rounded-md bg-[#1E293B] px-2 py-1 text-xs font-medium text-slate-200 sm:inline-flex">
            {user.role === "MANAGER" ? "Manager" : "Employee"}
          </span>
          <UserAvatar user={user} size="sm" />
        </div>
      </header>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] shadow-2xl">
            {renderSidebarContent(() => setMobileOpen(false))}
          </div>
        </div>
      )}

      {/* Main workspace content */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:pl-64">
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
        <footer className="border-t border-[#E2E8F0] bg-white/80 px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
            <p className="text-xs text-slate-500">
              © {new Date().getFullYear()} TaskFlow Agency. Internal Client Operations Workspace.
            </p>
            <AgencyFooterLinks variant="light" />
          </div>
        </footer>
      </div>
    </div>
  );
}
