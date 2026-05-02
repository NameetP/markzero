// Seed: 1 demo user with 3 positions — alive (Linear), dying (Northwind SAFE),
// dead with bankruptcy (Helix Robotics). Re-runs are idempotent: deletes
// the demo user's data first.

import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

function resolveSqliteUrl(): string {
  const raw = process.env.DATABASE_URL ?? "file:./prisma/dev.db";
  if (raw === ":memory:" || raw.startsWith(":memory:")) return ":memory:";
  const stripped = raw.startsWith("file:") ? raw.slice("file:".length) : raw;
  if (path.isAbsolute(stripped)) return stripped;
  return path.resolve(process.cwd(), stripped);
}

const yearsAgo = (years: number, monthsExtra = 0): Date => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - years);
  d.setMonth(d.getMonth() - monthsExtra);
  return d;
};

async function main() {
  const adapter = new PrismaBetterSqlite3({ url: resolveSqliteUrl() });
  const prisma = new PrismaClient({ adapter });

  const demoEmail = "demo@markzero.com";
  const demoClerkId = "user_demo_seed";

  // Reset demo user.
  await prisma.user.deleteMany({ where: { email: demoEmail } });

  const user = await prisma.user.create({
    data: {
      email: demoEmail,
      clerkId: demoClerkId,
      plan: "FREE",
    },
  });

  await prisma.position.createMany({
    data: [
      {
        userId: user.id,
        companyName: "Linear",
        ticker: null,
        securityType: "PREFERRED_STOCK",
        sharesOrUnits: 25000,
        costBasis: 25000,
        acquisitionDate: yearsAgo(6, 2),
        status: "ACTIVE",
        lastValuation: 400000,
        lastFundingDate: yearsAgo(0, 8),
        founderActive: true,
        websiteAlive: true,
        bankruptcyFiled: false,
        deadOnDate: null,
        dissolutionEvidence: null,
        qsbsEligible: true,
        ordinaryLossEligible: false,
        notes: "AngelList syndicate, Series A.",
        healthClassification: "ALIVE",
        taxTreatment: "SECTION_1202_QSBS",
      },
      {
        userId: user.id,
        companyName: "Northwind Audio",
        ticker: null,
        securityType: "SAFE",
        sharesOrUnits: 1,
        costBasis: 15000,
        acquisitionDate: yearsAgo(3, 5),
        status: "ACTIVE",
        lastValuation: null,
        lastFundingDate: yearsAgo(2, 9),
        founderActive: true,
        websiteAlive: false,
        bankruptcyFiled: false,
        deadOnDate: null,
        dissolutionEvidence: null,
        qsbsEligible: false,
        ordinaryLossEligible: false,
        notes:
          "Pre-priced SAFE, never converted. Site offline but founder still tweets.",
        healthClassification: "DYING",
        taxTreatment: "MANUAL_REVIEW",
      },
      {
        userId: user.id,
        companyName: "Helix Robotics",
        ticker: null,
        securityType: "COMMON_STOCK",
        sharesOrUnits: 5000,
        costBasis: 12500,
        acquisitionDate: yearsAgo(4, 6),
        status: "DEAD",
        lastValuation: 0,
        lastFundingDate: yearsAgo(3, 2),
        founderActive: false,
        websiteAlive: false,
        bankruptcyFiled: true,
        deadOnDate: yearsAgo(0, 3),
        dissolutionEvidence:
          "Ch. 7 bankruptcy petition filed 2026-01-12 (Del. Bankr. Ct., Case 26-10142). Trustee letter on file confirming no equity recovery.",
        qsbsEligible: false,
        ordinaryLossEligible: true,
        notes: "Hardware company, ran out of runway after Series A.",
        healthClassification: "DEAD",
        taxTreatment: "SECTION_1244",
      },
    ],
  });

  console.log(`Seeded user ${user.email} (id ${user.id}) with 3 positions.`);
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
