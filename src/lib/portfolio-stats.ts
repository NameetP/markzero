// Pure helpers that compute dashboard stats from a Position list.
// Works for either Prisma rows or the legacy mock-data shape.

import type {
  HealthClassification,
  PortfolioStats,
  TaxTreatment,
} from "./types";

interface PositionLike {
  costBasis: number;
  status: string;
  healthClassification: HealthClassification | string;
  taxTreatment: TaxTreatment | string;
  qsbsEligible: boolean;
}

export function computePortfolioStats(
  positions: PositionLike[]
): PortfolioStats {
  const counts: Record<HealthClassification, number> = {
    ALIVE: 0,
    ZOMBIE: 0,
    DYING: 0,
    DEAD: 0,
    UNKNOWN: 0,
  };
  let totalCostBasis = 0;
  let estimatedWriteOff = 0;
  let qsbsEligibleCount = 0;
  for (const p of positions) {
    const h = p.healthClassification as HealthClassification;
    if (counts[h] !== undefined) counts[h]++;
    totalCostBasis += p.costBasis;
    if (h === "DEAD" || p.status === "DISPOSED") {
      estimatedWriteOff += p.costBasis;
    }
    if (p.qsbsEligible) qsbsEligibleCount++;
  }
  return {
    totalPositions: positions.length,
    totalCostBasis,
    estimatedWriteOff,
    deadCount: counts.DEAD,
    dyingCount: counts.DYING,
    zombieCount: counts.ZOMBIE,
    aliveCount: counts.ALIVE,
    unknownCount: counts.UNKNOWN,
    qsbsEligibleCount,
  };
}

export function computeTaxTreatmentBreakdown(
  positions: PositionLike[]
): { treatment: TaxTreatment; count: number; totalLoss: number }[] {
  const map = new Map<TaxTreatment, { count: number; totalLoss: number }>();
  for (const p of positions) {
    const isLossPath =
      p.healthClassification === "DEAD" || p.status === "DISPOSED";
    if (!isLossPath && p.taxTreatment !== "SECTION_1202_QSBS") continue;
    const t = p.taxTreatment as TaxTreatment;
    const existing = map.get(t) ?? { count: 0, totalLoss: 0 };
    existing.count++;
    if (isLossPath) existing.totalLoss += p.costBasis;
    map.set(t, existing);
  }
  return Array.from(map.entries()).map(([treatment, data]) => ({
    treatment,
    count: data.count,
    totalLoss: data.totalLoss,
  }));
}
