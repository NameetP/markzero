import * as React from "react";
import { cn } from "@/lib/cn";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, hint, error, className, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-[11px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)] block"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "w-full bg-transparent border-b border-[var(--color-hairline)] focus:border-[var(--color-ink)] px-0 h-10 text-[15px] text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] outline-none transition-colors duration-150",
            error && "border-[var(--color-sienna)]",
            className
          )}
          {...props}
        />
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

Input.displayName = "Input";
