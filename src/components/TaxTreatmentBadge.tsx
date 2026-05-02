import { Badge } from "./ui/Badge";
import { Tooltip } from "./ui/Tooltip";
import type { TaxTreatment } from "@/lib/types";
import { TAX_TREATMENT_LABELS, TAX_TREATMENT_REASONING } from "@/lib/types";
import { DISCLAIMER_INLINE_CLASSIFICATION } from "@/lib/disclaimers";

interface TaxTreatmentBadgeProps {
  treatment: TaxTreatment;
  reasoning?: string;
  withTooltip?: boolean;
}

const toneMap: Record<TaxTreatment, "zinc" | "emerald" | "violet" | "blue" | "amber" | "neutral"> = {
  SECTION_165G: "zinc",
  SECTION_1244: "emerald",
  SECTION_1202_QSBS: "violet",
  SECTION_1001: "blue",
  MANUAL_REVIEW: "amber",
  NONE: "neutral",
};

export function TaxTreatmentBadge({
  treatment,
  reasoning,
  withTooltip = true,
}: TaxTreatmentBadgeProps) {
  const tone = toneMap[treatment];
  const label = TAX_TREATMENT_LABELS[treatment];

  const badge = (
    <Badge tone={tone} outlined>
      {label}
    </Badge>
  );

  if (!withTooltip) return badge;

  const explanation = reasoning ?? TAX_TREATMENT_REASONING[treatment];

  return (
    <Tooltip
      content={
        <div className="space-y-2">
          <div>{explanation}</div>
          <div className="text-[10px] text-[var(--color-paper-card)]/60 pt-1.5 border-t border-[var(--color-paper-card)]/20">
            {DISCLAIMER_INLINE_CLASSIFICATION}
          </div>
        </div>
      }
    >
      {badge}
    </Tooltip>
  );
}
