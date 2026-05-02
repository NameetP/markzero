import Link from "next/link";
import { cn } from "@/lib/cn";

interface LogoProps {
  className?: string;
  href?: string;
  showWordmark?: boolean;
}

export function Logo({ className, href = "/", showWordmark = true }: LogoProps) {
  const content = (
    <span className={cn("inline-flex items-baseline gap-1.5 group", className)}>
      <span
        className="font-mono text-[15px] leading-none text-[var(--color-sienna)] transition-transform duration-300 group-hover:translate-y-[1px]"
        aria-hidden="true"
      >
        ↘0
      </span>
      {showWordmark && (
        <span className="font-display text-[19px] leading-none tracking-tight text-[var(--color-ink)]">
          MarkZero
        </span>
      )}
    </span>
  );

  if (href) {
    return (
      <Link href={href} aria-label="MarkZero — home">
        {content}
      </Link>
    );
  }
  return content;
}
