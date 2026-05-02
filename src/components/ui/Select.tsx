import * as React from "react";
import { cn } from "@/lib/cn";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options: Array<{ value: string; label: string }>;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, hint, error, options, className, id, ...props }, ref) => {
    const generatedId = React.useId();
    const selectId = id ?? generatedId;
    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={selectId}
            className="text-[11px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)] block"
          >
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            className={cn(
              "w-full bg-transparent border-b border-[var(--color-hairline)] focus:border-[var(--color-ink)] px-0 h-10 text-[15px] text-[var(--color-ink)] outline-none appearance-none cursor-pointer pr-6",
              error && "border-[var(--color-sienna)]",
              className
            )}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-[var(--color-paper)] text-[var(--color-ink)]">
                {opt.label}
              </option>
            ))}
          </select>
          <span className="absolute right-0 top-1/2 -translate-y-1/2 text-[var(--color-ink-muted)] text-xs pointer-events-none">
            ▾
          </span>
        </div>
        {hint && !error && (
          <p className="text-xs text-[var(--color-ink-muted)]">{hint}</p>
        )}
        {error && (
          <p className="text-xs text-[var(--color-sienna)]">{error}</p>
        )}
      </div>
    );
  }
);

Select.displayName = "Select";
