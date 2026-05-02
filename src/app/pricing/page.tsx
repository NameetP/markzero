import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PricingTable } from "@/components/PricingTable";
import { FAQ } from "@/components/FAQ";
import { WaitlistForm } from "@/components/WaitlistForm";

export const metadata = {
  title: "Pricing — MarkZero",
  description:
    "Free for portfolio tracking. $99/year for the CPA-ready write-off package. $499/year for concierge with annual tax-pro consultation.",
};

export default function PricingPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="pt-20 lg:pt-32 pb-12 border-b border-[var(--color-hairline)]">
          <div className="max-w-[1200px] mx-auto px-6 sm:px-10 text-center">
            <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)] mb-6 inline-flex items-center gap-3">
              <span className="w-8 h-px bg-[var(--color-sienna)]" />
              Pricing
              <span className="w-8 h-px bg-[var(--color-sienna)]" />
            </div>
            <h1 className="font-display text-5xl lg:text-7xl tracking-tight leading-[0.98]">
              Free to track. $99 to package.
            </h1>
            <p className="text-[16px] text-[var(--color-ink-soft)] mt-8 max-w-2xl mx-auto leading-relaxed">
              Three tiers. One pricing decision: are you building a tax package
              this season, or just tracking your portfolio? The free tier
              covers most angels until February.
            </p>
          </div>
        </section>
        <PricingTable />
        <FAQ />
        <WaitlistForm />
      </main>
      <Footer />
    </>
  );
}
