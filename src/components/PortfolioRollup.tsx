import { compactUSD, formatNumber } from "@/lib/format";
import type { PortfolioStats } from "@/lib/types";
import { KPICard } from "./KPICard";

interface Props {
  stats: PortfolioStats;
}

export function PortfolioRollup({ stats }: Props) {
  // Compute bar heights for the health distribution chart
  const buckets = [
    { label: "Alive", value: stats.aliveCount, tone: "var(--color-emerald-ink)" },
    { label: "Zombie", value: stats.zombieCount, tone: "var(--color-zinc-ink)" },
    { label: "Dying", value: stats.dyingCount, tone: "var(--color-amber-ink)" },
    { label: "Dead", value: stats.deadCount, tone: "var(--color-sienna)" },
  ];
  const max = Math.max(...buckets.map((b) => b.value), 1);

  return (
    <div className="border border-[var(--color-hairline)] bg-[var(--color-paper-card)]">
      <div className="grid lg:grid-cols-[1.1fr_0.9fr] divide-y lg:divide-y-0 lg:divide-x divide-[var(--color-hairline)]">
        {/* KPI column */}
        <div className="p-8 sm:p-10 space-y-8">
          <div>
            <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-2">
              Portfolio audit · {new Date().getFullYear()} tax year
            </div>
            <h2 className="font-display text-4xl sm:text-5xl tracking-tight leading-[1.05]">
              {formatNumber(stats.totalPositions)} positions.{" "}
              <span className="text-[var(--color-sienna)]">
                {compactUSD(stats.estimatedWriteOff)}
              </span>{" "}
              in unrealized losses.
            </h2>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <KPICard
              label="Cost basis"
              value={compactUSD(stats.totalCostBasis)}
              sub="across all positions"
            />
            <KPICard
              label="Est. write-off"
              value={compactUSD(stats.estimatedWriteOff)}
              sub={`${stats.deadCount} dead, ${stats.dyingCount} dying`}
              highlight
            />
            <KPICard
              label="QSBS-eligible"
              value={formatNumber(stats.qsbsEligibleCount)}
              sub="hold — do not write off"
            />
          </div>
        </div>

        {/* Health chart column */}
        <div className="p-8 sm:p-10">
          <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-6">
            Health distribution
          </div>
          <div className="space-y-5">
            {buckets.map((b) => {
              const pct = (b.value / max) * 100;
              const sharePct =
                stats.totalPositions > 0
                  ? Math.round((b.value / stats.totalPositions) * 100)
                  : 0;
              return (
                <div key={b.label}>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <span className="text-[12px] text-[var(--color-ink-soft)]">
                      {b.label}
                    </span>
                    <span className="text-[12px] tabular text-[var(--color-ink-muted)]">
                      {b.value} <span className="text-[10px]">/ {sharePct}%</span>
                    </span>
                  </div>
                  <div className="h-1.5 bg-[var(--color-hairline)] relative">
                    <div
                      className="absolute inset-y-0 left-0"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: b.tone,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-[var(--color-hairline)] text-[11px] text-[var(--color-ink-muted)] leading-relaxed">
            Health classifier evaluated {stats.totalPositions} positions on{" "}
            {new Date().toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
            . Reasoning available on each position.
          </div>
        </div>
      </div>
    </div>
  );
}
