import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata = {
  title: "Privacy — MarkZero",
  description:
    "How MarkZero handles your portfolio data. Hosted on Hetzner. Auth via Clerk. No data sold or shared with third parties.",
};

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="max-w-[800px] mx-auto px-6 sm:px-10 py-20 lg:py-32">
        <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)] mb-6 flex items-center gap-3">
          <span className="w-8 h-px bg-[var(--color-sienna)]" />
          Privacy policy · Effective 2026-05-02
        </div>
        <h1 className="font-display text-5xl lg:text-6xl tracking-tight leading-[0.98] mb-12">
          Your portfolio data is yours.
        </h1>

        <div className="prose prose-neutral max-w-none space-y-8 text-[15px] text-[var(--color-ink-soft)] leading-relaxed">
          <Section title="What we collect">
            <p>
              Email (via Clerk magic link), the position records you upload or
              create (company name, security type, cost basis, dates, status,
              notes), files you upload as substantiation evidence (e.g.
              dissolution certificates), and basic operational metadata
              (timestamps, hashed IP for rate-limiting).
            </p>
            <p>
              We do not collect SSN, bank account numbers, brokerage
              credentials, or government-ID documents. We do not need them to
              do our job.
            </p>
          </Section>

          <Section title="What we do with it">
            <p>
              Run the health and tax classifiers on your positions. Generate
              CPA-ready PDFs. Send the email reminders you opted into. That is
              the entire list.
            </p>
            <p>
              We do not sell or share your data with third parties. We do not
              feed your portfolio into any training corpus. We do not provide
              your data to brokerages, list providers, or marketing partners.
            </p>
          </Section>

          <Section title="Where it lives">
            <p>
              SQLite database at MVP, Postgres at v2. Hosted on Hetzner
              (Germany). Daily encrypted backup. Auth handled by Clerk
              (us-east-1). Email by Resend.
            </p>
          </Section>

          <Section title="Your controls">
            <p>
              Export everything to CSV at any time from{" "}
              <code className="font-mono text-[13px] text-[var(--color-ink)]">/app/settings</code>.
              Request deletion at hello@markzero.com — we delete within 30
              days. We retain anonymized audit logs (no PII) for 12 months for
              security forensics.
            </p>
          </Section>

          <Section title="Cookies & analytics">
            <p>
              Self-hosted Umami (no third-party cookies, no ad-network
              fingerprinting) and Clerk session cookies. We do not use Google
              Analytics, Facebook Pixel, or similar trackers.
            </p>
          </Section>

          <Section title="Contact">
            <p>
              hello@markzero.com — same human, usually within 24 hours.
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
      <div className="space-y-3">{children}</div>
    </section>
  );
}
