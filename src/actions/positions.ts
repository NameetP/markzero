"use server";

// Position server actions: create / update / delete / reclassify.
// Each one performs auth, owner check, validation, classifier runs, audit log.

import { revalidatePath } from "next/cache";
import type { Position } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { ApiError } from "@/lib/api-error";
import { createAuditLog } from "@/lib/audit-log";
import { classifyHealth } from "@/lib/classify-health";
import { classifyTax } from "@/lib/classify-tax";
import {
  CLASSIFIER_FIELDS,
  PositionInputSchema,
  type PositionInput,
} from "@/lib/position-input";
import type { HealthClassification, TaxTreatment } from "@/lib/types";

// ── Helpers ────────────────────────────────────────────────────────────────

async function persistClassifications(position: Position): Promise<{
  health: HealthClassification;
  tax: TaxTreatment;
}> {
  const healthResult = classifyHealth({
    bankruptcyFiled: position.bankruptcyFiled,
    deadOnDate: position.deadOnDate,
    websiteAlive: position.websiteAlive,
    founderActive: position.founderActive,
    lastFundingDate: position.lastFundingDate,
  });

  // Tax classifier needs the *new* health value, so persist health first.
  const updatedHealth = healthResult.output as HealthClassification;
  const taxResult = classifyTax({
    securityType: position.securityType,
    status: position.status,
    healthClassification: updatedHealth,
    acquisitionDate: position.acquisitionDate,
    qsbsEligible: position.qsbsEligible,
    ordinaryLossEligible: position.ordinaryLossEligible,
    costBasis: position.costBasis,
    dissolutionEvidence: position.dissolutionEvidence,
  });
  const updatedTax = taxResult.output as TaxTreatment;

  await prisma.$transaction([
    prisma.classificationRule.create({
      data: {
        positionId: position.id,
        classifier: "health",
        ruleApplied: healthResult.ruleApplied,
        output: healthResult.output,
        confidence: healthResult.confidence,
        reasoning: healthResult.reasoning,
        inputsJson: JSON.stringify({
          bankruptcyFiled: position.bankruptcyFiled,
          deadOnDate: position.deadOnDate,
          websiteAlive: position.websiteAlive,
          founderActive: position.founderActive,
          lastFundingDate: position.lastFundingDate,
        }),
      },
    }),
    prisma.classificationRule.create({
      data: {
        positionId: position.id,
        classifier: "tax",
        ruleApplied: taxResult.ruleApplied,
        output: taxResult.output,
        confidence: taxResult.confidence,
        reasoning: taxResult.reasoning,
        inputsJson: JSON.stringify({
          securityType: position.securityType,
          status: position.status,
          healthClassification: updatedHealth,
          acquisitionDate: position.acquisitionDate,
          qsbsEligible: position.qsbsEligible,
          ordinaryLossEligible: position.ordinaryLossEligible,
          costBasis: position.costBasis,
          dissolutionEvidence: position.dissolutionEvidence,
        }),
      },
    }),
    prisma.position.update({
      where: { id: position.id },
      data: {
        healthClassification: updatedHealth,
        taxTreatment: updatedTax,
      },
    }),
  ]);

  return { health: updatedHealth, tax: updatedTax };
}

// ── Actions ────────────────────────────────────────────────────────────────

export async function createPosition(input: unknown): Promise<{ id: string }> {
  const user = await getCurrentUser();
  const data = PositionInputSchema.parse(input);

  const position = await prisma.position.create({
    data: {
      ...data,
      userId: user.id,
    },
  });

  await persistClassifications(position);
  await createAuditLog({
    userId: user.id,
    action: "position.create",
    entityType: "Position",
    entityId: position.id,
    metadata: { companyName: position.companyName },
  });

  revalidatePath("/app/portfolio");
  revalidatePath("/app/dashboard");
  return { id: position.id };
}

export async function updatePosition(
  id: string,
  input: unknown
): Promise<{ id: string }> {
  const user = await getCurrentUser();
  const existing = await prisma.position.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    throw new ApiError(404, "Position not found", "not_found");
  }
  if (existing.userId !== user.id) {
    throw new ApiError(403, "Forbidden", "forbidden");
  }

  const data = PositionInputSchema.partial().parse(input);
  const updated = await prisma.position.update({
    where: { id },
    data,
  });

  // Re-classify if any classifier-relevant field changed.
  const changed = (Object.keys(data) as Array<keyof PositionInput>).some((k) =>
    CLASSIFIER_FIELDS.has(k)
  );
  if (changed) {
    await persistClassifications(updated);
  }

  await createAuditLog({
    userId: user.id,
    action: "position.update",
    entityType: "Position",
    entityId: id,
    metadata: { fields: Object.keys(data) },
  });

  revalidatePath("/app/portfolio");
  revalidatePath(`/app/portfolio/${id}`);
  revalidatePath("/app/dashboard");
  return { id };
}

export async function deletePosition(id: string): Promise<{ id: string }> {
  const user = await getCurrentUser();
  const existing = await prisma.position.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    throw new ApiError(404, "Position not found", "not_found");
  }
  if (existing.userId !== user.id) {
    throw new ApiError(403, "Forbidden", "forbidden");
  }

  await prisma.position.update({
    where: { id },
    data: { deletedAt: new Date() },
  });

  await createAuditLog({
    userId: user.id,
    action: "position.delete",
    entityType: "Position",
    entityId: id,
  });

  revalidatePath("/app/portfolio");
  revalidatePath("/app/dashboard");
  return { id };
}

export async function reclassifyPosition(id: string): Promise<{
  id: string;
  health: HealthClassification;
  tax: TaxTreatment;
}> {
  const user = await getCurrentUser();
  const existing = await prisma.position.findUnique({ where: { id } });
  if (!existing || existing.deletedAt) {
    throw new ApiError(404, "Position not found", "not_found");
  }
  if (existing.userId !== user.id) {
    throw new ApiError(403, "Forbidden", "forbidden");
  }

  const result = await persistClassifications(existing);
  await createAuditLog({
    userId: user.id,
    action: "position.reclassify",
    entityType: "Position",
    entityId: id,
    metadata: result,
  });

  revalidatePath(`/app/portfolio/${id}`);
  revalidatePath("/app/portfolio");
  revalidatePath("/app/dashboard");
  return { id, ...result };
}
