import * as React from "react";
import { cn } from "@/lib/cn";

interface PageHeaderProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "border-b border-[var(--color-hairline)] py-10 lg:py-14",
        className
      )}
    >
      <div className="px-6 sm:px-10 max-w-[1400px] mx-auto flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-3xl">
          {eyebrow && (
            <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)] mb-3 flex items-center gap-3">
              <span className="w-6 h-px bg-[var(--color-sienna)]" />
              {eyebrow}
            </div>
          )}
          <h1 className="font-display text-4xl lg:text-5xl tracking-tight leading-[1.05] text-[var(--color-ink)]">
            {title}
          </h1>
          {description && (
            <p className="text-[15px] text-[var(--color-ink-soft)] mt-4 leading-relaxed max-w-2xl">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}
