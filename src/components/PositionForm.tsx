"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import type { SecurityType, PositionStatus } from "@/lib/types";
import { Input } from "./ui/Input";
import { Select } from "./ui/Select";
import { Textarea } from "./ui/Textarea";
import { Button } from "./ui/Button";

// Loose shape — accepts both Prisma Position and the @/lib/types Position.
interface PositionLike {
  companyName?: string;
  ticker?: string | null;
  securityType?: SecurityType;
  sharesOrUnits?: number;
  costBasis?: number;
  acquisitionDate?: Date | string | null;
  status?: PositionStatus;
  lastValuation?: number | null;
  lastFundingDate?: Date | string | null;
  founderActive?: boolean;
  websiteAlive?: boolean;
  bankruptcyFiled?: boolean;
  deadOnDate?: Date | string | null;
  dissolutionEvidence?: string | null;
  qsbsEligible?: boolean;
  ordinaryLossEligible?: boolean;
  notes?: string | null;
}

interface PositionFormProps {
  position?: PositionLike;
  positionId?: string;
}

const SECURITY_TYPE_OPTIONS: Array<{ value: SecurityType; label: string }> = [
  { value: "COMMON_STOCK", label: "Common stock" },
  { value: "PREFERRED_STOCK", label: "Preferred stock" },
  { value: "SAFE", label: "SAFE" },
  { value: "CONVERTIBLE_NOTE", label: "Convertible note" },
  { value: "LLC_INTEREST", label: "LLC interest" },
  { value: "OTHER", label: "Other" },
];

const STATUS_OPTIONS: Array<{ value: PositionStatus; label: string }> = [
  { value: "ACTIVE", label: "Active" },
  { value: "DEAD", label: "Dead" },
  { value: "DISPOSED", label: "Disposed (sold)" },
  { value: "EXITED", label: "Exited" },
];

const toDateInput = (d?: Date | null): string => {
  if (!d) return "";
  const date = d instanceof Date ? d : new Date(d);
  return date.toISOString().slice(0, 10);
};

export function PositionForm({ position, positionId }: PositionFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    // Convert checkbox "on" → true, missing → false. Booleans are best-effort
    // because the form doesn't render unchecked checkboxes in FormData.
    const checkboxes = [
      "founderActive",
      "websiteAlive",
      "bankruptcyFiled",
      "qsbsEligible",
      "ordinaryLossEligible",
    ];
    const payload: Record<string, unknown> = Object.fromEntries(formData.entries());
    for (const k of checkboxes) {
      payload[k] = formData.get(k) === "on";
    }

    try {
      const url = positionId ? `/api/positions/${positionId}` : "/api/positions";
      const method = positionId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error || `Save failed (${res.status})`);
      }
      const json = await res.json();
      const id = json?.position?.id ?? positionId;
      router.push(id ? `/app/portfolio/${id}` : "/app/portfolio");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-10">
      {/* Company */}
      <section>
        <SectionHeader
          eyebrow="01"
          title="Company"
          description="Basic identity for the position."
        />
        <div className="grid md:grid-cols-2 gap-6">
          <Input
            name="companyName"
            label="Company name"
            placeholder="e.g. Helix Robotics"
            defaultValue={position?.companyName}
            required
          />
          <Input
            name="ticker"
            label="Ticker (optional)"
            placeholder="—"
            defaultValue={position?.ticker ?? ""}
          />
        </div>
      </section>

      {/* Position */}
      <section>
        <SectionHeader
          eyebrow="02"
          title="Position"
          description="Type, basis, and acquisition date."
        />
        <div className="grid md:grid-cols-2 gap-6">
          <Select
            name="securityType"
            label="Security type"
            options={SECURITY_TYPE_OPTIONS}
            defaultValue={position?.securityType ?? "COMMON_STOCK"}
          />
          <Input
            name="sharesOrUnits"
            label="Shares or units"
            type="number"
            step="any"
            placeholder="e.g. 5000"
            defaultValue={position?.sharesOrUnits}
            required
          />
          <Input
            name="costBasis"
            label="Cost basis (USD)"
            type="number"
            step="any"
            placeholder="e.g. 25000"
            defaultValue={position?.costBasis}
            required
          />
          <Input
            name="acquisitionDate"
            label="Acquisition date"
            type="date"
            defaultValue={toDateInput(position?.acquisitionDate as Date | undefined)}
            required
          />
        </div>
      </section>

      {/* Status & signals */}
      <section>
        <SectionHeader
          eyebrow="03"
          title="Status & signals"
          description="Used by the health classifier. Be honest — this drives the tax treatment."
        />
        <div className="grid md:grid-cols-2 gap-6">
          <Select
            name="status"
            label="Position status"
            options={STATUS_OPTIONS}
            defaultValue={position?.status ?? "ACTIVE"}
          />
          <Input
            name="lastFundingDate"
            label="Last funding date"
            type="date"
            defaultValue={toDateInput(position?.lastFundingDate as Date | undefined)}
            hint="Most recent priced round."
          />
          <CheckboxRow
            name="founderActive"
            label="Founder is active"
            hint="LinkedIn / Twitter / press mention in last 6 months."
            defaultChecked={position?.founderActive ?? true}
          />
          <CheckboxRow
            name="websiteAlive"
            label="Website is live"
            hint="Domain resolves and serves the company's site."
            defaultChecked={position?.websiteAlive ?? true}
          />
          <CheckboxRow
            name="bankruptcyFiled"
            label="Bankruptcy filed"
            hint="Ch. 7 or Ch. 11 petition on record."
            defaultChecked={position?.bankruptcyFiled ?? false}
          />
          <Input
            name="deadOnDate"
            label="Dead on date (if known)"
            type="date"
            defaultValue={toDateInput(position?.deadOnDate as Date | undefined)}
          />
        </div>
      </section>

      {/* Tax flags */}
      <section>
        <SectionHeader
          eyebrow="04"
          title="Tax eligibility flags"
          description="Self-asserted. The classifier uses these to map to §1244 / §1202. Confirm with your CPA."
        />
        <div className="grid md:grid-cols-2 gap-6">
          <CheckboxRow
            name="qsbsEligible"
            label="QSBS-eligible"
            hint="C-corp issuer, gross assets ≤ $50M (pre-OBBBA) or $75M (post)."
            defaultChecked={position?.qsbsEligible ?? false}
          />
          <CheckboxRow
            name="ordinaryLossEligible"
            label="§1244 ordinary-loss eligible"
            hint="Original-issuance C-corp stock, paid-in capital ≤ $1M at issuance."
            defaultChecked={position?.ordinaryLossEligible ?? false}
          />
        </div>
      </section>

      {/* Evidence */}
      <section>
        <SectionHeader
          eyebrow="05"
          title="Evidence & notes"
          description="The substance behind the classification — also what shows up on your CPA package."
        />
        <div className="space-y-6">
          <Textarea
            name="dissolutionEvidence"
            label="Dissolution evidence (URLs or text, one per line)"
            placeholder="Ch. 7 petition number and link, Cert. of Dissolution PDF, board minutes…"
            defaultValue={position?.dissolutionEvidence ?? ""}
            rows={4}
          />
          <Textarea
            name="notes"
            label="Notes"
            placeholder="Internal context. Not surfaced in the CPA PDF."
            defaultValue={position?.notes ?? ""}
            rows={3}
          />
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3 pt-6 border-t border-[var(--color-hairline)]">
        <Button type="submit" variant="primary" disabled={submitting}>
          {submitting ? "Saving…" : "Save position"}
        </Button>
        <Button href="/app/portfolio" variant="ghost">
          Cancel
        </Button>
        <p className="text-[11px] text-[var(--color-ink-muted)] ml-auto max-w-sm leading-snug">
          Saving runs the health and tax classifiers and persists an audit
          trail. Confirm classifications with your CPA before filing.
        </p>
      </div>
      {error && (
        <div className="border border-[var(--color-sienna)] bg-[var(--color-sienna)]/5 text-[var(--color-sienna)] text-[13px] p-3 mt-2">
          {error}
        </div>
      )}
    </form>
  );
}

function SectionHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-6 grid md:grid-cols-[120px_1fr] gap-3 md:gap-8 items-baseline">
      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)]">
        {eyebrow} · Step
      </div>
      <div>
        <h3 className="font-display text-2xl tracking-tight">{title}</h3>
        {description && (
          <p className="text-[13px] text-[var(--color-ink-muted)] mt-1 max-w-2xl">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

function CheckboxRow({
  name,
  label,
  hint,
  defaultChecked,
}: {
  name: string;
  label: string;
  hint?: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex items-start gap-3 cursor-pointer group py-1">
      <span className="relative inline-flex items-center mt-0.5">
        <input
          type="checkbox"
          name={name}
          defaultChecked={defaultChecked}
          className="peer sr-only"
        />
        <span className="w-4 h-4 border border-[var(--color-hairline)] bg-transparent peer-checked:bg-[var(--color-ink)] peer-checked:border-[var(--color-ink)] transition-colors flex items-center justify-center">
          <span className="text-[10px] text-[var(--color-paper)] opacity-0 peer-checked:opacity-100">
            ✓
          </span>
        </span>
      </span>
      <span>
        <span className="text-[14px] text-[var(--color-ink)] group-hover:text-[var(--color-sienna)] transition-colors block">
          {label}
        </span>
        {hint && (
          <span className="text-[11px] text-[var(--color-ink-muted)] block leading-snug mt-0.5">
            {hint}
          </span>
        )}
      </span>
    </label>
  );
}
