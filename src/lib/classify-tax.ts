// Rule-based tax-treatment classifier — pure function.
// Decision tree per ARCHITECTURE.md.

import type { ClassifierOutput, Position } from "./types";
import { monthsBetween } from "./format";

type TaxInputs = Pick<
  Position,
  | "securityType"
  | "status"
  | "healthClassification"
  | "acquisitionDate"
  | "qsbsEligible"
  | "ordinaryLossEligible"
  | "costBasis"
  | "dissolutionEvidence"
>;

export function classifyTax(p: TaxInputs): ClassifierOutput {
  const holdingMonths = monthsBetween(new Date(p.acquisitionDate));
  const isOriginalIssuance =
    p.securityType === "COMMON_STOCK" || p.securityType === "PREFERRED_STOCK";
  const isCCorpEquity = isOriginalIssuance;
  const isFullyWorthless =
    p.healthClassification === "DEAD" &&
    p.dissolutionEvidence != null &&
    p.dissolutionEvidence.trim().length > 0;
  const isDisposed = p.status === "DISPOSED";

  // Branch A — §1202 QSBS (gain candidate, NOT a loss path)
  if (
    holdingMonths > 60 &&
    isOriginalIssuance &&
    p.qsbsEligible &&
    p.status !== "DEAD"
  ) {
    return {
      output: "SECTION_1202_QSBS",
      confidence: 0.7,
      ruleApplied: "tax.qsbs.5yr_original_issuance",
      reasoning:
        "Held >5 years on qualifying small-business stock; potential gain exclusion. Confirm 5-year hold and active business test with CPA.",
    };
  }

  // Branch B — §1244 ordinary loss
  if (
    isOriginalIssuance &&
    isCCorpEquity &&
    p.ordinaryLossEligible &&
    p.costBasis <= 50000 &&
    (p.healthClassification === "DEAD" || isDisposed)
  ) {
    return {
      output: "SECTION_1244",
      confidence: 0.75,
      ruleApplied: "tax.1244.original_issuance_under_cap",
      reasoning:
        "Original-issuance C-corp small-business stock loss ≤$50K solo / $100K joint qualifies for §1244 ordinary loss. Confirm $1M aggregate capital test.",
    };
  }

  // Branch C — §1001 disposition (sale path)
  if (isDisposed) {
    return {
      output: "SECTION_1001",
      confidence: 0.9,
      ruleApplied: "tax.1001.disposition",
      reasoning:
        "Disposed via sale; capital loss recognized under §1001 in year of disposition.",
    };
  }

  // Branch D — §165(g) worthless securities
  if (isFullyWorthless && isCCorpEquity) {
    return {
      output: "SECTION_165G",
      confidence: 0.7,
      ruleApplied: "tax.165g.worthless_with_evidence",
      reasoning:
        "Security deemed fully worthless with substantiation; capital loss under §165(g), deemed sold last day of tax year.",
    };
  }

  // Branch E — manual review
  return {
    output: "MANUAL_REVIEW",
    confidence: 0.2,
    ruleApplied: "tax.manual.insufficient_signal",
    reasoning:
      "Insufficient signal or non-standard security (SAFE/note/LLC interest). Likely capital loss treatment via §165(g) or §1001 once disposition or worthlessness is confirmed; consult your CPA.",
  };
}
