import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FAQ } from "@/components/FAQ";
import { WaitlistForm } from "@/components/WaitlistForm";

export const metadata = {
  title: "FAQ — MarkZero",
  description:
    "Plain-English answers on §165(g), §1244, §1202 QSBS, §1001 — and how MarkZero relates to DivestMe, Carta, and AngelList.",
};

export default function FAQPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="pt-20 lg:pt-32 pb-12 border-b border-[var(--color-hairline)]">
          <div className="max-w-[1200px] mx-auto px-6 sm:px-10 text-center">
            <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)] mb-6 inline-flex items-center gap-3">
              <span className="w-8 h-px bg-[var(--color-sienna)]" />
              Frequently asked
              <span className="w-8 h-px bg-[var(--color-sienna)]" />
            </div>
            <h1 className="font-display text-5xl lg:text-7xl tracking-tight leading-[0.98]">
              Specifics over adjectives.
            </h1>
            <p className="text-[16px] text-[var(--color-ink-soft)] mt-8 max-w-2xl mx-auto leading-relaxed">
              The §1244 cap is $50K solo, $100K joint. QSBS post-OBBBA is
              50/75/100% at 3/4/5 years. The 7-year SOL applies to worthless
              securities under §6511(d)(1). We will not say &quot;tax
              optimization.&quot;
            </p>
          </div>
        </section>
        <FAQ />
        <WaitlistForm />
      </main>
      <Footer />
    </>
  );
}
