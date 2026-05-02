import * as React from "react";
import { cn } from "@/lib/cn";

interface KPICardProps {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  trend?: { direction: "up" | "down" | "flat"; value: string };
  highlight?: boolean;
  className?: string;
}

export function KPICard({
  label,
  value,
  sub,
  trend,
  highlight = false,
  className,
}: KPICardProps) {
  return (
    <div
      className={cn(
        "border-l border-[var(--color-hairline)] pl-6 py-2",
        highlight && "border-l-2 border-[var(--color-sienna)]",
        className
      )}
    >
      <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-3">
        {label}
      </div>
      <div className="font-display text-4xl md:text-5xl tracking-tight text-[var(--color-ink)] tabular leading-none">
        {value}
      </div>
      {sub && (
        <div className="text-[12px] text-[var(--color-ink-muted)] mt-3 tabular">
          {sub}
        </div>
      )}
      {trend && (
        <div
          className={cn(
            "text-[11px] tabular mt-1",
            trend.direction === "up" && "text-[var(--color-emerald-ink)]",
            trend.direction === "down" && "text-[var(--color-sienna)]",
            trend.direction === "flat" && "text-[var(--color-ink-muted)]"
          )}
        >
          {trend.direction === "up" && "↑ "}
          {trend.direction === "down" && "↓ "}
          {trend.direction === "flat" && "— "}
          {trend.value}
        </div>
      )}
    </div>
  );
}
