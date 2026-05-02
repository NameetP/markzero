"use client";
import * as React from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";

interface FAQItem {
  q: string;
  a: React.ReactNode;
}

const items: FAQItem[] = [
  {
    q: "Is this tax advice?",
    a: (
      <>
        <p>
          No. MarkZero is a software tool for organizing tax documents. We are
          not a CPA, EA, or attorney. Every classification is a heuristic
          suggestion you and your tax professional should review before filing.
          We do not file returns or guarantee tax outcomes.
        </p>
      </>
    ),
  },
  {
    q: "What is §165(g) and when does it apply?",
    a: (
      <>
        <p>
          §165(g)(1) is the worthless-securities provision. It produces a capital
          loss, deemed sold for $0 on the last day of the tax year, when a
          security becomes wholly worthless during that year. Substantiation
          requires an identifiable event — Ch. 7 petition, Cert. of Dissolution,
          ABC trustee letter, abandonment letter, or a 409A at $0 with board
          minutes confirming insolvency.
        </p>
        <p className="mt-2 text-[var(--color-ink-muted)]">
          §165(g)(3) — the corporate ordinary-loss path — is not available to
          individual angels. Internet content routinely conflates the two; we do
          not.
        </p>
      </>
    ),
  },
  {
    q: "What is §1244 and how does it save me money?",
    a: (
      <>
        <p>
          §1244 lets you treat up to $50K of loss ($100K joint) on qualifying
          small-business stock as ordinary loss instead of capital loss. The
          savings come from the higher marginal rate on ordinary income
          relative to the $3K-per-year capital-loss cap.
        </p>
        <p className="mt-2 text-[var(--color-ink-muted)]">
          Eligibility: original-issuance (you wired direct to the company),
          C-corp at issuance, aggregate paid-in capital ≤ $1M at issuance,
          continuous holding by you (or a partnership in which you were partner
          at issuance and at loss). Excess above the cap rides as capital loss.
        </p>
      </>
    ),
  },
  {
    q: "What about §1202 QSBS?",
    a: (
      <>
        <p>
          §1202 is a gain provision, not a loss provision. We surface it because
          a position you are about to write off may be QSBS-eligible — meaning
          any future positive event (acquihire, IP payout, secondary) produces
          tax-free gain that dwarfs the loss you would book today. Casually
          disposing of QSBS-eligible stock for $1 is one of the most expensive
          mistakes angels make.
        </p>
        <p className="mt-2 text-[var(--color-ink-muted)]">
          The 2025 OBBBA expanded §1202 — 50%/75%/100% exclusion at 3/4/5-year
          marks for stock issued after 2025-07-04, with a $15M per-issuer cap and
          $75M gross-assets cap. We track these tiers in the classifier.
        </p>
      </>
    ),
  },
  {
    q: "How is this different from DivestMe or ET Brutus?",
    a: (
      <>
        <p>
          Different layer. DivestMe (and the older ET Brutus) execute the $1
          sale — a §1001 disposition that produces a clean capital loss with
          audit-defensible substantiation. They are CPA-channel and operate one
          asset at a time.
        </p>
        <p className="mt-2 text-[var(--color-ink-muted)]">
          MarkZero is the analytics layer above them. We tell you which 12 of
          your 60 positions to dispose of and why, and which ones to leave alone
          because they are QSBS-eligible. We hand off the disposition to
          DivestMe (or your CPA) for execution. Different layer; partnership
          candidate, not competitor.
        </p>
      </>
    ),
  },
  {
    q: "How is this different from Carta or AngelList?",
    a: (
      <>
        <p>
          Carta and AngelList track positions. They do not classify health, do
          not classify tax treatment, and do not produce a write-off package.
          They serve the company side of the cap table; we serve the investor
          side.
        </p>
      </>
    ),
  },
  {
    q: "What does the classifier actually do?",
    a: (
      <>
        <p>
          Two pure functions, both rule-based in v1. The health classifier
          reads bankruptcy flag, dead-on date, website status, founder activity,
          and last-funding date — and returns alive · zombie · dying · dead with
          a confidence score and the rule that fired. The tax classifier reads
          security type, holding period, status, dissolution evidence, and
          self-asserted §1244/§1202 flags — and returns §165(g), §1244, §1202
          QSBS, §1001, or manual review.
        </p>
        <p className="mt-2 text-[var(--color-ink-muted)]">
          Every run persists an audit trail with the exact inputs and the rule
          name. Classifiers will move to LLM-assisted in v2 — the rule-based
          path stays as the safety floor.
        </p>
      </>
    ),
  },
  {
    q: "What are SAFE and convertible-note edge cases?",
    a: (
      <>
        <p>
          Both are tricky. There is no binding IRS guidance on SAFEs.
          Practitioners typically treat them as equity-like under §165(g)(2),
          which gives a capital loss on worthlessness. §1244 does not apply to
          SAFEs or notes pre-conversion. §1202 holding period starts at
          conversion, not at SAFE/note purchase.
        </p>
        <p className="mt-2 text-[var(--color-ink-muted)]">
          For convertible notes that never convert, §166 non-business bad debt
          is an alternative — short-term capital loss for individuals. We surface
          these as &quot;manual review&quot; and document them so your CPA can decide.
        </p>
      </>
    ),
  },
  {
    q: "What if I get audited?",
    a: (
      <>
        <p>
          The MarkZero PDF includes the rule that fired, the inputs evaluated,
          the reasoning, and a citation to the underlying IRS section. It is
          designed for your CPA to use as input — not as the filing itself.
          Audit defense rests on the substantiation evidence you uploaded
          (bankruptcy petition, dissolution cert, sale documents) and on your
          CPA&apos;s judgment, not on our classifier output.
        </p>
        <p className="mt-2 text-[var(--color-ink-muted)]">
          §6511(d)(1) gives you a 7-year statute of limitations for amending
          worthless-security claims, in case the year of worthlessness is
          litigated.
        </p>
      </>
    ),
  },
  {
    q: "What does the data look like and where does it live?",
    a: (
      <>
        <p>
          SQLite at MVP, Postgres at v2. Hosted on Hetzner with daily backup.
          Your data is yours — export to CSV any time. No data is shared with
          third parties; we do not sell to brokerages or list providers. Auth
          via Clerk (magic link, no passwords). End-of-life data deleted on
          request within 30 days.
        </p>
      </>
    ),
  },
  {
    q: "Who is the founder?",
    a: (
      <>
        <p>
          Nameet — solo founder, Drumworks. Built MarkZero because I was the
          target user: small angel portfolio, tax season, 35 rows in a sheet,
          guilt-tinged Saturday in February. Reach me at hello@markzero.com.
        </p>
      </>
    ),
  },
  {
    q: "Will there be a Stripe paywall?",
    a: (
      <>
        <p>
          Yes — at GA. Until then we collect waitlist intent for Pro ($99/yr)
          and Concierge ($499/yr) and onboard manually so we can talk to every
          early customer. Free tier is no-strings.
        </p>
      </>
    ),
  },
];

export function FAQ() {
  const [open, setOpen] = React.useState<number | null>(0);

  return (
    <section id="faq" className="py-24 lg:py-32 border-b border-[var(--color-hairline)]">
      <div className="max-w-[1200px] mx-auto px-6 sm:px-10">
        <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-12 lg:gap-20 items-start">
          <div className="lg:sticky lg:top-32">
            <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)] mb-6 flex items-center gap-3">
              <span className="w-8 h-px bg-[var(--color-sienna)]" />
              Frequently asked
            </div>
            <h2 className="font-display text-4xl lg:text-5xl tracking-tight leading-[1.05]">
              Plain-English answers on the actual tax mechanics.
            </h2>
            <p className="text-[15px] text-[var(--color-ink-soft)] mt-6 leading-relaxed max-w-md">
              Specifics are credibility. We will not say &quot;tax optimization&quot; when
              we can say &quot;ordinary loss up to $50K under §1244.&quot;
            </p>
          </div>

          <ul className="divide-y divide-[var(--color-hairline)]">
            {items.map((item, i) => {
              const isOpen = open === i;
              return (
                <li key={item.q}>
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="w-full text-left py-5 flex items-start justify-between gap-6 group"
                    aria-expanded={isOpen}
                  >
                    <span className="font-display text-[20px] tracking-tight leading-snug text-[var(--color-ink)] group-hover:text-[var(--color-sienna)] transition-colors">
                      {item.q}
                    </span>
                    <Plus
                      className={cn(
                        "w-4 h-4 mt-2 flex-shrink-0 transition-transform duration-200 text-[var(--color-ink-muted)]",
                        isOpen && "rotate-45"
                      )}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-6 pr-10 text-[14px] text-[var(--color-ink-soft)] leading-relaxed space-y-2">
                      {item.a}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
