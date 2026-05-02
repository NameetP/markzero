import { Badge } from "./ui/Badge";
import { Tooltip } from "./ui/Tooltip";
import type { HealthClassification } from "@/lib/types";
import { HEALTH_LABELS } from "@/lib/types";

interface HealthBadgeProps {
  classification: HealthClassification;
  confidence?: number;
  reasoning?: string;
}

const toneMap: Record<HealthClassification, "emerald" | "amber" | "zinc" | "sienna" | "neutral"> = {
  ALIVE: "emerald",
  ZOMBIE: "zinc",
  DYING: "amber",
  DEAD: "sienna",
  UNKNOWN: "neutral",
};

const dotMap: Record<HealthClassification, string> = {
  ALIVE: "bg-[var(--color-emerald-ink)]",
  ZOMBIE: "bg-[var(--color-zinc-ink)]",
  DYING: "bg-[var(--color-amber-ink)]",
  DEAD: "bg-[var(--color-sienna)]",
  UNKNOWN: "bg-[var(--color-ink-muted)]",
};

export function HealthBadge({
  classification,
  confidence,
  reasoning,
}: HealthBadgeProps) {
  const tone = toneMap[classification];
  const label = HEALTH_LABELS[classification];

  const badge = (
    <Badge tone={tone} outlined>
      <span className={`inline-block w-1.5 h-1.5 rounded-full ${dotMap[classification]}`} aria-hidden />
      {label}
    </Badge>
  );

  if (!reasoning && confidence === undefined) return badge;

  return (
    <Tooltip
      content={
        <div className="space-y-1">
          {confidence !== undefined && (
            <div className="text-[10px] uppercase tracking-wider text-[var(--color-paper-card)]/70">
              Confidence {Math.round(confidence * 100)}%
            </div>
          )}
          {reasoning && <div>{reasoning}</div>}
        </div>
      }
    >
      {badge}
    </Tooltip>
  );
}
