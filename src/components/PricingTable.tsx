import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "./ui/Button";
import { cn } from "@/lib/cn";

const tiers = [
  {
    name: "Free",
    price: "$0",
    cadence: "forever",
    pitch: "The annual classification report.",
    features: [
      "Unlimited portfolio tracking",
      "Manual entry + CSV import",
      "Health classifier (alive · zombie · dying · dead)",
      "Annual portfolio audit report",
      "Email reminder at tax season",
    ],
    cta: { label: "Start free", href: "/sign-up" },
    highlight: false,
  },
  {
    name: "Pro",
    price: "$99",
    cadence: "per year",
    pitch: "The CPA-ready write-off package.",
    features: [
      "Everything in Free",
      "Per-position §165(g) / §1244 / §1202 / §1001 classification",
      "Substantiation evidence pack",
      "Schedule D / Form 8949 line-item PDF",
      "One-click handoff to DivestMe or your CPA",
      "Audit log of every classification",
    ],
    cta: { label: "Join Pro waitlist", href: "/pricing#waitlist" },
    highlight: true,
  },
  {
    name: "Concierge",
    price: "$499",
    cadence: "per year",
    pitch: "Plus annual call with a tax pro.",
    features: [
      "Everything in Pro",
      "Annual 30-min call with partner CPA",
      "White-glove onboarding (your data, your way)",
      "Custom CPA package format",
      "Priority support during tax season",
    ],
    cta: { label: "Request invite", href: "/pricing#waitlist" },
    highlight: false,
  },
];

export function PricingTable() {
  return (
    <section
      id="pricing"
      className="py-24 lg:py-32 border-b border-[var(--color-hairline)]"
    >
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)] mb-6 inline-flex items-center gap-3">
            <span className="w-8 h-px bg-[var(--color-sienna)]" />
            Pricing
            <span className="w-8 h-px bg-[var(--color-sienna)]" />
          </div>
          <h2 className="font-display text-4xl lg:text-5xl tracking-tight leading-[1.05]">
            Free for tracking. <em className="text-[var(--color-sienna)]">$99</em>{" "}
            for the CPA package.
          </h2>
          <p className="text-[15px] text-[var(--color-ink-soft)] mt-6 leading-relaxed">
            One pricing decision: are you building a tax package this year or
            not? If yes, $99 saves your CPA two billable hours. If no, the
            free tier still classifies your whole portfolio.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-px bg-[var(--color-hairline)] border border-[var(--color-hairline)]">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={cn(
                "bg-[var(--color-paper)] p-8 lg:p-10 flex flex-col",
                tier.highlight && "bg-[var(--color-paper-card)] relative"
              )}
            >
              {tier.highlight && (
                <div className="absolute top-0 left-0 right-0 h-1 bg-[var(--color-sienna)]" />
              )}
              <div className="flex items-baseline justify-between mb-2">
                <h3 className="font-display text-2xl tracking-tight">{tier.name}</h3>
                {tier.highlight && (
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-sienna)]">
                    Most angels
                  </span>
                )}
              </div>
              <div className="font-display text-5xl tracking-tight tabular leading-none mb-1">
                {tier.price}
              </div>
              <div className="text-[12px] text-[var(--color-ink-muted)] tabular mb-4">
                {tier.cadence}
              </div>
              <p className="text-[14px] text-[var(--color-ink-soft)] mb-8 leading-snug">
                {tier.pitch}
              </p>

              <ul className="space-y-3 mb-10 flex-1">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-[13px] text-[var(--color-ink-soft)]">
                    <Check className="w-3.5 h-3.5 text-[var(--color-sienna)] mt-1 flex-shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={tier.cta.href}
                className={cn(
                  "block text-center text-[13px] tracking-tight font-medium h-10 inline-flex items-center justify-center px-5 transition-all",
                  tier.highlight
                    ? "bg-[var(--color-sienna)] text-[#FAFAF8] border border-[var(--color-sienna)] hover:bg-[var(--color-ink)] hover:border-[var(--color-ink)]"
                    : "bg-transparent text-[var(--color-ink)] border border-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-[var(--color-paper)]"
                )}
              >
                {tier.cta.label}
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center text-[12px] text-[var(--color-ink-muted)] tabular">
          Stripe billing rolls out at GA. Until then we collect waitlist intent
          and onboard manually. Founder will email you back personally.
        </div>
      </div>
    </section>
  );
}

export function PricingFeatureMatrix() {
  return (
    <Button href="/pricing" variant="ghost">
      Compare features
    </Button>
  );
}
