// Annual portfolio rollup PDF — cover + per-tax-treatment sections + per-position appendix.

import * as React from "react";
import { Document, Page, Text, View } from "@react-pdf/renderer";
import type { Position, ClassificationRule } from "@prisma/client";
import { DISCLAIMER_PDF_FOOTER } from "@/lib/disclaimers";
import {
  HEALTH_LABELS,
  TAX_TREATMENT_LABELS,
  type TaxTreatment,
} from "@/lib/types";
import { formatDate, formatUSD, holdingPeriodLabel } from "@/lib/format";
import { colors, styles } from "./styles";

interface Props {
  positions: Array<Position & { classifications: ClassificationRule[] }>;
  userEmail: string;
  taxYear: number;
}

const TREATMENT_ORDER: TaxTreatment[] = [
  "SECTION_1244",
  "SECTION_165G",
  "SECTION_1001",
  "SECTION_1202_QSBS",
  "MANUAL_REVIEW",
  "NONE",
];

const TREATMENT_NOTES: Record<TaxTreatment, string> = {
  SECTION_1244:
    "Original-issuance C-corp small-business stock losses up to $50K solo / $100K MFJ qualify for ordinary-loss treatment under §1244. Excess flows to Schedule D as capital loss.",
  SECTION_165G:
    "Securities deemed wholly worthless. Capital loss recognized on the last day of the tax year (§165(g)). Identifiable-event evidence required for audit defense.",
  SECTION_1001:
    "Capital loss recognized on disposition (§1001). Reportable on Form 8949 / Schedule D in year of sale.",
  SECTION_1202_QSBS:
    "Gain candidate, NOT a loss path. Held >5 years on qualifying small-business stock; verify QSBS criteria with CPA before realization.",
  MANUAL_REVIEW:
    "Insufficient signal or non-standard security. Likely capital loss treatment via §165(g) or §1001 once disposition or worthlessness is confirmed.",
  NONE: "Not yet classified.",
};

const healthBadgeStyle = (h: string) => {
  switch (h) {
    case "ALIVE":
      return styles.badgeAlive;
    case "ZOMBIE":
      return styles.badgeZombie;
    case "DYING":
      return styles.badgeDying;
    case "DEAD":
      return styles.badgeDead;
    default:
      return styles.badgeUnknown;
  }
};

const taxBadgeStyle = (t: string) => {
  switch (t) {
    case "SECTION_165G":
      return styles.taxBadge165G;
    case "SECTION_1244":
      return styles.taxBadge1244;
    case "SECTION_1202_QSBS":
      return styles.taxBadge1202;
    case "SECTION_1001":
      return styles.taxBadge1001;
    case "MANUAL_REVIEW":
      return styles.taxBadgeManual;
    default:
      return styles.taxBadgeNone;
  }
};

export function PortfolioRollupPDF({ positions, userEmail, taxYear }: Props) {
  const totalPositions = positions.length;
  const totalCostBasis = positions.reduce((s, p) => s + p.costBasis, 0);
  const lossPositions = positions.filter(
    (p) => p.healthClassification === "DEAD" || p.status === "DISPOSED"
  );
  const totalEstimatedLoss = lossPositions.reduce((s, p) => s + p.costBasis, 0);

  const counts = {
    ALIVE: positions.filter((p) => p.healthClassification === "ALIVE").length,
    ZOMBIE: positions.filter((p) => p.healthClassification === "ZOMBIE").length,
    DYING: positions.filter((p) => p.healthClassification === "DYING").length,
    DEAD: positions.filter((p) => p.healthClassification === "DEAD").length,
    UNKNOWN: positions.filter((p) => p.healthClassification === "UNKNOWN").length,
  };

  const grouped = new Map<TaxTreatment, typeof positions>();
  for (const t of TREATMENT_ORDER) grouped.set(t, []);
  for (const p of positions) {
    const arr = grouped.get(p.taxTreatment) ?? [];
    arr.push(p);
    grouped.set(p.taxTreatment, arr);
  }

  return (
    <Document
      title={`MarkZero portfolio rollup ${taxYear}`}
      author="MarkZero"
      creator="MarkZero"
      producer="MarkZero"
    >
      {/* COVER PAGE */}
      <Page size="LETTER" style={styles.page}>
        <View style={styles.header} fixed>
          <Text style={styles.brand}>
            MarkZero <Text style={styles.brandMark}>↘0</Text>
          </Text>
          <Text style={styles.meta}>
            Portfolio rollup · {taxYear} tax year · {formatDate(new Date())}
          </Text>
        </View>

        <Text style={styles.eyebrow}>Annual angel-portfolio audit</Text>
        <Text style={styles.h1}>
          Your write-off package for {taxYear}.
        </Text>
        <Text style={[styles.body, { marginBottom: 24 }]}>
          Prepared for {userEmail}. Hand the back half of this document to your
          CPA when you file. The first page is the rollup; each section that
          follows lists the positions that qualify under that pathway, with a
          one-page write-up per position.
        </Text>

        {/* KPIs */}
        <View
          style={{ flexDirection: "row", gap: 14, marginTop: 8, marginBottom: 24 }}
        >
          <Kpi label="Total positions" value={String(totalPositions)} />
          <Kpi label="Total cost basis" value={formatUSD(totalCostBasis)} />
          <Kpi label="Est. write-off" value={formatUSD(totalEstimatedLoss)} highlight />
        </View>

        {/* Health breakdown */}
        <Text style={styles.h3}>Health distribution</Text>
        <View style={styles.table}>
          <View style={styles.thead}>
            <Text style={[styles.th, { width: "70%" }]}>Health</Text>
            <Text style={[styles.th, { width: "30%", textAlign: "right" }]}>
              Count
            </Text>
          </View>
          {(
            ["ALIVE", "ZOMBIE", "DYING", "DEAD", "UNKNOWN"] as const
          ).map((h) => (
            <View style={styles.tr} key={h}>
              <View style={{ width: "70%", flexDirection: "row", alignItems: "center", paddingVertical: 6 }}>
                <Text style={[styles.badge, healthBadgeStyle(h), { marginLeft: 4 }]}>
                  {HEALTH_LABELS[h].toUpperCase()}
                </Text>
              </View>
              <Text style={[styles.td, styles.mono, { width: "30%", textAlign: "right" }]}>
                {counts[h]}
              </Text>
            </View>
          ))}
        </View>

        {/* Per-treatment summary */}
        <View wrap={false} style={{ marginTop: 18 }}>
          <Text style={styles.h3}>Tax-treatment summary</Text>
          <View style={styles.table}>
            <View style={styles.thead}>
              <Text style={[styles.th, { width: "55%" }]}>Treatment</Text>
              <Text style={[styles.th, { width: "15%", textAlign: "right" }]}>
                Positions
              </Text>
              <Text style={[styles.th, { width: "30%", textAlign: "right" }]}>
                Total basis
              </Text>
            </View>
            {TREATMENT_ORDER.map((t) => {
              const arr = grouped.get(t) ?? [];
              if (arr.length === 0) return null;
              const sum = arr.reduce((s, p) => s + p.costBasis, 0);
              return (
                <View style={styles.tr} key={t}>
                  <Text style={[styles.td, { width: "55%" }]}>
                    {TAX_TREATMENT_LABELS[t]}
                  </Text>
                  <Text style={[styles.td, styles.mono, { width: "15%", textAlign: "right" }]}>
                    {arr.length}
                  </Text>
                  <Text style={[styles.td, styles.mono, { width: "30%", textAlign: "right" }]}>
                    {formatUSD(sum)}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.footer} fixed>
          <Text>{DISCLAIMER_PDF_FOOTER}</Text>
        </View>
        <Text
          style={styles.pageNum}
          fixed
          render={({ pageNumber, totalPages }) =>
            `${pageNumber} / ${totalPages}`
          }
        />
      </Page>

      {/* TREATMENT SECTIONS */}
      {TREATMENT_ORDER.map((t) => {
        const arr = grouped.get(t) ?? [];
        if (arr.length === 0) return null;
        return (
          <Page size="LETTER" style={styles.page} key={`section-${t}`}>
            <View style={styles.header} fixed>
              <Text style={styles.brand}>
                MarkZero <Text style={styles.brandMark}>↘0</Text>
              </Text>
              <Text style={styles.meta}>
                {TAX_TREATMENT_LABELS[t]} · {arr.length} position{arr.length === 1 ? "" : "s"}
              </Text>
            </View>

            <Text style={styles.eyebrow}>Tax pathway</Text>
            <Text style={styles.h1}>{TAX_TREATMENT_LABELS[t]}</Text>
            <Text style={[styles.body, { marginBottom: 18 }]}>
              {TREATMENT_NOTES[t]}
            </Text>

            <View style={styles.table}>
              <View style={styles.thead}>
                <Text style={[styles.th, { width: "40%" }]}>Company</Text>
                <Text style={[styles.th, { width: "15%" }]}>Acquired</Text>
                <Text style={[styles.th, { width: "20%" }]}>Holding</Text>
                <Text style={[styles.th, { width: "25%", textAlign: "right" }]}>
                  Cost basis
                </Text>
              </View>
              {arr.map((p) => (
                <View style={styles.tr} key={p.id}>
                  <Text style={[styles.td, { width: "40%" }]}>{p.companyName}</Text>
                  <Text style={[styles.td, { width: "15%" }]}>
                    {formatDate(p.acquisitionDate)}
                  </Text>
                  <Text style={[styles.td, { width: "20%" }]}>
                    {holdingPeriodLabel(p.acquisitionDate)}
                  </Text>
                  <Text style={[styles.td, styles.mono, { width: "25%", textAlign: "right" }]}>
                    {formatUSD(p.costBasis)}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.footer} fixed>
              <Text>{DISCLAIMER_PDF_FOOTER}</Text>
            </View>
            <Text
              style={styles.pageNum}
              fixed
              render={({ pageNumber, totalPages }) =>
                `${pageNumber} / ${totalPages}`
              }
            />
          </Page>
        );
      })}

      {/* PER-POSITION APPENDIX */}
      {positions.map((p) => {
        const health = p.classifications.find((c) => c.classifier === "health");
        const tax = p.classifications.find((c) => c.classifier === "tax");
        const evidenceLines = p.dissolutionEvidence
          ? p.dissolutionEvidence.split(/\r?\n/).filter((l) => l.trim().length > 0)
          : [];
        return (
          <Page size="LETTER" style={styles.page} key={`appendix-${p.id}`}>
            <View style={styles.header} fixed>
              <Text style={styles.brand}>
                MarkZero <Text style={styles.brandMark}>↘0</Text>
              </Text>
              <Text style={styles.meta}>Position appendix · {p.companyName}</Text>
            </View>

            <Text style={styles.eyebrow}>Position</Text>
            <Text style={styles.h2}>{p.companyName}</Text>
            <Text style={[styles.body, { marginBottom: 14 }]}>
              {formatDate(p.acquisitionDate)} · {holdingPeriodLabel(p.acquisitionDate)}{" "}
              · cost basis {formatUSD(p.costBasis)}
            </Text>

            <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
              <Text style={[styles.badge, healthBadgeStyle(p.healthClassification)]}>
                HEALTH · {HEALTH_LABELS[p.healthClassification]}
              </Text>
              <Text style={[styles.badge, taxBadgeStyle(p.taxTreatment)]}>
                TAX · {TAX_TREATMENT_LABELS[p.taxTreatment]}
              </Text>
            </View>

            {health && (
              <View style={styles.card}>
                <Text style={styles.h3}>Health reasoning</Text>
                <Text style={[styles.body, { marginBottom: 4 }]}>{health.reasoning}</Text>
                <Text style={styles.small}>
                  Rule applied: {health.ruleApplied} · Confidence:{" "}
                  {Math.round(health.confidence * 100)}%
                </Text>
              </View>
            )}

            {tax && (
              <View style={styles.card}>
                <Text style={styles.h3}>Tax reasoning</Text>
                <Text style={[styles.body, { marginBottom: 4 }]}>{tax.reasoning}</Text>
                <Text style={styles.small}>
                  Rule applied: {tax.ruleApplied} · Confidence:{" "}
                  {Math.round(tax.confidence * 100)}%
                </Text>
              </View>
            )}

            <View>
              <Text style={styles.h3}>Substantiation evidence</Text>
              {evidenceLines.length === 0 ? (
                <Text style={[styles.body, { color: colors.inkMuted }]}>
                  No identifiable-event evidence on file.
                </Text>
              ) : (
                evidenceLines.map((line, i) => (
                  <Text key={i} style={[styles.body, { marginBottom: 4 }]}>
                    • {line}
                  </Text>
                ))
              )}
            </View>

            {p.notes && (
              <View style={{ marginTop: 12 }}>
                <Text style={styles.h3}>Notes</Text>
                <Text style={styles.body}>{p.notes}</Text>
              </View>
            )}

            <View style={styles.footer} fixed>
              <Text>{DISCLAIMER_PDF_FOOTER}</Text>
            </View>
            <Text
              style={styles.pageNum}
              fixed
              render={({ pageNumber, totalPages }) =>
                `${pageNumber} / ${totalPages}`
              }
            />
          </Page>
        );
      })}
    </Document>
  );
}

interface KpiProps {
  label: string;
  value: string;
  highlight?: boolean;
}

function Kpi({ label, value, highlight }: KpiProps) {
  return (
    <View
      style={{
        flex: 1,
        padding: 14,
        backgroundColor: highlight ? colors.ink : colors.warmCard,
        borderLeftWidth: 2,
        borderLeftColor: colors.sienna,
      }}
    >
      <Text
        style={{
          fontSize: 7,
          color: highlight ? colors.paper : colors.inkMuted,
          textTransform: "uppercase",
          letterSpacing: 1.2,
          marginBottom: 4,
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          fontSize: 18,
          fontFamily: "Courier-Bold",
          color: highlight ? colors.paper : colors.ink,
        }}
      >
        {value}
      </Text>
    </View>
  );
}
