// Per-position write-off PDF cover sheet — react-pdf JSX.
// Uses built-in PostScript fonts (Helvetica / Times / Courier) so no font
// registration / network fetch is needed and rendering stays deterministic.

import * as React from "react";
import { Document, Page, Text, View } from "@react-pdf/renderer";
import type { Position, ClassificationRule } from "@prisma/client";
import { DISCLAIMER_PDF_FOOTER } from "@/lib/disclaimers";
import {
  HEALTH_LABELS,
  TAX_TREATMENT_LABELS,
  SECURITY_TYPE_LABELS,
  STATUS_LABELS,
} from "@/lib/types";
import { formatDate, formatUSD, holdingPeriodLabel } from "@/lib/format";
import { colors, styles } from "./styles";

interface Props {
  position: Position;
  classifications: ClassificationRule[];
}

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

export function PositionWriteoffPDF({ position, classifications }: Props) {
  const health = classifications.find((c) => c.classifier === "health");
  const tax = classifications.find((c) => c.classifier === "tax");
  const evidenceLines = position.dissolutionEvidence
    ? position.dissolutionEvidence.split(/\r?\n/).filter((l) => l.trim().length > 0)
    : [];

  return (
    <Document
      title={`MarkZero write-off — ${position.companyName}`}
      author="MarkZero"
      creator="MarkZero"
      producer="MarkZero"
    >
      <Page size="LETTER" style={styles.page}>
        {/* Header */}
        <View style={styles.header} fixed>
          <Text style={styles.brand}>
            MarkZero <Text style={styles.brandMark}>↘0</Text>
          </Text>
          <Text style={styles.meta}>
            Position write-off · {formatDate(new Date())}
          </Text>
        </View>

        {/* Hero */}
        <Text style={styles.eyebrow}>Position cover sheet</Text>
        <Text style={styles.h1}>{position.companyName}</Text>
        <Text style={[styles.body, { marginBottom: 18 }]}>
          {SECURITY_TYPE_LABELS[position.securityType]} · acquired{" "}
          {formatDate(position.acquisitionDate)} ·{" "}
          {holdingPeriodLabel(position.acquisitionDate)}
        </Text>

        {/* Classification badges */}
        <View
          style={{ flexDirection: "row", gap: 8, marginBottom: 24, flexWrap: "wrap" }}
        >
          <Text style={[styles.badge, healthBadgeStyle(position.healthClassification)]}>
            HEALTH · {HEALTH_LABELS[position.healthClassification]}
          </Text>
          <Text style={[styles.badge, taxBadgeStyle(position.taxTreatment)]}>
            TAX · {TAX_TREATMENT_LABELS[position.taxTreatment]}
          </Text>
        </View>

        {/* KV table */}
        <View style={styles.kvRow}>
          <Text style={styles.kvLabel}>Cost basis</Text>
          <Text style={[styles.kvValue, styles.mono]}>
            {formatUSD(position.costBasis)}
          </Text>
        </View>
        <View style={styles.kvRow}>
          <Text style={styles.kvLabel}>Shares / units</Text>
          <Text style={[styles.kvValue, styles.mono]}>
            {position.sharesOrUnits.toLocaleString("en-US")}
          </Text>
        </View>
        <View style={styles.kvRow}>
          <Text style={styles.kvLabel}>Status</Text>
          <Text style={styles.kvValue}>{STATUS_LABELS[position.status]}</Text>
        </View>
        {position.lastValuation !== null && (
          <View style={styles.kvRow}>
            <Text style={styles.kvLabel}>Last valuation</Text>
            <Text style={[styles.kvValue, styles.mono]}>
              {formatUSD(position.lastValuation)}
            </Text>
          </View>
        )}
        {position.lastFundingDate && (
          <View style={styles.kvRow}>
            <Text style={styles.kvLabel}>Last funding</Text>
            <Text style={styles.kvValue}>
              {formatDate(position.lastFundingDate)}
            </Text>
          </View>
        )}
        {position.deadOnDate && (
          <View style={styles.kvRow}>
            <Text style={styles.kvLabel}>Identifiable event</Text>
            <Text style={styles.kvValue}>{formatDate(position.deadOnDate)}</Text>
          </View>
        )}
        {position.ticker && (
          <View style={styles.kvRow}>
            <Text style={styles.kvLabel}>Ticker</Text>
            <Text style={styles.kvValue}>{position.ticker}</Text>
          </View>
        )}

        {/* Health reasoning */}
        {health && (
          <View style={[styles.card, { marginTop: 24 }]}>
            <Text style={styles.h3}>Health · {HEALTH_LABELS[position.healthClassification]}</Text>
            <Text style={[styles.body, { marginBottom: 6 }]}>{health.reasoning}</Text>
            <Text style={styles.small}>
              Rule applied: {health.ruleApplied} · Confidence:{" "}
              {Math.round(health.confidence * 100)}%
            </Text>
          </View>
        )}

        {/* Tax reasoning */}
        {tax && (
          <View style={styles.card}>
            <Text style={styles.h3}>Tax · {TAX_TREATMENT_LABELS[position.taxTreatment]}</Text>
            <Text style={[styles.body, { marginBottom: 6 }]}>{tax.reasoning}</Text>
            <Text style={styles.small}>
              Rule applied: {tax.ruleApplied} · Confidence:{" "}
              {Math.round(tax.confidence * 100)}%
            </Text>
          </View>
        )}

        {/* Substantiation */}
        <View wrap={false} style={{ marginTop: 12 }}>
          <Text style={styles.h3}>Substantiation evidence</Text>
          {evidenceLines.length === 0 ? (
            <Text style={[styles.body, { color: colors.inkMuted }]}>
              No identifiable-event evidence on file. §165(g) treatment requires
              an objective event tied to this tax year.
            </Text>
          ) : (
            evidenceLines.map((line, i) => (
              <Text key={i} style={[styles.body, { marginBottom: 4 }]}>
                • {line}
              </Text>
            ))
          )}
        </View>

        {position.notes && (
          <View style={{ marginTop: 16 }}>
            <Text style={styles.h3}>Notes</Text>
            <Text style={styles.body}>{position.notes}</Text>
          </View>
        )}

        {/* Footer disclaimer (every page) */}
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
    </Document>
  );
}
