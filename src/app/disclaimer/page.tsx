import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  DISCLAIMER_FOOTER_LANDING,
  DISCLAIMER_INLINE_CLASSIFICATION,
  DISCLAIMER_PDF_FOOTER,
  DISCLAIMER_EMAIL_FOOTER,
  DISCLAIMER_ONBOARDING_GATE,
} from "@/lib/disclaimers";

export const metadata = {
  title: "Disclaimer — MarkZero",
  description:
    "MarkZero is a software tool for organizing tax documents. Not tax advice. Not a tax preparer, broker-dealer, attorney, or investment advisor.",
};

const sections = [
  {
    label: "Master disclaimer",
    title: "MarkZero is a tool, not an advisor.",
    body: DISCLAIMER_FOOTER_LANDING,
  },
  {
    label: "Inside the app",
    title: "Every classification is heuristic.",
    body: DISCLAIMER_INLINE_CLASSIFICATION,
  },
  {
    label: "Generated PDFs",
    title: "Footer of every output document.",
    body: DISCLAIMER_PDF_FOOTER,
  },
  {
    label: "Email communications",
    title: "Footer of every email we send.",
    body: DISCLAIMER_EMAIL_FOOTER,
  },
  {
    label: "Onboarding consent",
    title: "Click-to-accept on first sign-in.",
    body: DISCLAIMER_ONBOARDING_GATE,
  },
];

export default function DisclaimerPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="pt-20 lg:pt-32 pb-16 border-b border-[var(--color-hairline)] bg-ledger">
          <div className="max-w-[900px] mx-auto px-6 sm:px-10">
            <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)] mb-6 flex items-center gap-3">
              <span className="w-8 h-px bg-[var(--color-sienna)]" />
              Legal · Disclaimers
            </div>
            <h1 className="font-display text-5xl lg:text-6xl tracking-tight leading-[0.98]">
              Not tax advice. <em className="text-[var(--color-sienna)]">In writing.</em>
            </h1>
            <p className="text-[16px] text-[var(--color-ink-soft)] mt-8 leading-relaxed max-w-2xl">
              MarkZero organizes documents. Your CPA and tax counsel make the
              calls that get filed. The five disclaimers below are surfaced
              everywhere we touch your data — landing page, app, PDF, email, and
              onboarding gate.
            </p>
          </div>
        </section>

        <div className="max-w-[900px] mx-auto px-6 sm:px-10 py-16 lg:py-24 space-y-16">
          {sections.map((s, i) => (
            <article key={s.label} className="grid grid-cols-[60px_1fr] gap-6">
              <div className="font-mono text-[12px] text-[var(--color-sienna)] tabular pt-1">
                0{i + 1}
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ink-muted)] mb-2">
                  {s.label}
                </div>
                <h2 className="font-display text-3xl tracking-tight leading-tight mb-4">
                  {s.title}
                </h2>
                <p className="text-[15px] text-[var(--color-ink-soft)] leading-relaxed border-l-2 border-[var(--color-hairline)] pl-5 italic">
                  {s.body}
                </p>
              </div>
            </article>
          ))}

          <div className="hairline-top pt-10 text-[13px] text-[var(--color-ink-muted)] leading-relaxed space-y-4">
            <p>
              <strong className="text-[var(--color-ink-soft)]">Limits.</strong>{" "}
              MarkZero does not execute trades, hold securities, or file tax
              returns. We are not a registered broker-dealer, investment
              adviser, attorney, or CPA. Information presented in the app
              reflects our reading of the Internal Revenue Code, Treasury
              Regulations, and published practitioner guidance as of the date
              shown — and may not reflect subsequent legislative or regulatory
              change.
            </p>
            <p>
              <strong className="text-[var(--color-ink-soft)]">Liability.</strong>{" "}
              MarkZero, its operators, and its affiliates disclaim all
              liability for tax positions taken in reliance on its output.
              You and your tax professional retain sole responsibility for the
              accuracy of any return filed.
            </p>
            <p>
              <strong className="text-[var(--color-ink-soft)]">Contact.</strong>{" "}
              Questions about scope, accuracy, or data handling — hello@markzero.com.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
