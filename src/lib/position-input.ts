// Zod schema + helpers for Position input. Lives outside actions/ so it can
// be exported as a value (server-action files can only export async functions).

import { z } from "zod";

const SECURITY_TYPES = [
  "COMMON_STOCK",
  "PREFERRED_STOCK",
  "SAFE",
  "CONVERTIBLE_NOTE",
  "LLC_INTEREST",
  "OTHER",
] as const;

const STATUSES = ["ACTIVE", "DEAD", "DISPOSED", "EXITED"] as const;

const dateInput = z.preprocess(
  (v) => {
    if (v === null || v === undefined || v === "") return null;
    if (v instanceof Date) return v;
    if (typeof v !== "string") return null;
    const trimmed = v.trim();
    if (!trimmed) return null;
    const iso = /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed + "T00:00:00Z" : trimmed;
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? null : d;
  },
  z.union([z.date(), z.null()])
);

const requiredDateInput = z.preprocess(
  (v) => {
    if (v instanceof Date) return v;
    if (typeof v === "string" && v.trim()) {
      const trimmed = v.trim();
      const iso = /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed + "T00:00:00Z" : trimmed;
      const d = new Date(iso);
      return Number.isNaN(d.getTime()) ? undefined : d;
    }
    return undefined;
  },
  z.date()
);

const numericInput = z.preprocess(
  (v) => {
    if (typeof v === "number") return v;
    if (typeof v === "string" && v.trim() !== "") {
      const n = Number(v.replace(/[$,\s]/g, ""));
      return Number.isFinite(n) ? n : undefined;
    }
    return undefined;
  },
  z.number().nonnegative()
);

const optionalNumericInput = z.preprocess(
  (v) => {
    if (v === null || v === undefined || v === "") return null;
    if (typeof v === "number") return v;
    if (typeof v === "string") {
      const trimmed = v.trim();
      if (!trimmed) return null;
      const n = Number(trimmed.replace(/[$,\s]/g, ""));
      return Number.isFinite(n) ? n : null;
    }
    return null;
  },
  z.union([z.number(), z.null()])
);

const booleanInput = z.preprocess((v) => {
  if (typeof v === "boolean") return v;
  if (v === "on" || v === "true" || v === "1" || v === 1) return true;
  if (
    v === "off" ||
    v === "false" ||
    v === "0" ||
    v === 0 ||
    v === undefined ||
    v === null ||
    v === ""
  )
    return false;
  return Boolean(v);
}, z.boolean());

const optionalString = z.preprocess(
  (v) => {
    if (v === null || v === undefined) return null;
    if (typeof v !== "string") return null;
    const t = v.trim();
    return t === "" ? null : t;
  },
  z.union([z.string(), z.null()])
);

export const PositionInputSchema = z.object({
  companyName: z.string().min(1).max(200),
  ticker: optionalString,
  securityType: z.enum(SECURITY_TYPES),
  sharesOrUnits: numericInput,
  costBasis: numericInput,
  acquisitionDate: requiredDateInput,
  status: z.enum(STATUSES).default("ACTIVE"),
  lastValuation: optionalNumericInput,
  lastFundingDate: dateInput,
  founderActive: booleanInput.default(true),
  websiteAlive: booleanInput.default(true),
  bankruptcyFiled: booleanInput.default(false),
  deadOnDate: dateInput,
  dissolutionEvidence: optionalString,
  qsbsEligible: booleanInput.default(false),
  ordinaryLossEligible: booleanInput.default(false),
  notes: optionalString,
});

export type PositionInput = z.infer<typeof PositionInputSchema>;

// Fields that, if changed, should trigger a re-classification.
export const CLASSIFIER_FIELDS = new Set<keyof PositionInput>([
  "securityType",
  "status",
  "lastFundingDate",
  "founderActive",
  "websiteAlive",
  "bankruptcyFiled",
  "deadOnDate",
  "dissolutionEvidence",
  "qsbsEligible",
  "ordinaryLossEligible",
  "costBasis",
  "acquisitionDate",
]);
