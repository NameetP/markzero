import * as React from "react";
import { cn } from "@/lib/cn";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "border border-dashed border-[var(--color-hairline)] py-16 px-8 text-center",
        className
      )}
    >
      {icon && (
        <div className="text-[var(--color-ink-muted)] inline-flex justify-center mb-4">
          {icon}
        </div>
      )}
      <h3 className="font-display text-2xl tracking-tight text-[var(--color-ink)] mb-2">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-[var(--color-ink-muted)] max-w-md mx-auto leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-6 inline-flex gap-3">{action}</div>}
    </div>
  );
}
