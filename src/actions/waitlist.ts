"use server";

// Waitlist join — server action variant. Mirrors POST /api/waitlist.

import { headers } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  __internal,
  checkWaitlistRequest,
  detectAnomaly,
  hashIp,
  isEmailCapReached,
  logBlockedAttempt,
} from "@/lib/signup-guard";
import { sendFounderAlert, sendWaitlistConfirmation } from "@/lib/email";
import { createAuditLog } from "@/lib/audit-log";

const WaitlistInputSchema = z.object({
  email: z.string().email().max(254),
  plan: z.enum(["PRO", "CONCIERGE"]).default("PRO"),
  source: z.string().max(40).optional().nullable(),
  honeypot: z.unknown().optional(),
});

export interface WaitlistResult {
  ok: true;
}

async function getIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown"
  );
}

/**
 * Always returns { ok: true } regardless of whether the entry was accepted —
 * never leaks which check failed (per Tovi pattern).
 */
export async function joinWaitlist(input: unknown): Promise<WaitlistResult> {
  const ip = await getIp();
  let parsed: z.infer<typeof WaitlistInputSchema>;
  try {
    parsed = WaitlistInputSchema.parse(input);
  } catch {
    logBlockedAttempt({ ip, email: "(invalid)", reason: "validation.shape" });
    return { ok: true };
  }

  const guard = checkWaitlistRequest({
    ip,
    email: parsed.email,
    honeypot: parsed.honeypot,
  });
  if (!guard.ok) {
    logBlockedAttempt({
      ip,
      email: parsed.email,
      reason: guard.reason ?? "blocked",
      honeypot: Boolean(parsed.honeypot),
    });
    return { ok: true };
  }

  // Daily cap — log + alert but still pretend success.
  if (isEmailCapReached()) {
    logBlockedAttempt({ ip, email: parsed.email, reason: "rate.daily_email_cap" });
    await sendFounderAlert({
      subject: "Waitlist daily email cap reached",
      body: `Daily Resend send cap reached. Next request from ${hashIp(ip)} for ${parsed.email}.`,
    });
    return { ok: true };
  }

  __internal.recordAttempt(ip);

  // Persist the waitlist entry.
  await prisma.waitlistEntry.create({
    data: {
      email: parsed.email.toLowerCase(),
      plan: parsed.plan,
      source: parsed.source ?? null,
      ipHash: hashIp(ip),
    },
  });

  // Send confirmation (no-op when RESEND_API_KEY missing).
  const sendResult = await sendWaitlistConfirmation({
    to: parsed.email,
    plan: parsed.plan,
  });
  if (sendResult.sent) __internal.recordEmailSent();

  // Founder alert if we are in an anomaly window.
  if (detectAnomaly()) {
    await sendFounderAlert({
      subject: "Waitlist anomaly: >20 sends/min",
      body: `Waitlist send rate exceeded 20/min. Latest: ${parsed.email} from ${hashIp(ip)}. Investigate.`,
    });
  }

  await createAuditLog({
    userId: null,
    action: "waitlist.join",
    entityType: "WaitlistEntry",
    metadata: { plan: parsed.plan, source: parsed.source ?? null },
  });

  return { ok: true };
}
