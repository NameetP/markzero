"use client";
import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Briefcase, FileBarChart, Settings, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { DisclaimerBanner } from "./DisclaimerBanner";
import { cn } from "@/lib/cn";

const navItems = [
  { href: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/portfolio", label: "Portfolio", icon: Briefcase },
  { href: "/app/reports", label: "Reports", icon: FileBarChart },
  { href: "/app/settings", label: "Settings", icon: Settings },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      <DisclaimerBanner />

      {/* Mobile top bar */}
      <header className="md:hidden border-b border-[var(--color-hairline)] flex items-center justify-between px-5 h-14 bg-[var(--color-paper)]">
        <Logo />
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button onClick={() => setMobileOpen(!mobileOpen)} aria-label="Open menu">
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      <div className="flex-1 grid md:grid-cols-[240px_1fr]">
        {/* Sidebar — desktop */}
        <aside className="hidden md:flex flex-col border-r border-[var(--color-hairline)] bg-[var(--color-paper)] sticky top-0 h-screen">
          <div className="px-6 py-6 border-b border-[var(--color-hairline)]">
            <Logo />
          </div>

          <nav className="flex-1 py-6">
            <div className="px-6 mb-3 text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
              Workspace
            </div>
            {navItems.map((item) => {
              const active = pathname?.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-6 py-2 text-[14px] tracking-tight border-l-2 transition-all",
                    active
                      ? "border-[var(--color-sienna)] text-[var(--color-ink)] bg-[var(--color-paper-card)]"
                      : "border-transparent text-[var(--color-ink-soft)] hover:text-[var(--color-ink)]"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="px-6 py-5 border-t border-[var(--color-hairline)] flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                Plan
              </div>
              <div className="text-[13px] text-[var(--color-ink)] mt-0.5">Free</div>
            </div>
            <ThemeToggle />
          </div>
        </aside>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden absolute top-[58px] left-0 right-0 z-40 bg-[var(--color-paper)] border-b border-[var(--color-hairline)] py-3">
            {navItems.map((item) => {
              const active = pathname?.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-6 py-3 text-[15px]",
                    active
                      ? "text-[var(--color-ink)] bg-[var(--color-paper-card)]"
                      : "text-[var(--color-ink-soft)]"
                  )}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        )}

        {/* Main content */}
        <main className="min-h-screen">{children}</main>
      </div>
    </div>
  );
}
