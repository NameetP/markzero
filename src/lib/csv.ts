// CSV parser — papaparse wrapper. Server-side only.

import Papa from "papaparse";
import type { SecurityType, PositionStatus } from "./types";
import {
  mapHeaders,
  normalizeSecurityType,
  normalizeStatus,
  parseDate,
  parseMoney,
  parseNumber,
  type MappedField,
} from "./csv-templates";

export const MAX_CSV_ROWS = 500;
export const MAX_CSV_BYTES = 2 * 1024 * 1024; // 2 MB

export interface ParsedPositionRow {
  companyName: string;
  ticker: string | null;
  securityType: SecurityType;
  sharesOrUnits: number;
  costBasis: number;
  acquisitionDate: Date;
  status: PositionStatus;
  notes: string | null;
}

export interface CsvParseResult {
  rows: ParsedPositionRow[];
  skipped: number;
  errors: string[];
  rawHeaders: string[];
  headerMap: Record<string, MappedField>;
}

export function parsePositionsCsv(text: string): CsvParseResult {
  const errors: string[] = [];
  const parsed = Papa.parse<Record<string, unknown>>(text, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: false,
    transformHeader: (h: string) => h.trim(),
  });

  if (parsed.errors.length > 0) {
    for (const e of parsed.errors.slice(0, 5)) {
      errors.push(`row ${e.row}: ${e.message}`);
    }
  }

  const headers = parsed.meta.fields ?? [];
  const headerMap = mapHeaders(headers);

  const findCol = (target: MappedField): string | null => {
    for (const [h, f] of Object.entries(headerMap)) {
      if (f === target) return h;
    }
    return null;
  };

  const colCompany = findCol("companyName");
  const colTicker = findCol("ticker");
  const colType = findCol("securityType");
  const colShares = findCol("sharesOrUnits");
  const colCost = findCol("costBasis");
  const colDate = findCol("acquisitionDate");
  const colStatus = findCol("status");
  const colNotes = findCol("notes");

  if (!colCompany || !colCost || !colDate) {
    errors.push(
      "CSV must include columns mappable to: company name, cost basis, acquisition date."
    );
    return { rows: [], skipped: 0, errors, rawHeaders: headers, headerMap };
  }

  const rows: ParsedPositionRow[] = [];
  let skipped = 0;

  for (let i = 0; i < parsed.data.length; i++) {
    if (rows.length >= MAX_CSV_ROWS) {
      errors.push(`Row cap of ${MAX_CSV_ROWS} reached; remaining rows skipped.`);
      break;
    }
    const r = parsed.data[i];
    const companyName = String(r[colCompany] ?? "").trim();
    const costBasis = parseMoney(r[colCost]);
    const acquisitionDate = parseDate(r[colDate]);
    if (!companyName || !acquisitionDate || costBasis <= 0) {
      skipped++;
      if (errors.length < 10) {
        errors.push(
          `Row ${i + 2}: missing company / cost basis / acquisition date — skipped.`
        );
      }
      continue;
    }
    rows.push({
      companyName,
      ticker: colTicker ? String(r[colTicker] ?? "").trim() || null : null,
      securityType: colType ? normalizeSecurityType(r[colType]) : "OTHER",
      sharesOrUnits: colShares ? parseNumber(r[colShares]) : 0,
      costBasis,
      acquisitionDate,
      status: colStatus ? normalizeStatus(r[colStatus]) : "ACTIVE",
      notes: colNotes ? String(r[colNotes] ?? "").trim() || null : null,
    });
  }

  return { rows, skipped, errors, rawHeaders: headers, headerMap };
}
