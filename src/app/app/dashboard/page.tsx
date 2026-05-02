import Link from "next/link";
import { ArrowUpRight, Plus, Upload } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { PortfolioRollup } from "@/components/PortfolioRollup";
import { PositionCard } from "@/components/PositionCard";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/EmptyState";
import { TAX_TREATMENT_LABELS } from "@/lib/types";
import { compactUSD, formatNumber } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  computePortfolioStats,
  computeTaxTreatmentBreakdown,
} from "@/lib/portfolio-stats";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dashboard — MarkZero",
};

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const positions = await prisma.position.findMany({
    where: { userId: user.id, deletedAt: null },
    orderBy: { updatedAt: "desc" },
  });

  const stats = computePortfolioStats(positions);
  const breakdown = computeTaxTreatmentBreakdown(positions);
  const recent = positions.slice(0, 6);

  if (positions.length === 0) {
    return (
      <>
        <PageHeader
          eyebrow={`Dashboard · ${new Date().getFullYear()} tax year`}
          title="Welcome to MarkZero."
          description="Add your first position or import a CSV to begin the audit. The classifier runs automatically on every save."
          actions={
            <>
              <Button href="/app/portfolio/new" size="sm" variant="secondary">
                <Plus className="w-3.5 h-3.5" /> Add position
              </Button>
              <Button href="/app/portfolio/import" size="sm" variant="primary">
                <Upload className="w-3.5 h-3.5" /> Import CSV
              </Button>
            </>
          }
        />
        <div className="px-6 sm:px-10 max-w-[1400px] mx-auto py-10">
          <EmptyState
            title="No positions yet."
            description="Add a single position manually or upload a CSV exported from Carta or AngelList. Five sections, ~90 seconds per position."
          />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={`Dashboard · ${new Date().getFullYear()} tax year`}
        title={
          <>
            Welcome back. Your portfolio is{" "}
            <em className="text-[var(--color-sienna)]">on watch.</em>
          </>
        }
        description="The classifier ran on every position. Each row links to its full classification trail and the rule that fired."
        actions={
          <>
            <Button href="/app/portfolio/new" size="sm" variant="secondary">
              <Plus className="w-3.5 h-3.5" /> Add position
            </Button>
            <Button href="/app/portfolio/import" size="sm" variant="primary">
              <Upload className="w-3.5 h-3.5" /> Import CSV
            </Button>
          </>
        }
      />

      <div className="px-6 sm:px-10 max-w-[1400px] mx-auto py-10 space-y-12">
        <PortfolioRollup stats={stats} />

        {breakdown.length > 0 && (
          <section>
            <SectionTitle
              label="Tax treatment breakdown"
              sub="Loss positions grouped by classifier output."
            />
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--color-hairline)] border border-[var(--color-hairline)]">
              {breakdown.map((b) => (
                <div
                  key={b.treatment}
                  className="bg-[var(--color-paper)] p-6 hover:bg-[var(--color-paper-card)] transition-colors"
                >
                  <div className="text-[11px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-2">
                    {TAX_TREATMENT_LABELS[b.treatment]}
                  </div>
                  <div className="font-display text-3xl tabular text-[var(--color-ink)] tracking-tight leading-none">
                    {compactUSD(b.totalLoss)}
                  </div>
                  <div className="text-[12px] text-[var(--color-ink-muted)] mt-2 tabular">
                    {formatNumber(b.count)} position{b.count === 1 ? "" : "s"}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section>
          <div className="flex items-baseline justify-between mb-6">
            <SectionTitle
              label="Recent positions"
              sub="Last edited or re-classified."
              noMargin
            />
            <Link
              href="/app/portfolio"
              className="text-[12px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] transition-colors flex items-center gap-1"
            >
              View all <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recent.map((p) => (
              <PositionCard key={p.id} position={p} />
            ))}
          </div>
        </section>

        <section className="border border-[var(--color-hairline)] bg-[var(--color-paper-card)] p-8 lg:p-10 grid lg:grid-cols-[1fr_auto] gap-6 items-center">
          <div>
            <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-sienna)] mb-2">
              Pro tier · Coming for tax season 2027
            </div>
            <h3 className="font-display text-2xl lg:text-3xl tracking-tight leading-tight">
              Generate the CPA-ready PDF package for $99/year.
            </h3>
            <p className="text-[14px] text-[var(--color-ink-soft)] mt-2 max-w-2xl leading-relaxed">
              Per-position write-off summary, substantiation evidence pack, and
              Schedule D / Form 8949 line-item export. One-click handoff to
              DivestMe or your CPA.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button href="/pricing#waitlist" variant="primary">
              Join waitlist
            </Button>
            <Button href="/pricing" variant="ghost">
              Compare tiers
            </Button>
          </div>
        </section>
      </div>
    </>
  );
}

function SectionTitle({
  label,
  sub,
  noMargin = false,
}: {
  label: string;
  sub?: string;
  noMargin?: boolean;
}) {
  return (
    <div className={noMargin ? "" : "mb-6"}>
      <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-1">
        {label}
      </div>
      {sub && <div className="text-[13px] text-[var(--color-ink-soft)]">{sub}</div>}
    </div>
  );
}
