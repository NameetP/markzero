import * as React from "react";
import { cn } from "@/lib/cn";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, hint, error, className, id, ...props }, ref) => {
    const generatedId = React.useId();
    const textareaId = id ?? generatedId;
    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={textareaId}
            className="text-[11px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)] block"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          rows={3}
          className={cn(
            "w-full bg-transparent border border-[var(--color-hairline)] focus:border-[var(--color-ink)] px-3 py-2 text-[15px] text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] outline-none transition-colors duration-150 resize-none",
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

Textarea.displayName = "Textarea";
