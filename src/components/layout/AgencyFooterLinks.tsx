import Link from "next/link";
import { Instagram, Linkedin, Mail } from "lucide-react";

export const AGENCY_CONTACT = {
  email: "contact@taskflowagency.com",
  linkedinUrl: "https://www.linkedin.com/company/taskflow-agency",
  instagramUrl: "https://www.instagram.com/taskflowagency",
};

export function AgencyFooterLinks({
  variant = "light",
}: {
  variant?: "dark" | "light";
}) {
  const linkClass =
    variant === "dark"
      ? "inline-flex items-center gap-1.5 text-xs text-slate-400 transition-colors hover:text-white"
      : "inline-flex items-center gap-1.5 text-xs text-slate-500 transition-colors hover:text-[#2563EB]";

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <Link href="/about" className={linkClass}>
        About
      </Link>
      <a href={`mailto:${AGENCY_CONTACT.email}`} className={linkClass}>
        <Mail className="h-3.5 w-3.5" />
        <span>Email</span>
      </a>
      <a
        href={AGENCY_CONTACT.linkedinUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
        aria-label="TaskFlow Agency on LinkedIn"
      >
        <Linkedin className="h-3.5 w-3.5" />
        <span>LinkedIn</span>
      </a>
      <a
        href={AGENCY_CONTACT.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
        aria-label="TaskFlow Agency on Instagram"
      >
        <Instagram className="h-3.5 w-3.5" />
        <span>Instagram</span>
      </a>
    </div>
  );
}
