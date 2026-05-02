import * as React from "react";
import { cn } from "@/lib/cn";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "outlined" | "ledger";
}

export function Card({
  variant = "default",
  className,
  children,
  ...props
}: CardProps) {
  const variantClasses = {
    default:
      "bg-[var(--color-paper-card)] border border-[var(--color-hairline)]",
    outlined: "bg-transparent border border-[var(--color-hairline)]",
    ledger:
      "bg-[var(--color-paper-card)] border border-[var(--color-hairline)] bg-ledger",
  };

  return (
    <div
      className={cn(
        "rounded-none p-6",
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("mb-4 pb-4 border-b border-[var(--color-hairline-soft)]", className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn("text-lg font-display tracking-tight", className)} {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("text-sm text-[var(--color-ink-muted)] mt-1", className)} {...props}>
      {children}
    </p>
  );
}
