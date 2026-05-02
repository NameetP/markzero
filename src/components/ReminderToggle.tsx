"use client";
import * as React from "react";
import { toggleTaxReminder } from "@/actions/reminders";

interface Props {
  defaultOn: boolean;
}

export function ReminderToggle({ defaultOn }: Props) {
  const [on, setOn] = React.useState(defaultOn);
  const [pending, startTransition] = React.useTransition();

  const onChange = (value: boolean) => {
    setOn(value); // optimistic
    startTransition(async () => {
      try {
        await toggleTaxReminder(value);
      } catch {
        // revert on failure
        setOn(!value);
      }
    });
  };

  return (
    <label className="flex items-start gap-4 cursor-pointer max-w-2xl">
      <span className="relative inline-flex items-center mt-0.5">
        <input
          type="checkbox"
          checked={on}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span className="w-9 h-5 bg-[var(--color-hairline)] peer-checked:bg-[var(--color-sienna)] transition-colors relative">
          <span
            className={
              "absolute top-0.5 left-0.5 w-4 h-4 bg-[var(--color-paper)] transition-transform " +
              (on ? "translate-x-4" : "translate-x-0")
            }
          />
        </span>
      </span>
      <div>
        <div className="text-[14px] text-[var(--color-ink)]">
          Email me on Feb 1, {new Date().getFullYear() + 1}.
        </div>
        <p className="text-[12px] text-[var(--color-ink-muted)] leading-snug mt-1">
          We re-classify your portfolio overnight and send a fresh audit. One
          email per year. Unsubscribe anytime.{" "}
          {pending && <span className="italic">saving…</span>}
        </p>
      </div>
    </label>
  );
}
