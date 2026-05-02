"use client";
import * as React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Position, HealthClassification, TaxTreatment } from "@/lib/types";
import { SECURITY_TYPE_LABELS } from "@/lib/types";
import { formatUSD, formatDate, holdingPeriodLabel } from "@/lib/format";
import { HealthBadge } from "./HealthBadge";
import { TaxTreatmentBadge } from "./TaxTreatmentBadge";
import { PositionCard } from "./PositionCard";
import { cn } from "@/lib/cn";

interface PositionTableProps {
  positions: Position[];
}

const HEALTH_FILTERS: Array<{ key: HealthClassification | "ALL"; label: string }> = [
  { key: "ALL", label: "All" },
  { key: "ALIVE", label: "Alive" },
  { key: "ZOMBIE", label: "Zombie" },
  { key: "DYING", label: "Dying" },
  { key: "DEAD", label: "Dead" },
];

const TAX_FILTERS: Array<{ key: TaxTreatment | "ALL"; label: string }> = [
  { key: "ALL", label: "All treatments" },
  { key: "SECTION_165G", label: "§165(g)" },
  { key: "SECTION_1244", label: "§1244" },
  { key: "SECTION_1202_QSBS", label: "§1202 QSBS" },
  { key: "SECTION_1001", label: "§1001" },
  { key: "MANUAL_REVIEW", label: "Manual review" },
];

export function PositionTable({ positions }: PositionTableProps) {
  const [healthFilter, setHealthFilter] = React.useState<HealthClassification | "ALL">("ALL");
  const [taxFilter, setTaxFilter] = React.useState<TaxTreatment | "ALL">("ALL");

  const filtered = positions.filter((p) => {
    if (healthFilter !== "ALL" && p.healthClassification !== healthFilter) return false;
    if (taxFilter !== "ALL" && p.taxTreatment !== taxFilter) return false;
    return true;
  });

  return (
    <div>
      {/* Filters */}
      <div className="border-b border-[var(--color-hairline)] pb-4 mb-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mr-2">
            Health
          </span>
          {HEALTH_FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setHealthFilter(f.key)}
              className={cn(
                "text-[12px] tracking-tight px-2 py-0.5 border transition-all",
                healthFilter === f.key
                  ? "bg-[var(--color-ink)] text-[var(--color-paper)] border-[var(--color-ink)]"
                  : "bg-transparent text-[var(--color-ink-soft)] border-[var(--color-hairline)] hover:border-[var(--color-ink)]"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mr-2">
            Tax
          </span>
          {TAX_FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setTaxFilter(f.key)}
              className={cn(
                "text-[12px] tracking-tight px-2 py-0.5 border transition-all",
                taxFilter === f.key
                  ? "bg-[var(--color-ink)] text-[var(--color-paper)] border-[var(--color-ink)]"
                  : "bg-transparent text-[var(--color-ink-soft)] border-[var(--color-hairline)] hover:border-[var(--color-ink)]"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] tabular text-[var(--color-ink-muted)] ml-auto">
          {filtered.length} of {positions.length} shown
        </span>
      </div>

      {/* Mobile: card list */}
      <div className="md:hidden grid gap-3">
        {filtered.map((p) => (
          <PositionCard key={p.id} position={p} />
        ))}
      </div>

      {/* Desktop: table */}
      <div className="hidden md:block">
        <table className="w-full">
          <thead>
            <tr className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] border-b border-[var(--color-hairline)]">
              <th className="text-left font-normal py-3 pr-4">Company</th>
              <th className="text-left font-normal py-3 pr-4">Type</th>
              <th className="text-left font-normal py-3 pr-4">Acquired</th>
              <th className="text-left font-normal py-3 pr-4">Holding period</th>
              <th className="text-right font-normal py-3 pr-4">Cost basis</th>
              <th className="text-left font-normal py-3 pr-4">Health</th>
              <th className="text-left font-normal py-3 pr-4">Treatment</th>
              <th className="w-8" aria-label="actions"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr
                key={p.id}
                className="border-b border-[var(--color-hairline-soft)] hover:bg-[var(--color-paper-card)] transition-colors"
              >
                <td className="py-4 pr-4">
                  <Link
                    href={`/app/portfolio/${p.id}`}
                    className="font-display text-[17px] text-[var(--color-ink)] tracking-tight hover:text-[var(--color-sienna)] transition-colors"
                  >
                    {p.companyName}
                  </Link>
                </td>
                <td className="py-4 pr-4 text-[12px] text-[var(--color-ink-soft)]">
                  {SECURITY_TYPE_LABELS[p.securityType]}
                </td>
                <td className="py-4 pr-4 font-mono tabular text-[12px] text-[var(--color-ink-soft)]">
                  {formatDate(p.acquisitionDate)}
                </td>
                <td className="py-4 pr-4 font-mono tabular text-[12px] text-[var(--color-ink-muted)]">
                  {holdingPeriodLabel(p.acquisitionDate)}
                </td>
                <td className="py-4 pr-4 text-right font-mono tabular text-[14px] text-[var(--color-ink)]">
                  {formatUSD(p.costBasis)}
                </td>
                <td className="py-4 pr-4">
                  <HealthBadge classification={p.healthClassification} />
                </td>
                <td className="py-4 pr-4">
                  <TaxTreatmentBadge treatment={p.taxTreatment} withTooltip={false} />
                </td>
                <td className="py-4">
                  <Link
                    href={`/app/portfolio/${p.id}`}
                    aria-label={`Open ${p.companyName}`}
                    className="text-[var(--color-ink-muted)] hover:text-[var(--color-sienna)] transition-colors"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filtered.length === 0 && (
        <div className="border border-dashed border-[var(--color-hairline)] py-12 text-center text-sm text-[var(--color-ink-muted)] mt-4">
          No positions match the current filters.
        </div>
      )}
    </div>
  );
}
