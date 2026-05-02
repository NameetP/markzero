// Audit log helper. Every mutation calls this.

import { prisma } from "./prisma";

export interface AuditLogInput {
  userId: string | null;
  action: string; // e.g. "position.create", "csv.import"
  entityType?: string | null;
  entityId?: string | null;
  metadata?: Record<string, unknown> | null;
}

export async function createAuditLog(input: AuditLogInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: input.userId ?? null,
        action: input.action,
        entityType: input.entityType ?? null,
        entityId: input.entityId ?? null,
        metadata: input.metadata ? JSON.stringify(input.metadata) : null,
      },
    });
  } catch (e) {
    // Never let audit logging break the user-visible operation.
    console.warn("[audit-log] failed:", e);
  }
}
