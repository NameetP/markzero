import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import { Logo } from "@/components/Logo";
import { Check } from "lucide-react";

export const metadata = {
  title: "Create account — MarkZero",
};

const benefits = [
  "Unlimited portfolio tracking — no card on file",
  "Health classifier (alive · zombie · dying · dead)",
  "Annual audit report",
  "Email reminder at tax season",
];

const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export default function SignUpPage() {
  return (
    <div className="min-h-screen grid lg:grid-cols-[1fr_1.1fr]">
      <div className="hidden lg:flex flex-col justify-between bg-[var(--color-ink)] text-[var(--color-paper)] p-12 bg-ledger">
        <Logo href="/" />
        <div className="max-w-md">
          <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-paper)]/60 mb-6 flex items-center gap-3">
            <span className="w-8 h-px bg-[var(--color-sienna)]" />
            Free to start
          </div>
          <h1 className="font-display text-5xl tracking-tight leading-[1.05]">
            Audit your portfolio in under three minutes.
          </h1>
          <ul className="mt-8 space-y-3">
            {benefits.map((b) => (
              <li
                key={b}
                className="flex items-start gap-2.5 text-[14px] text-[var(--color-paper)]/80"
              >
                <Check className="w-3.5 h-3.5 text-[var(--color-sienna)] mt-1 flex-shrink-0" />
                {b}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-[11px] text-[var(--color-paper)]/40 leading-relaxed">
          MarkZero is a tax document organizer, not tax advice. See{" "}
          <Link href="/disclaimer" className="underline underline-offset-2">
            disclaimer
          </Link>
          .
        </p>
      </div>

      <div className="flex items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-12">
            <Logo />
          </div>
          {clerkConfigured ? (
            <SignUp signInUrl="/sign-in" />
          ) : (
            <ConfigNotice />
          )}
        </div>
      </div>
    </div>
  );
}

function ConfigNotice() {
  return (
    <div className="space-y-4">
      <h2 className="font-display text-3xl tracking-tight">Create account</h2>
      <p className="text-[14px] text-[var(--color-ink-muted)] leading-relaxed">
        Auth is not configured in this environment. Set{" "}
        <code className="font-mono text-[12px]">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code>{" "}
        and <code className="font-mono text-[12px]">CLERK_SECRET_KEY</code> in{" "}
        <code className="font-mono text-[12px]">.env.local</code> to enable
        magic-link auth.
      </p>
      <p className="text-[13px] text-[var(--color-ink-muted)]">
        For now,{" "}
        <Link
          href="/app/dashboard"
          className="underline underline-offset-2 text-[var(--color-ink)]"
        >
          continue to the demo dashboard
        </Link>
        .
      </p>
    </div>
  );
}
