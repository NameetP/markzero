"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { Modal } from "./ui/Modal";
import { Button } from "./ui/Button";
import { HealthBadge } from "./HealthBadge";
import { TaxTreatmentBadge } from "./TaxTreatmentBadge";
import type {
  ClassifierOutput,
  HealthClassification,
  TaxTreatment,
} from "@/lib/types";
import { classifyHealth } from "@/lib/classify-health";
import { classifyTax } from "@/lib/classify-tax";
import { DISCLAIMER_INLINE_CLASSIFICATION } from "@/lib/disclaimers";
import type { Position } from "@prisma/client";

interface ClassificationModalProps {
  open: boolean;
  onClose: () => void;
  position: Position;
}

export function ClassificationModal({
  open,
  onClose,
  position,
}: ClassificationModalProps) {
  const router = useRouter();
  const [healthResult, setHealthResult] = React.useState<ClassifierOutput | null>(null);
  const [taxResult, setTaxResult] = React.useState<ClassifierOutput | null>(null);
  const [running, setRunning] = React.useState(false);
  const [persisting, setPersisting] = React.useState(false);
  const [persistedAt, setPersistedAt] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRunning(true);
    setPersistedAt(null);
    const t = setTimeout(() => {
      const health = classifyHealth(position);
      setHealthResult(health);
      const tax = classifyTax({
        ...position,
        healthClassification: health.output as HealthClassification,
      });
      setTaxResult(tax);
      setRunning(false);
    }, 250);
    return () => clearTimeout(t);
  }, [open, position]);

  const persist = React.useCallback(async () => {
    setPersisting(true);
    try {
      const res = await fetch(`/api/classify/${position.id}`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("classify failed");
      setPersistedAt(new Date().toISOString());
      router.refresh();
    } catch (e) {
      console.warn("[classify]", e);
    } finally {
      setPersisting(false);
    }
  }, [position.id, router]);

  return (
    <Modal open={open} onClose={onClose} title="Re-classify position" size="lg">
      <div className="space-y-8">
        <div>
          <div className="text-[11px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
            Position
          </div>
          <div className="font-display text-2xl tracking-tight">{position.companyName}</div>
        </div>

        {running && (
          <div className="text-sm text-[var(--color-ink-muted)] py-8 text-center">
            Evaluating classifier rules…
          </div>
        )}

        {!running && healthResult && taxResult && (
          <>
            <ClassifierBlock
              title="Health classifier"
              badge={<HealthBadge classification={healthResult.output as HealthClassification} />}
              output={healthResult}
              inputs={[
                ["Bankruptcy filed", String(position.bankruptcyFiled)],
                ["Website alive", String(position.websiteAlive)],
                ["Founder active", String(position.founderActive)],
                ["Last funding date", position.lastFundingDate?.toISOString().slice(0, 10) ?? "—"],
                ["Dead-on date", position.deadOnDate?.toISOString().slice(0, 10) ?? "—"],
              ]}
            />

            <ClassifierBlock
              title="Tax-treatment classifier"
              badge={<TaxTreatmentBadge treatment={taxResult.output as TaxTreatment} withTooltip={false} />}
              output={taxResult}
              inputs={[
                ["Security type", position.securityType],
                ["Cost basis", `$${position.costBasis.toLocaleString()}`],
                ["Status", position.status],
                ["QSBS-eligible flag", String(position.qsbsEligible)],
                ["§1244-eligible flag", String(position.ordinaryLossEligible)],
                ["Dissolution evidence", position.dissolutionEvidence ? "Provided" : "None"],
              ]}
            />
          </>
        )}

        <div className="border-t border-[var(--color-hairline)] pt-4 text-[11px] text-[var(--color-ink-muted)] leading-relaxed">
          {DISCLAIMER_INLINE_CLASSIFICATION}
        </div>

        {persistedAt && (
          <div className="text-[11px] text-[var(--color-emerald-ink)] tabular">
            Persisted to audit trail at {new Date(persistedAt).toLocaleString()}.
          </div>
        )}

        <div className="flex justify-end gap-3">
          <Button onClick={onClose} variant="ghost">
            Close
          </Button>
          <Button
            onClick={persist}
            variant="primary"
            disabled={running || persisting}
          >
            {persisting ? "Saving…" : "Save to audit trail"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function ClassifierBlock({
  title,
  badge,
  output,
  inputs,
}: {
  title: string;
  badge: React.ReactNode;
  output: ClassifierOutput;
  inputs: Array<[string, string]>;
}) {
  return (
    <section>
      <div className="flex items-baseline justify-between mb-3">
        <h4 className="text-[11px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
          {title}
        </h4>
        <span className="text-[11px] tabular text-[var(--color-ink-muted)]">
          Confidence {Math.round(output.confidence * 100)}%
        </span>
      </div>
      <div className="border border-[var(--color-hairline)] bg-[var(--color-paper-card)] p-5">
        <div className="flex items-center gap-3 mb-4">
          {badge}
          <code className="text-[11px] font-mono text-[var(--color-ink-muted)]">
            {output.ruleApplied}
          </code>
        </div>
        <p className="text-sm text-[var(--color-ink-soft)] leading-relaxed mb-5">
          {output.reasoning}
        </p>
        <div>
          <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-2">
            Inputs evaluated
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 font-mono text-[12px]">
            {inputs.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 border-b border-[var(--color-hairline-soft)] pb-1.5">
                <dt className="text-[var(--color-ink-muted)]">{k}</dt>
                <dd className="text-[var(--color-ink)] truncate">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
