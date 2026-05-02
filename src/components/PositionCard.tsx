import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Position } from "@/lib/types";
import { SECURITY_TYPE_LABELS } from "@/lib/types";
import { formatUSD, formatDate, holdingPeriodLabel } from "@/lib/format";
import { HealthBadge } from "./HealthBadge";
import { TaxTreatmentBadge } from "./TaxTreatmentBadge";

interface PositionCardProps {
  position: Position;
}

export function PositionCard({ position }: PositionCardProps) {
  return (
    <Link
      href={`/app/portfolio/${position.id}`}
      className="block group border border-[var(--color-hairline)] bg-[var(--color-paper-card)] p-5 hover:border-[var(--color-ink)] transition-colors"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h3 className="font-display text-xl tracking-tight text-[var(--color-ink)] leading-none">
            {position.companyName}
          </h3>
          <div className="text-[11px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)] mt-1.5">
            {SECURITY_TYPE_LABELS[position.securityType]}
          </div>
        </div>
        <ArrowUpRight className="w-4 h-4 text-[var(--color-ink-muted)] group-hover:text-[var(--color-sienna)] transition-colors flex-shrink-0" />
      </div>

      <div className="flex flex-wrap items-center gap-1.5 mb-4">
        <HealthBadge classification={position.healthClassification} />
        <TaxTreatmentBadge treatment={position.taxTreatment} withTooltip={false} />
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-3 border-t border-[var(--color-hairline-soft)]">
        <div>
          <div className="text-[10px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)] mb-1">
            Cost basis
          </div>
          <div className="font-mono tabular text-[15px] text-[var(--color-ink)]">
            {formatUSD(position.costBasis)}
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)] mb-1">
            Acquired
          </div>
          <div className="font-mono tabular text-[13px] text-[var(--color-ink-soft)]">
            {formatDate(position.acquisitionDate)}
          </div>
          <div className="text-[10px] text-[var(--color-ink-muted)] tabular mt-0.5">
            {holdingPeriodLabel(position.acquisitionDate)}
          </div>
        </div>
      </div>
    </Link>
  );
}
