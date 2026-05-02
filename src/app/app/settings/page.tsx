import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { ReminderToggle } from "@/components/ReminderToggle";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Settings — MarkZero",
};

export default async function SettingsPage() {
  const user = await getCurrentUser();
  const planLabel =
    user.plan === "PRO"
      ? "Pro · $99 / yr"
      : user.plan === "CONCIERGE"
      ? "Concierge · $499 / yr"
      : "Free · forever";

  return (
    <>
      <PageHeader
        eyebrow="Settings"
        title="Account, plan, and reminders."
        description="Magic-link auth via Clerk. Annual tax-season reminder is on by default."
      />
      <div className="px-6 sm:px-10 max-w-[1100px] mx-auto py-10 space-y-10">
        <Section
          eyebrow="Plan"
          title={`You are on the ${user.plan === "FREE" ? "Free" : user.plan === "PRO" ? "Pro" : "Concierge"} tier.`}
          right={<Badge tone="neutral" outlined>{planLabel}</Badge>}
        >
          <p className="text-[14px] text-[var(--color-ink-soft)] leading-relaxed mb-6 max-w-2xl">
            Free includes unlimited portfolio tracking and the annual
            classification report. Upgrade to Pro for the CPA-ready PDF
            package, §1244 / §1202 classification, and one-click DivestMe
            handoff.
          </p>
          {user.plan === "FREE" && (
            <div className="flex items-center gap-3">
              <Button href="/pricing#waitlist" variant="primary" size="sm">
                Join Pro waitlist · $99 / yr
              </Button>
              <Button href="/pricing" variant="ghost" size="sm">
                Compare tiers
              </Button>
            </div>
          )}
        </Section>

        <Section eyebrow="Account" title="Email & access">
          <div className="grid md:grid-cols-2 gap-6 max-w-xl">
            <Input
              name="email"
              label="Email"
              defaultValue={user.email}
              disabled
            />
            <Input
              name="firm"
              label="Firm or fund (optional)"
              placeholder="Solo angel"
              disabled
            />
          </div>
          <p className="text-[11px] text-[var(--color-ink-muted)] mt-4">
            Account changes route through Clerk magic link.
          </p>
        </Section>

        <Section eyebrow="Reminders" title="Tax-season nudge">
          <ReminderToggle defaultOn={user.taxReminderOptIn} />
        </Section>

        <Section eyebrow="Your data" title="Export or delete">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              href="/api/reports/portfolio.pdf"
              variant="ghost"
              size="sm"
            >
              Download annual rollup PDF
            </Button>
            <span className="text-[var(--color-ink-muted)] mx-2">·</span>
            <Button variant="ghost" size="sm" disabled>
              Delete account
            </Button>
          </div>
          <p className="text-[11px] text-[var(--color-ink-muted)] mt-4 max-w-xl">
            CSV export and account deletion ship with v2 alongside Stripe.
          </p>
        </Section>
      </div>
    </>
  );
}

function Section({
  eyebrow,
  title,
  right,
  children,
}: {
  eyebrow: string;
  title: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="border border-[var(--color-hairline)] bg-[var(--color-paper-card)] p-8 lg:p-10">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-1">
            {eyebrow}
          </div>
          <h2 className="font-display text-2xl tracking-tight">{title}</h2>
        </div>
        {right}
      </div>
      <div>{children}</div>
    </section>
  );
}
