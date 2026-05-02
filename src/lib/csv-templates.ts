// CSV column-mapping heuristics for portfolio imports.
//
// Carta export, AngelList export, and a generic case-insensitive fallback.

import type { SecurityType, PositionStatus } from "./types";

export type MappedField =
  | "companyName"
  | "ticker"
  | "securityType"
  | "sharesOrUnits"
  | "costBasis"
  | "acquisitionDate"
  | "status"
  | "notes"
  | null;

const CARTA_MAP: Record<string, MappedField> = {
  "company name": "companyName",
  company: "companyName",
  issuer: "companyName",
  "security": "securityType",
  "security type": "securityType",
  "quantity": "sharesOrUnits",
  "shares": "sharesOrUnits",
  "units": "sharesOrUnits",
  "cost basis": "costBasis",
  "investment amount": "costBasis",
  "purchase price": "costBasis",
  "acquisition date": "acquisitionDate",
  "issue date": "acquisitionDate",
  "purchase date": "acquisitionDate",
  "status": "status",
  "notes": "notes",
};

const ANGELLIST_MAP: Record<string, MappedField> = {
  "investment": "companyName",
  "company": "companyName",
  "company name": "companyName",
  "type": "securityType",
  "round": "securityType",
  "amount invested": "costBasis",
  "investment amount": "costBasis",
  "amount": "costBasis",
  "cost basis": "costBasis",
  "investment date": "acquisitionDate",
  "date": "acquisitionDate",
  "shares/units": "sharesOrUnits",
  "shares": "sharesOrUnits",
  "units": "sharesOrUnits",
  "status": "status",
  "notes": "notes",
};

/**
 * Guess the destination Position field for a single CSV header.
 * Cascades Carta → AngelList → generic keyword match.
 */
export function guessField(header: string): MappedField {
  const h = header.trim().toLowerCase();
  if (CARTA_MAP[h]) return CARTA_MAP[h];
  if (ANGELLIST_MAP[h]) return ANGELLIST_MAP[h];

  // Generic keyword heuristics.
  if (/^(company|name|issuer|investment)\b/.test(h)) return "companyName";
  if (/^ticker$/.test(h)) return "ticker";
  if (/(security|type|round|class)/.test(h)) return "securityType";
  if (/(shares|units|quantity)/.test(h)) return "sharesOrUnits";
  if (/(basis|cost|amount|invested|price)/.test(h)) return "costBasis";
  if (/(acquired|purchase|issue|investment).*(date)/.test(h)) return "acquisitionDate";
  if (/^date$/.test(h)) return "acquisitionDate";
  if (/^status$/.test(h)) return "status";
  if (/(note|comment|remark)/.test(h)) return "notes";
  return null;
}

/**
 * Given the headers of a CSV, produce a header → field mapping.
 */
export function mapHeaders(headers: string[]): Record<string, MappedField> {
  const out: Record<string, MappedField> = {};
  for (const h of headers) out[h] = guessField(h);
  return out;
}

const SECURITY_TYPE_NORMALIZE: Record<string, SecurityType> = {
  "common stock": "COMMON_STOCK",
  "common": "COMMON_STOCK",
  "preferred stock": "PREFERRED_STOCK",
  "preferred": "PREFERRED_STOCK",
  "series a preferred": "PREFERRED_STOCK",
  "series b preferred": "PREFERRED_STOCK",
  "series seed preferred": "PREFERRED_STOCK",
  "safe": "SAFE",
  "convertible note": "CONVERTIBLE_NOTE",
  "note": "CONVERTIBLE_NOTE",
  "convertible": "CONVERTIBLE_NOTE",
  "llc interest": "LLC_INTEREST",
  "llc": "LLC_INTEREST",
};

export function normalizeSecurityType(raw: unknown): SecurityType {
  if (typeof raw !== "string") return "OTHER";
  const k = raw.trim().toLowerCase();
  return SECURITY_TYPE_NORMALIZE[k] ?? "OTHER";
}

const STATUS_NORMALIZE: Record<string, PositionStatus> = {
  active: "ACTIVE",
  open: "ACTIVE",
  held: "ACTIVE",
  dead: "DEAD",
  written: "DEAD",
  worthless: "DEAD",
  disposed: "DISPOSED",
  sold: "DISPOSED",
  exited: "EXITED",
  exit: "EXITED",
  ipo: "EXITED",
  acquired: "EXITED",
};

export function normalizeStatus(raw: unknown): PositionStatus {
  if (typeof raw !== "string") return "ACTIVE";
  return STATUS_NORMALIZE[raw.trim().toLowerCase()] ?? "ACTIVE";
}

export function parseMoney(raw: unknown): number {
  if (typeof raw === "number") return raw;
  if (typeof raw !== "string") return 0;
  const cleaned = raw.replace(/[$,\s]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export function parseNumber(raw: unknown): number {
  if (typeof raw === "number") return raw;
  if (typeof raw !== "string") return 0;
  const n = Number(raw.replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
}

export function parseDate(raw: unknown): Date | null {
  if (raw instanceof Date) return Number.isNaN(raw.getTime()) ? null : raw;
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Force UTC for ISO YYYY-MM-DD to avoid TZ drift.
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed + "T00:00:00Z" : trimmed;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}
