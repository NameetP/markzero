import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import { Logo } from "@/components/Logo";

export const metadata = {
  title: "Sign in — MarkZero",
};

const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export default function SignInPage() {
  return (
    <div className="min-h-screen grid lg:grid-cols-[1fr_1.1fr]">
      {/* Left — brand column */}
      <div className="hidden lg:flex flex-col justify-between bg-[var(--color-ink)] text-[var(--color-paper)] p-12 bg-ledger">
        <Logo href="/" />
        <div className="max-w-md">
          <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-paper)]/60 mb-6 flex items-center gap-3">
            <span className="w-8 h-px bg-[var(--color-sienna)]" />
            For active angels
          </div>
          <h1 className="font-display text-5xl tracking-tight leading-[1.05]">
            Welcome back. Your portfolio is one click away.
          </h1>
          <p className="text-[15px] text-[var(--color-paper)]/65 mt-6 leading-relaxed">
            We will email you a magic link. No password. No 2FA hoops. The
            session lives for 30 days and you can revoke it from settings.
          </p>
        </div>
        <p className="text-[11px] text-[var(--color-paper)]/40 leading-relaxed">
          MarkZero is a software tool for organizing tax documents — not tax
          advice. See{" "}
          <Link href="/disclaimer" className="underline underline-offset-2">
            disclaimer
          </Link>
          .
        </p>
      </div>

      {/* Right — sign-in form */}
      <div className="flex items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-12">
            <Logo />
          </div>
          {clerkConfigured ? (
            <SignIn signUpUrl="/sign-up" />
          ) : (
            <ConfigNotice mode="sign-in" />
          )}
        </div>
      </div>
    </div>
  );
}

function ConfigNotice({ mode }: { mode: "sign-in" | "sign-up" }) {
  return (
    <div className="space-y-4">
      <h2 className="font-display text-3xl tracking-tight">
        {mode === "sign-in" ? "Sign in" : "Create account"}
      </h2>
      <p className="text-[14px] text-[var(--color-ink-muted)] leading-relaxed">
        Auth is not configured in this environment. Set{" "}
        <code className="font-mono text-[12px]">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code>{" "}
        and <code className="font-mono text-[12px]">CLERK_SECRET_KEY</code> in{" "}
        <code className="font-mono text-[12px]">.env.local</code> to enable
        magic-link auth.
      </p>
      <p className="text-[13px] text-[var(--color-ink-muted)]">
        For now,{" "}
        <Link href="/app/dashboard" className="underline underline-offset-2 text-[var(--color-ink)]">
          continue to the demo dashboard
        </Link>
        .
      </p>
    </div>
  );
}
