import { Upload, Microscope, FileCheck } from "lucide-react";

const steps = [
  {
    num: "01",
    icon: Upload,
    label: "Ingest",
    title: "Drop your portfolio.",
    body: "CSV from Carta or AngelList Quant — or build it manually. We accept any format with company, cost basis, and acquisition date. 500 rows in 30 seconds.",
    detail: "Generic CSV · Carta · AngelList",
  },
  {
    num: "02",
    icon: Microscope,
    label: "Classify",
    title: "Two classifiers run on every position.",
    body: "Health: alive · zombie · dying · dead — based on funding recency, founder activity, website status, and bankruptcy signals. Tax: §165(g), §1244, §1202 QSBS, §1001 — based on security type, holding period, and substantiation.",
    detail: "Rule-based · audit trail per position",
  },
  {
    num: "03",
    icon: FileCheck,
    label: "Package",
    title: "Hand the PDF to your CPA.",
    body: "Per-position write-off summary with cost basis, holding period, classification rationale, supporting evidence, and the rule that fired. Portfolio rollup grouped by tax treatment. Ready for Schedule D and Form 8949.",
    detail: "PDF · Schedule D · Form 8949",
  },
];

export function SolutionSection() {
  return (
    <section className="py-24 lg:py-32 border-b border-[var(--color-hairline)] bg-[var(--color-paper-card)]">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10">
        <div className="text-center mb-16">
          <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)] mb-6 inline-flex items-center gap-3">
            <span className="w-8 h-px bg-[var(--color-sienna)]" />
            How it works
            <span className="w-8 h-px bg-[var(--color-sienna)]" />
          </div>
          <h2 className="font-display text-4xl lg:text-5xl tracking-tight leading-[1.05] max-w-3xl mx-auto">
            Ingest. Classify. Package. <em className="text-[var(--color-sienna)]">Three steps.</em>
          </h2>
          <p className="text-[15px] text-[var(--color-ink-soft)] mt-6 max-w-2xl mx-auto leading-relaxed">
            No trading, no holding securities, no filing on your behalf. We
            organize the documents so your CPA does better work in less time.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-px bg-[var(--color-hairline)] border border-[var(--color-hairline)]">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="bg-[var(--color-paper)] p-8 lg:p-10 group"
              >
                <div className="flex items-baseline justify-between mb-8">
                  <span className="font-mono text-[12px] tabular text-[var(--color-sienna)] tracking-tight">
                    Step {step.num}
                  </span>
                  <Icon className="w-5 h-5 text-[var(--color-ink-muted)] group-hover:text-[var(--color-sienna)] transition-colors" />
                </div>
                <div className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ink-muted)] mb-3">
                  {step.label}
                </div>
                <h3 className="font-display text-[28px] tracking-tight leading-[1.1] mb-4">
                  {step.title}
                </h3>
                <p className="text-[14px] text-[var(--color-ink-soft)] leading-relaxed mb-6">
                  {step.body}
                </p>
                <div className="text-[11px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] pt-4 border-t border-[var(--color-hairline-soft)]">
                  {step.detail}
                </div>
              </div>
            );
          })}
        </div>

        {/* Anti-positioning row */}
        <div className="mt-16 grid md:grid-cols-2 gap-8 lg:gap-12 max-w-4xl mx-auto">
          <div>
            <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-3">
              We are not
            </div>
            <ul className="space-y-2.5 text-[14px] text-[var(--color-ink-soft)]">
              <li>· A broker-dealer or trading platform.</li>
              <li>· A tax preparer or CPA firm.</li>
              <li>· Holding securities on your behalf.</li>
              <li>· Filing returns or guaranteeing outcomes.</li>
            </ul>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-3">
              We are
            </div>
            <ul className="space-y-2.5 text-[14px] text-[var(--color-ink-soft)]">
              <li>· The portfolio intelligence layer above DivestMe and ET Brutus.</li>
              <li>· A document organizer for tax season.</li>
              <li>· The annual checkup so your CPA gets a clean handoff.</li>
              <li>· Built by an angel for angels — Drumworks.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
