"use client";
import * as React from "react";
import Link from "next/link";
import { Edit, Download, RefreshCw, FileText, ExternalLink } from "lucide-react";
import type { Position, ClassificationRule } from "@prisma/client";
import { SECURITY_TYPE_LABELS, STATUS_LABELS } from "@/lib/types";
import { formatUSD, formatDate, holdingPeriodLabel } from "@/lib/format";
import { Button } from "./ui/Button";
import { HealthBadge } from "./HealthBadge";
import { TaxTreatmentBadge } from "./TaxTreatmentBadge";
import { ClassificationModal } from "./ClassificationModal";
import { DISCLAIMER_INLINE_CLASSIFICATION } from "@/lib/disclaimers";

interface PositionDetailProps {
  position: Position;
  classifications: ClassificationRule[];
}

export function PositionDetail({
  position,
  classifications,
}: PositionDetailProps) {
  const [modalOpen, setModalOpen] = React.useState(false);

  const evidenceItems = position.dissolutionEvidence
    ? position.dissolutionEvidence
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const latestHealth = classifications.find((c) => c.classifier === "health");
  const latestTax = classifications.find((c) => c.classifier === "tax");

  return (
    <div className="px-6 sm:px-10 max-w-[1400px] mx-auto py-10 space-y-10">
      <section className="border border-[var(--color-hairline)] bg-[var(--color-paper-card)] p-8 lg:p-10">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-2">
              Position · {SECURITY_TYPE_LABELS[position.securityType]}
            </div>
            <h1 className="font-display text-5xl tracking-tight leading-none mb-4">
              {position.companyName}
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <HealthBadge classification={position.healthClassification} />
              <TaxTreatmentBadge treatment={position.taxTreatment} withTooltip={false} />
              <span className="text-[11px] tabular text-[var(--color-ink-muted)]">
                {STATUS_LABELS[position.status]}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => setModalOpen(true)} variant="secondary" size="sm">
              <RefreshCw className="w-3.5 h-3.5" /> Re-classify
            </Button>
            <Button href={`/app/portfolio/${position.id}/edit`} variant="primary" size="sm">
              <Edit className="w-3.5 h-3.5" /> Edit
            </Button>
            <Button
              href={`/api/reports/position/${position.id}`}
              variant="ghost"
              size="sm"
            >
              <Download className="w-3.5 h-3.5" /> PDF
            </Button>
          </div>
        </div>

        <div className="grid sm:grid-cols-4 gap-px bg-[var(--color-hairline)] border-t border-[var(--color-hairline)] mt-8 -mx-8 lg:-mx-10 -mb-8 lg:-mb-10">
          <Stat label="Cost basis" value={formatUSD(position.costBasis)} />
          <Stat label="Shares / units" value={position.sharesOrUnits.toLocaleString()} />
          <Stat label="Acquired" value={formatDate(position.acquisitionDate)} />
          <Stat label="Holding period" value={holdingPeriodLabel(position.acquisitionDate)} />
        </div>
      </section>

      <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-10">
        <div className="space-y-10">
          <Block title="Classification trail">
            <div className="space-y-5">
              <ClassRow
                kind="Health"
                badge={<HealthBadge classification={position.healthClassification} />}
                rule={latestHealth?.ruleApplied ?? "health.unknown.no_run_yet"}
                reasoning={
                  latestHealth?.reasoning ??
                  "No classification run yet. Click Re-classify to evaluate the rule set."
                }
                confidence={latestHealth?.confidence}
              />
              <ClassRow
                kind="Tax treatment"
                badge={<TaxTreatmentBadge treatment={position.taxTreatment} withTooltip={false} />}
                rule={latestTax?.ruleApplied ?? "tax.unknown.no_run_yet"}
                reasoning={
                  latestTax?.reasoning ??
                  "No classification run yet. Click Re-classify to evaluate the rule set."
                }
                confidence={latestTax?.confidence}
              />
            </div>
            <p className="text-[11px] text-[var(--color-ink-muted)] leading-relaxed border-t border-[var(--color-hairline)] pt-4 mt-6">
              {DISCLAIMER_INLINE_CLASSIFICATION}
            </p>
          </Block>

          <Block title="Substantiation evidence">
            {evidenceItems.length > 0 ? (
              <ul className="space-y-3">
                {evidenceItems.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-[14px] text-[var(--color-ink-soft)]"
                  >
                    <FileText className="w-4 h-4 text-[var(--color-ink-muted)] mt-0.5 flex-shrink-0" />
                    {item.startsWith("http") ? (
                      <a
                        href={item}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-editorial inline-flex items-center gap-1"
                      >
                        {item}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span>{item}</span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[14px] text-[var(--color-ink-muted)] italic">
                No evidence yet. Upload bankruptcy petitions, dissolution
                certificates, or sale documents on the edit screen — the IRS
                expects an identifiable event for §165(g) treatment.
              </p>
            )}
          </Block>

          {position.notes && (
            <Block title="Notes">
              <p className="text-[14px] text-[var(--color-ink-soft)] leading-relaxed whitespace-pre-line">
                {position.notes}
              </p>
            </Block>
          )}
        </div>

        <div className="space-y-10">
          <Block title="Signals">
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-[13px]">
              <Signal label="Bankruptcy" value={position.bankruptcyFiled ? "Filed" : "—"} />
              <Signal label="Website alive" value={position.websiteAlive ? "Yes" : "No"} />
              <Signal label="Founder active" value={position.founderActive ? "Yes" : "No"} />
              <Signal label="Last funding" value={formatDate(position.lastFundingDate)} />
              <Signal label="Dead-on date" value={formatDate(position.deadOnDate)} />
              <Signal label="Last valuation" value={position.lastValuation != null ? formatUSD(position.lastValuation) : "—"} />
            </dl>
          </Block>

          <Block title="Tax-eligibility flags">
            <dl className="space-y-4 text-[13px]">
              <FlagRow
                label="QSBS-eligible"
                value={position.qsbsEligible}
                hint="C-corp, gross assets ≤ $50M (pre-OBBBA) or $75M (post)."
              />
              <FlagRow
                label="§1244 ordinary-loss eligible"
                value={position.ordinaryLossEligible}
                hint="Original-issuance C-corp, paid-in capital ≤ $1M at issuance."
              />
            </dl>
          </Block>

          <Block title="Audit trail">
            <ul className="space-y-3 text-[12px] font-mono text-[var(--color-ink-muted)]">
              <li className="flex justify-between border-b border-[var(--color-hairline-soft)] pb-2">
                <span>Created</span>
                <span className="tabular">{formatDate(position.createdAt)}</span>
              </li>
              <li className="flex justify-between border-b border-[var(--color-hairline-soft)] pb-2">
                <span>Last updated</span>
                <span className="tabular">{formatDate(position.updatedAt)}</span>
              </li>
              <li className="flex justify-between border-b border-[var(--color-hairline-soft)] pb-2">
                <span>Position ID</span>
                <span>{position.id}</span>
              </li>
            </ul>
          </Block>

          <Link
            href="/app/portfolio"
            className="block text-[12px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] transition-colors"
          >
            ← Back to portfolio
          </Link>
        </div>
      </div>

      <ClassificationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        position={position}
      />
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[var(--color-paper-card)] p-6">
      <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-2">
        {label}
      </div>
      <div className="font-mono tabular text-[18px] text-[var(--color-ink)]">
        {value}
      </div>
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ink-muted)] mb-4 hairline-bottom pb-3">
        {title}
      </h2>
      {children}
    </section>
  );
}

function ClassRow({
  kind,
  badge,
  rule,
  reasoning,
  confidence,
}: {
  kind: string;
  badge: React.ReactNode;
  rule: string;
  reasoning: string;
  confidence?: number;
}) {
  return (
    <div className="border-l-2 border-[var(--color-hairline)] pl-5">
      <div className="flex items-center gap-3 mb-2">
        <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
          {kind}
        </span>
        {badge}
        {confidence != null && (
          <span className="text-[10px] tabular text-[var(--color-ink-muted)] ml-auto">
            Confidence {Math.round(confidence * 100)}%
          </span>
        )}
      </div>
      <code className="text-[11px] font-mono text-[var(--color-ink-muted)] block mb-2">
        {rule}
      </code>
      <p className="text-[14px] text-[var(--color-ink-soft)] leading-relaxed">
        {reasoning}
      </p>
    </div>
  );
}

function Signal({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="text-[var(--color-ink-muted)]">{label}</dt>
      <dd className="text-[var(--color-ink)] font-mono tabular text-right">{value}</dd>
    </>
  );
}

function FlagRow({
  label,
  value,
  hint,
}: {
  label: string;
  value: boolean;
  hint?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-1">
      <div>
        <div className="text-[var(--color-ink)]">{label}</div>
        {hint && (
          <div className="text-[11px] text-[var(--color-ink-muted)] mt-0.5 leading-snug">
            {hint}
          </div>
        )}
      </div>
      <span
        className={
          "text-[11px] uppercase tracking-[0.12em] border px-1.5 h-5 inline-flex items-center " +
          (value
            ? "bg-[var(--color-emerald-ink)] text-[#FAFAF8] border-[var(--color-emerald-ink)]"
            : "border-[var(--color-hairline)] text-[var(--color-ink-muted)]")
        }
      >
        {value ? "Yes" : "No"}
      </span>
    </div>
  );
}
