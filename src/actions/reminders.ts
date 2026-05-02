"use server";

// Toggle the user's tax-season reminder opt-in.

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { createAuditLog } from "@/lib/audit-log";

export async function toggleTaxReminder(optIn: boolean): Promise<{ optIn: boolean }> {
  const user = await getCurrentUser();
  await prisma.user.update({
    where: { id: user.id },
    data: { taxReminderOptIn: optIn },
  });
  await createAuditLog({
    userId: user.id,
    action: "settings.toggle_reminder",
    entityType: "User",
    entityId: user.id,
    metadata: { optIn },
  });
  revalidatePath("/app/settings");
  return { optIn };
}
