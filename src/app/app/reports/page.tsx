import { Download, FileText, Bell } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/Button";
import { compactUSD, formatDate } from "@/lib/format";
import { TAX_TREATMENT_LABELS } from "@/lib/types";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { computePortfolioStats } from "@/lib/portfolio-stats";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Reports — MarkZero",
};

export default async function ReportsPage() {
  const user = await getCurrentUser();
  const positions = await prisma.position.findMany({
    where: { userId: user.id, deletedAt: null },
    orderBy: { companyName: "asc" },
  });
  const stats = computePortfolioStats(positions);
  const lossPositions = positions.filter(
    (p) => p.healthClassification === "DEAD" || p.status === "DISPOSED"
  );
  const taxYear = new Date().getFullYear();

  return (
    <>
      <PageHeader
        eyebrow={`Reports · ${taxYear} tax year`}
        title={
          <>
            Hand your CPA a <em className="text-[var(--color-sienna)]">finished package.</em>
          </>
        }
        description="Portfolio rollup PDF and per-position write-off summaries. Schedule D / Form 8949 ready."
      />

      <div className="px-6 sm:px-10 max-w-[1400px] mx-auto py-10 space-y-12">
        <section className="grid lg:grid-cols-[1.2fr_0.8fr] gap-px bg-[var(--color-hairline)] border border-[var(--color-hairline)]">
          <div className="bg-[var(--color-paper-card)] p-8 lg:p-10 bg-ledger">
            <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-3">
              Master rollup
            </div>
            <h2 className="font-display text-4xl tracking-tight leading-tight mb-4">
              Portfolio audit · {taxYear}
            </h2>
            <div className="font-display text-5xl tabular text-[var(--color-sienna)] tracking-tight mb-3 leading-none">
              {compactUSD(stats.estimatedWriteOff)}
            </div>
            <p className="text-[14px] text-[var(--color-ink-soft)] mb-8 max-w-md leading-relaxed">
              Estimated total write-off across {stats.deadCount} dead and{" "}
              {stats.dyingCount} dying positions. Schedule D / Form 8949 ready.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button href="/api/reports/portfolio.pdf" variant="primary">
                <Download className="w-3.5 h-3.5" /> Generate portfolio PDF
              </Button>
            </div>
          </div>

          <div className="bg-[var(--color-paper)] p-8 lg:p-10">
            <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-3">
              Tax-season reminder
            </div>
            <h3 className="font-display text-2xl tracking-tight leading-tight mb-3">
              Get an email on Feb 1, {taxYear + 1}.
            </h3>
            <p className="text-[13px] text-[var(--color-ink-soft)] mb-6 leading-relaxed">
              We&apos;ll re-classify every position and email a fresh portfolio
              audit so your CPA meeting starts with data, not anxiety.
            </p>
            <Button href="/app/settings" variant="secondary" size="sm">
              <Bell className="w-3.5 h-3.5" /> Manage in settings
            </Button>
          </div>
        </section>

        {lossPositions.length > 0 && (
          <section>
            <div className="flex items-baseline justify-between mb-6">
              <div>
                <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-1">
                  Per-position write-offs
                </div>
                <h2 className="font-display text-2xl tracking-tight">
                  {lossPositions.length} position{lossPositions.length === 1 ? "" : "s"} ready to package.
                </h2>
              </div>
            </div>

            <div className="border border-[var(--color-hairline)] divide-y divide-[var(--color-hairline-soft)]">
              {lossPositions.map((p) => (
                <div
                  key={p.id}
                  className="px-5 py-4 grid grid-cols-[1fr_auto_auto_auto] gap-4 items-center"
                >
                  <div>
                    <div className="font-display text-[18px] tracking-tight text-[var(--color-ink)]">
                      {p.companyName}
                    </div>
                    <div className="text-[11px] text-[var(--color-ink-muted)] mt-0.5 tabular">
                      Acquired {formatDate(p.acquisitionDate)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
                      Loss
                    </div>
                    <div className="font-mono tabular text-[14px] text-[var(--color-ink)]">
                      {compactUSD(p.costBasis)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
                      Treatment
                    </div>
                    <div className="text-[12px] text-[var(--color-ink-soft)]">
                      {TAX_TREATMENT_LABELS[p.taxTreatment]}
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" href={`/api/reports/position/${p.id}`}>
                    <FileText className="w-3.5 h-3.5" /> PDF
                  </Button>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="border border-[var(--color-sienna)] bg-[var(--color-paper-card)] p-8 lg:p-10 grid lg:grid-cols-[1fr_auto] gap-6 items-center">
          <div>
            <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-sienna)] mb-2">
              Pro tier · Coming for tax season {taxYear + 1}
            </div>
            <h3 className="font-display text-2xl tracking-tight leading-tight">
              $99/year unlocks Schedule D / Form 8949 line-item exports.
            </h3>
            <p className="text-[14px] text-[var(--color-ink-soft)] mt-2 max-w-2xl leading-relaxed">
              Every PDF includes the rule that fired, the inputs evaluated, and a
              citation to the underlying IRS section — designed for your CPA to
              use as input, not as a substitute.
            </p>
          </div>
          <Button href="/pricing#waitlist" variant="primary">
            Join Pro waitlist
          </Button>
        </section>
      </div>
    </>
  );
}
