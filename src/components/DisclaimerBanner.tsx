import Link from "next/link";
import { Info } from "lucide-react";
import { DISCLAIMER_BANNER_SHORT } from "@/lib/disclaimers";

export function DisclaimerBanner() {
  return (
    <div className="border-b border-[var(--color-hairline)] bg-[var(--color-paper-card)]/60">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-[11px] text-[var(--color-ink-soft)] leading-snug">
          <Info className="w-3.5 h-3.5 text-[var(--color-sienna)] flex-shrink-0" />
          <span>{DISCLAIMER_BANNER_SHORT}</span>
        </div>
        <Link
          href="/disclaimer"
          className="text-[11px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] transition-colors whitespace-nowrap"
        >
          Read full
        </Link>
      </div>
    </div>
  );
}
