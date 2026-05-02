"use client";
import * as React from "react";
import { Check } from "lucide-react";
import { Input } from "./ui/Input";
import { Select } from "./ui/Select";
import { Button } from "./ui/Button";

const planOptions = [
  { value: "PRO", label: "Pro — $99 / yr" },
  { value: "CONCIERGE", label: "Concierge — $499 / yr" },
];

export function WaitlistForm({ id = "waitlist" }: { id?: string }) {
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setSubmitting(true);
    try {
      const payload = {
        email: String(data.get("email") || ""),
        plan: String(data.get("plan") || "PRO"),
        honeypot: data.get("website") || "",
        source: "landing",
      };
      await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch {
      // Endpoint always returns ok:true; on network error we still show success
      // to avoid leaking internal state.
    } finally {
      setSubmitting(false);
      setSubmitted(true);
    }
  };

  return (
    <section
      id={id}
      className="py-24 lg:py-32 bg-[var(--color-ink)] text-[var(--color-paper)]"
    >
      <div className="max-w-[900px] mx-auto px-6 sm:px-10">
        <div className="text-center mb-12">
          <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-paper)]/55 mb-6 inline-flex items-center gap-3">
            <span className="w-8 h-px bg-[var(--color-sienna)]" />
            Join the waitlist
            <span className="w-8 h-px bg-[var(--color-sienna)]" />
          </div>
          <h2 className="font-display text-4xl lg:text-5xl tracking-tight leading-[1.05]">
            Be first when Pro opens for{" "}
            <em className="text-[var(--color-sienna)]">tax season 2027</em>.
          </h2>
          <p className="text-[15px] text-[var(--color-paper)]/70 mt-6 max-w-xl mx-auto leading-relaxed">
            We onboard manually. Founder will email you back personally with an
            invite — usually within 24 hours.
          </p>
        </div>

        {submitted ? (
          <div className="border border-[var(--color-paper)]/20 p-10 text-center bg-[var(--color-paper)]/5">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[var(--color-sienna)] text-[#FAFAF8] mb-4">
              <Check className="w-6 h-6" />
            </div>
            <h3 className="font-display text-2xl tracking-tight mb-2">
              You&apos;re on the list.
            </h3>
            <p className="text-[14px] text-[var(--color-paper)]/70 max-w-md mx-auto">
              Check your inbox in the next few minutes for confirmation. If you
              don&apos;t see it, check spam, then email hello@markzero.com.
            </p>
          </div>
        ) : (
          <form
            onSubmit={onSubmit}
            className="border border-[var(--color-paper)]/15 p-8 lg:p-10 bg-[var(--color-paper)]/5 grid sm:grid-cols-[1.4fr_1fr_auto] gap-4 sm:gap-5 sm:items-end"
          >
            {/* Honeypot — hidden from users */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              className="absolute -left-[9999px] opacity-0"
              aria-hidden="true"
            />
            <div className="dark">
              <Input
                name="email"
                type="email"
                label="Work email"
                placeholder="you@firm.com"
                required
                className="text-[var(--color-paper)] border-[var(--color-paper)]/25 focus:border-[var(--color-paper)] placeholder:text-[var(--color-paper)]/40"
              />
            </div>
            <div className="dark">
              <Select
                name="plan"
                label="Tier"
                options={planOptions}
                defaultValue="PRO"
                className="text-[var(--color-paper)] border-[var(--color-paper)]/25 focus:border-[var(--color-paper)]"
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              className="sm:self-end"
            >
              {submitting ? "Joining…" : "Join waitlist"}
            </Button>
          </form>
        )}

        <p className="text-[11px] text-[var(--color-paper)]/45 text-center mt-6 leading-relaxed max-w-md mx-auto">
          We do not sell email addresses. We do not spam. Confirmation email
          + one note when Pro opens. That&apos;s it.
        </p>
      </div>
    </section>
  );
}
