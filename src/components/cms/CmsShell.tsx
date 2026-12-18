"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  SlidersHorizontal,
  Wrench,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/cms/actions";

type CmsShellProps = {
  ownerEmail: string;
  liveSiteUrl: string;
  children: React.ReactNode;
};

const NAV_ITEMS = [
  { href: "/", match: ["/cms", "/"], label: "Overview", icon: LayoutDashboard },
  {
    href: "/projects",
    match: ["/cms/projects", "/projects"],
    label: "Projects",
    icon: FolderKanban,
  },
  {
    href: "/skills",
    match: ["/cms/skills", "/skills"],
    label: "Capabilities",
    icon: Wrench,
  },
  {
    href: "/settings",
    match: ["/cms/settings", "/settings"],
    label: "Site Content",
    icon: SlidersHorizontal,
  },
] as const;

function getPageBreadcrumb(pathname: string): string {
  if (pathname.endsWith("/projects")) return "Projects";
  if (pathname.endsWith("/skills")) return "Capabilities";
  if (pathname.endsWith("/settings")) return "Site Content";
  return "Overview";
}

export function CmsShell({ ownerEmail, liveSiteUrl, children }: CmsShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const currentSection = getPageBreadcrumb(pathname);

  const isActive = (matches: readonly string[]) =>
    matches.some((m) => pathname === m);

  return (
    <div className="min-h-screen bg-ink text-white">
      {/* Mobile Drawer Backdrop */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Fixed Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-white/10 bg-surface transition-transform duration-200 ease-out lg:translate-x-0 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="CMS Navigation"
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-6">
          <Link
            href="/"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            Rushday Studio
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation"
            className="grid size-9 cursor-pointer place-items-center text-white/60 hover:text-white lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-6">
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.match);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex min-h-10 items-center gap-3 px-3 text-sm transition-colors whitespace-nowrap ${
                      active
                        ? "bg-white/[0.06] font-medium text-white"
                        : "text-white/65 hover:bg-white/[0.03] hover:text-white"
                    }`}
                  >
                    <Icon
                      size={16}
                      className={active ? "text-accent" : "text-white/45"}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-white/10 p-4">
          <p className="truncate font-mono text-xs text-white/55" title={ownerEmail}>
            {ownerEmail}
          </p>
          <div className="mt-3 flex items-center justify-between gap-2">
            <a
              href={liveSiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 text-xs text-white/70 transition-colors hover:text-white whitespace-nowrap"
            >
              <span>Live site</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 text-xs text-white/60 transition-colors hover:text-accent whitespace-nowrap"
              >
                <LogOut size={13} aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-6 border-b border-white/10 bg-ink/95 px-5 backdrop-blur-sm md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation"
              className="grid size-10 shrink-0 cursor-pointer place-items-center border border-white/10 text-white/80 hover:border-white/25 hover:text-white lg:hidden"
            >
              <Menu size={18} />
            </button>
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
              <Link
                href="/"
                className="text-white/50 transition-colors hover:text-white whitespace-nowrap"
              >
                Studio
              </Link>
              <span className="text-white/25" aria-hidden="true">
                /
              </span>
              <span className="truncate font-medium text-white">
                {currentSection}
              </span>
            </nav>
          </div>

          <a
            href={liveSiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 shrink-0 items-center gap-1.5 border border-white/15 px-3.5 text-xs font-medium text-white/85 transition-colors hover:border-accent hover:text-accent whitespace-nowrap"
          >
            <span>Open rushday.dev</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </header>

        <main className="w-full max-w-[1160px] flex-1 px-5 py-8 md:px-8 md:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
