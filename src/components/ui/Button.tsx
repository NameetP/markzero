import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "ink";
type Size = "sm" | "md" | "lg";

interface BaseProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
}

interface ButtonProps
  extends BaseProps,
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className"> {
  href?: never;
}

interface AnchorProps extends BaseProps {
  href: string;
  external?: boolean;
}

type Props = ButtonProps | AnchorProps;

const baseClasses =
  "inline-flex items-center justify-center gap-2 font-medium tracking-tight transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed select-none rounded-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-[var(--color-sienna)] text-[#FAFAF8] hover:bg-[var(--color-ink)] hover:text-[var(--color-paper)] border border-[var(--color-sienna)] hover:border-[var(--color-ink)]",
  secondary:
    "bg-transparent text-[var(--color-ink)] border border-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-[var(--color-paper)]",
  ghost:
    "bg-transparent text-[var(--color-ink)] hover:text-[var(--color-sienna)]",
  ink:
    "bg-[var(--color-ink)] text-[var(--color-paper)] border border-[var(--color-ink)] hover:bg-[var(--color-sienna)] hover:border-[var(--color-sienna)]",
};

const sizes: Record<Size, string> = {
  sm: "text-xs px-3 h-8",
  md: "text-sm px-5 h-10",
  lg: "text-[15px] px-7 h-12",
};

export function Button(props: Props) {
  const { variant = "primary", size = "md", className, children } = props;

  const classes = cn(baseClasses, variants[variant], sizes[size], className);

  if ("href" in props && props.href) {
    const { href, external } = props;
    if (external) {
      return (
        <a href={href} className={classes} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  const { variant: _v, size: _s, className: _c, children: _ch, ...rest } =
    props as ButtonProps;
  void _v; void _s; void _c; void _ch;
  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
}
