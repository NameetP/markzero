"use client";
import * as React from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { Button } from "./ui/Button";
import { ThemeToggle } from "./ThemeToggle";

const navLinks = [
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
  { href: "/disclaimer", label: "Disclaimer" },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[var(--color-paper)]/85 backdrop-blur-md border-b border-[var(--color-hairline)]">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 h-16 flex items-center justify-between">
        <Logo />

        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[13px] tracking-tight text-[var(--color-ink-soft)] hover:text-[var(--color-ink)] transition-colors link-editorial"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <ThemeToggle />
          <Link
            href="/sign-in"
            className="text-[13px] tracking-tight text-[var(--color-ink-soft)] hover:text-[var(--color-ink)] transition-colors"
          >
            Sign in
          </Link>
          <Button href="/app/dashboard" size="sm" variant="primary">
            Audit my portfolio
          </Button>
        </div>

        <button
          className="md:hidden text-[var(--color-ink)]"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--color-hairline)] bg-[var(--color-paper)]">
          <div className="px-6 py-4 space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block text-[15px] text-[var(--color-ink)] py-2"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-[var(--color-hairline)] space-y-3">
              <Link
                href="/sign-in"
                className="block text-[15px] text-[var(--color-ink-soft)] py-2"
              >
                Sign in
              </Link>
              <Button href="/app/dashboard" size="md" className="w-full">
                Audit my portfolio
              </Button>
              <ThemeToggle />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
