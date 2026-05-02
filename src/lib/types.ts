// Shared type definitions for MarkZero
// Mirrors the Prisma schema in ARCHITECTURE.md but lives in TS for the frontend.

export type Plan = "FREE" | "PRO" | "CONCIERGE";

export type SecurityType =
  | "COMMON_STOCK"
  | "PREFERRED_STOCK"
  | "SAFE"
  | "CONVERTIBLE_NOTE"
  | "LLC_INTEREST"
  | "OTHER";

export type PositionStatus = "ACTIVE" | "DEAD" | "DISPOSED" | "EXITED";

export type HealthClassification =
  | "ALIVE"
  | "ZOMBIE"
  | "DYING"
  | "DEAD"
  | "UNKNOWN";

export type TaxTreatment =
  | "SECTION_165G"
  | "SECTION_1244"
  | "SECTION_1202_QSBS"
  | "SECTION_1001"
  | "MANUAL_REVIEW"
  | "NONE";

export interface Position {
  id: string;
  userId: string;
  companyName: string;
  ticker: string | null;
  securityType: SecurityType;
  sharesOrUnits: number;
  costBasis: number;
  acquisitionDate: Date;
  status: PositionStatus;
  lastValuation: number | null;
  lastFundingDate: Date | null;
  founderActive: boolean;
  websiteAlive: boolean;
  bankruptcyFiled: boolean;
  deadOnDate: Date | null;
  dissolutionEvidence: string | null;
  qsbsEligible: boolean;
  ordinaryLossEligible: boolean;
  notes: string | null;
  healthClassification: HealthClassification;
  taxTreatment: TaxTreatment;
  createdAt: Date;
  updatedAt: Date;
}

export interface ClassifierOutput {
  output: string;
  confidence: number;
  reasoning: string;
  ruleApplied: string;
}

export interface PortfolioStats {
  totalPositions: number;
  totalCostBasis: number;
  estimatedWriteOff: number;
  deadCount: number;
  dyingCount: number;
  zombieCount: number;
  aliveCount: number;
  unknownCount: number;
  qsbsEligibleCount: number;
}

export const SECURITY_TYPE_LABELS: Record<SecurityType, string> = {
  COMMON_STOCK: "Common stock",
  PREFERRED_STOCK: "Preferred stock",
  SAFE: "SAFE",
  CONVERTIBLE_NOTE: "Convertible note",
  LLC_INTEREST: "LLC interest",
  OTHER: "Other",
};

export const STATUS_LABELS: Record<PositionStatus, string> = {
  ACTIVE: "Active",
  DEAD: "Dead",
  DISPOSED: "Disposed",
  EXITED: "Exited",
};

export const HEALTH_LABELS: Record<HealthClassification, string> = {
  ALIVE: "Alive",
  ZOMBIE: "Zombie",
  DYING: "Dying",
  DEAD: "Dead",
  UNKNOWN: "Unknown",
};

export const TAX_TREATMENT_LABELS: Record<TaxTreatment, string> = {
  SECTION_165G: "§165(g) worthless",
  SECTION_1244: "§1244 ordinary",
  SECTION_1202_QSBS: "§1202 QSBS",
  SECTION_1001: "§1001 disposition",
  MANUAL_REVIEW: "Manual review",
  NONE: "Not classified",
};

export const TAX_TREATMENT_REASONING: Record<TaxTreatment, string> = {
  SECTION_165G:
    "Security deemed fully worthless with substantiation; capital loss under §165(g), deemed sold last day of tax year.",
  SECTION_1244:
    "Original-issuance C-corp small-business stock loss ≤$50K solo / $100K joint qualifies for §1244 ordinary loss. Confirm $1M aggregate capital test.",
  SECTION_1202_QSBS:
    "Held >5 years on qualifying small-business stock; potential gain exclusion. Confirm 5-year hold and active business test with CPA.",
  SECTION_1001:
    "Disposed via sale; capital loss recognized under §1001 in year of disposition.",
  MANUAL_REVIEW:
    "Insufficient signal or non-standard security (SAFE/note/LLC interest). Likely capital loss treatment via §165(g) or §1001 once disposition or worthlessness is confirmed; consult your CPA.",
  NONE: "Not yet classified.",
};
