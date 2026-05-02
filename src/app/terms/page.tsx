import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata = {
  title: "Terms — MarkZero",
  description:
    "Terms of service for MarkZero. Tax document organizer; not a tax advisor, broker-dealer, attorney, or investment advisor.",
};

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main className="max-w-[800px] mx-auto px-6 sm:px-10 py-20 lg:py-32">
        <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)] mb-6 flex items-center gap-3">
          <span className="w-8 h-px bg-[var(--color-sienna)]" />
          Terms of service · Effective 2026-05-02
        </div>
        <h1 className="font-display text-5xl lg:text-6xl tracking-tight leading-[0.98] mb-12">
          The handshake. <em className="text-[var(--color-sienna)]">Plain.</em>
        </h1>

        <div className="space-y-8 text-[15px] text-[var(--color-ink-soft)] leading-relaxed">
          <Section title="What MarkZero is">
            <p>
              MarkZero (&quot;the Service&quot;) is a software tool operated by
              Drumworks for organizing private-stock and angel-investment
              tax documentation. We are not a tax preparer, tax advisor,
              broker-dealer, attorney, registered investment advisor, or
              fiduciary. Use of the Service does not create any professional,
              fiduciary, or attorney-client relationship.
            </p>
          </Section>

          <Section title="Your agreement">
            <p>
              By using the Service you confirm that (a) you are 18 or older,
              (b) you have authority to upload and process the data you enter,
              (c) you will review every classification with a qualified tax
              professional before relying on it in any filing, and (d) you
              accept the disclaimers at{" "}
              <a href="/disclaimer" className="text-[var(--color-ink)] underline underline-offset-2">
                /disclaimer
              </a>
              .
            </p>
          </Section>

          <Section title="What we provide">
            <p>
              Heuristic classification of position health and tax treatment,
              CPA-ready PDF outputs, and document storage. We do not file tax
              returns, execute trades, hold securities, or guarantee tax
              outcomes.
            </p>
          </Section>

          <Section title="Your data">
            <p>
              You retain all rights to data you upload. We process it solely
              to operate the Service. See{" "}
              <a href="/privacy" className="text-[var(--color-ink)] underline underline-offset-2">
                /privacy
              </a>
              {" "}for handling details.
            </p>
          </Section>

          <Section title="Acceptable use">
            <p>
              No reverse-engineering of classifier rules for resale, no
              uploading of third-party PII without authorization, no use of
              the Service for unlawful tax-evasion schemes, and no use as a
              substitute for actual tax advice from a licensed professional.
            </p>
          </Section>

          <Section title="Limitation of liability">
            <p>
              To the maximum extent permitted by law, MarkZero, its operators,
              and its affiliates disclaim all warranties, express or implied,
              and shall not be liable for any indirect, incidental, special,
              consequential, or punitive damages — including any tax positions
              taken in reliance on Service output. Aggregate liability shall
              not exceed the greater of (a) fees you paid in the 12 months
              preceding the claim or (b) US$100.
            </p>
          </Section>

          <Section title="Changes & contact">
            <p>
              We may revise these terms; the &quot;Effective&quot; date will
              update accordingly. Material changes will be emailed to active
              users. Questions: hello@markzero.com.
            </p>
          </Section>
        </div>
      </main>
      <Footer />
    </>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="font-display text-2xl tracking-tight text-[var(--color-ink)] mb-3">
        {title}
      </h2>
      <div>{children}</div>
    </section>
  );
}
