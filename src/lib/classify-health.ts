// Rule-based health classifier — pure function.
// Mirrors the rules in ARCHITECTURE.md.

import type { ClassifierOutput, Position } from "./types";
import { monthsBetween } from "./format";

type HealthInputs = Pick<
  Position,
  | "bankruptcyFiled"
  | "deadOnDate"
  | "websiteAlive"
  | "founderActive"
  | "lastFundingDate"
>;

export function classifyHealth(p: HealthInputs): ClassifierOutput {
  const monthsSinceFunding = p.lastFundingDate
    ? monthsBetween(new Date(p.lastFundingDate))
    : null;

  // Rule 1 — DEAD (highest confidence)
  if (p.bankruptcyFiled || p.deadOnDate != null) {
    return {
      output: "DEAD",
      confidence: 1.0,
      ruleApplied: "health.dead.bankruptcy_or_dissolved",
      reasoning:
        "Bankruptcy filed or formal dissolution recorded. §165(g) substantiation likely available.",
    };
  }

  // Rule 2 — DEAD (strong signals)
  if (!p.websiteAlive && !p.founderActive) {
    return {
      output: "DEAD",
      confidence: 0.85,
      ruleApplied: "health.dead.website_and_founder_dark",
      reasoning:
        "Website offline and founder inactive on professional networks. Recommend documenting an identifiable event before claiming worthlessness.",
    };
  }

  // Rule 3 — DEAD (stale)
  if (monthsSinceFunding != null && monthsSinceFunding > 48) {
    return {
      output: "DEAD",
      confidence: 0.75,
      ruleApplied: "health.dead.no_funding_48mo",
      reasoning:
        "No funding event in over 4 years. Historically a strong dead-company signal, but IRS still requires a specific identifiable event for §165(g) treatment.",
    };
  }

  // Rule 4 — DYING
  if (
    monthsSinceFunding != null &&
    monthsSinceFunding > 24 &&
    (!p.websiteAlive || !p.founderActive)
  ) {
    return {
      output: "DYING",
      confidence: 0.7,
      ruleApplied: "health.dying.stale_with_dark_signal",
      reasoning:
        "Last funding over 24 months ago combined with at least one dark signal (website or founder). Watch list for next tax year.",
    };
  }

  // Rule 5 — DYING (no signals)
  if (monthsSinceFunding != null && monthsSinceFunding > 24) {
    return {
      output: "DYING",
      confidence: 0.55,
      ruleApplied: "health.dying.no_funding_24mo",
      reasoning:
        "No funding in over 24 months despite operating signals. Often a precursor to a quiet wind-down.",
    };
  }

  // Rule 6 — ZOMBIE
  if (
    p.founderActive &&
    p.websiteAlive &&
    monthsSinceFunding != null &&
    monthsSinceFunding > 18
  ) {
    return {
      output: "ZOMBIE",
      confidence: 0.6,
      ruleApplied: "health.zombie.alive_but_no_funding",
      reasoning:
        "Operating signals are intact but the last funding round is over 18 months stale. Lifestyle path — usually not heading to a venture-style outcome.",
    };
  }

  // Rule 7 — ALIVE
  if (
    p.founderActive &&
    p.websiteAlive &&
    (monthsSinceFunding == null || monthsSinceFunding <= 24)
  ) {
    return {
      output: "ALIVE",
      confidence: 0.8,
      ruleApplied: "health.alive.recent_signals",
      reasoning:
        "Founder active, website operational, and recent or no funding event. No write-off action needed.",
    };
  }

  // Default — UNKNOWN
  return {
    output: "UNKNOWN",
    confidence: 0.3,
    ruleApplied: "health.unknown.insufficient_signal",
    reasoning:
      "Insufficient data. Add last-funding date and website / founder status to improve classification.",
  };
}
