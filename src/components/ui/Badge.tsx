import * as React from "react";
import { cn } from "@/lib/cn";

type BadgeTone =
  | "neutral"
  | "sienna"
  | "emerald"
  | "amber"
  | "zinc"
  | "violet"
  | "blue"
  | "ink";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  outlined?: boolean;
}

const toneClasses: Record<BadgeTone, { solid: string; outlined: string }> = {
  neutral: {
    solid:
      "bg-[var(--color-hairline)] text-[var(--color-ink-soft)] border-[var(--color-hairline)]",
    outlined: "bg-transparent text-[var(--color-ink-soft)] border-[var(--color-hairline)]",
  },
  sienna: {
    solid:
      "bg-[var(--color-sienna)] text-[#FAFAF8] border-[var(--color-sienna)]",
    outlined:
      "bg-transparent text-[var(--color-sienna)] border-[var(--color-sienna)]",
  },
  emerald: {
    solid:
      "bg-[var(--color-emerald-ink)] text-[#FAFAF8] border-[var(--color-emerald-ink)]",
    outlined:
      "bg-transparent text-[var(--color-emerald-ink)] border-[var(--color-emerald-ink)]",
  },
  amber: {
    solid:
      "bg-[var(--color-amber-ink)] text-[#FAFAF8] border-[var(--color-amber-ink)]",
    outlined:
      "bg-transparent text-[var(--color-amber-ink)] border-[var(--color-amber-ink)]",
  },
  zinc: {
    solid:
      "bg-[var(--color-zinc-ink)] text-[#FAFAF8] border-[var(--color-zinc-ink)]",
    outlined:
      "bg-transparent text-[var(--color-zinc-ink)] border-[var(--color-zinc-ink)]",
  },
  violet: {
    solid:
      "bg-[var(--color-violet-ink)] text-[#FAFAF8] border-[var(--color-violet-ink)]",
    outlined:
      "bg-transparent text-[var(--color-violet-ink)] border-[var(--color-violet-ink)]",
  },
  blue: {
    solid:
      "bg-[var(--color-blue-ink)] text-[#FAFAF8] border-[var(--color-blue-ink)]",
    outlined:
      "bg-transparent text-[var(--color-blue-ink)] border-[var(--color-blue-ink)]",
  },
  ink: {
    solid: "bg-[var(--color-ink)] text-[var(--color-paper)] border-[var(--color-ink)]",
    outlined: "bg-transparent text-[var(--color-ink)] border-[var(--color-ink)]",
  },
};

export function Badge({
  tone = "neutral",
  outlined = false,
  className,
  children,
  ...props
}: BadgeProps) {
  const tones = toneClasses[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-1.5 h-5 text-[10px] uppercase tracking-[0.1em] font-medium border whitespace-nowrap",
        outlined ? tones.outlined : tones.solid,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
