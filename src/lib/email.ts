// Email helper — Resend SDK wrapper.
// In dev (no RESEND_API_KEY), sends become console.log no-ops so the rest of
// the flow stays exercisable.

import { Resend } from "resend";
import { DISCLAIMER_EMAIL_FOOTER } from "./disclaimers";

let resendClient: Resend | null = null;
function client(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null;
  if (!resendClient) {
    resendClient = new Resend(process.env.RESEND_API_KEY);
  }
  return resendClient;
}

const FROM =
  process.env.RESEND_FROM_EMAIL || "MarkZero <hello@markzero.com>";

export interface WaitlistEmailInput {
  to: string;
  plan: "PRO" | "CONCIERGE";
}

export async function sendWaitlistConfirmation(
  input: WaitlistEmailInput
): Promise<{ id: string | null; sent: boolean }> {
  const planLabel = input.plan === "CONCIERGE" ? "Concierge ($499/yr)" : "Pro ($99/yr)";
  const subject = `You're on the MarkZero ${input.plan === "CONCIERGE" ? "Concierge" : "Pro"} waitlist`;
  const text = `Thanks for joining the waitlist for MarkZero ${planLabel}.

You will get a personal note from the founder when ${planLabel} opens — usually within 24 hours of an invite slot opening up.

In the meantime: if you have a portfolio CSV you want pre-classified for tax season 2027, reply to this email with it attached. We will run it manually and send back a write-off rollup.

— Nameet
Founder, MarkZero

—

${DISCLAIMER_EMAIL_FOOTER}
`;

  const html = `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0a0a0a; max-width: 540px; line-height: 1.55;">
  <p>Thanks for joining the waitlist for MarkZero ${escapeHtml(planLabel)}.</p>
  <p>You will get a personal note from the founder when ${escapeHtml(planLabel)} opens — usually within 24 hours of an invite slot opening up.</p>
  <p>In the meantime: if you have a portfolio CSV you want pre-classified for tax season 2027, reply to this email with it attached. We will run it manually and send back a write-off rollup.</p>
  <p style="margin-top: 24px;">— Nameet<br /><span style="color: #555;">Founder, MarkZero</span></p>
  <hr style="border: none; border-top: 1px solid #ddd; margin: 32px 0 20px;" />
  <p style="font-size: 11px; color: #777; line-height: 1.5;">${escapeHtml(DISCLAIMER_EMAIL_FOOTER)}</p>
</div>`;

  const c = client();
  if (!c) {
    console.log(`[email] (no RESEND_API_KEY) → would send "${subject}" to ${input.to}`);
    return { id: null, sent: false };
  }

  try {
    const result = await c.emails.send({
      from: FROM,
      to: input.to,
      subject,
      text,
      html,
    });
    return { id: result.data?.id ?? null, sent: true };
  } catch (e) {
    console.warn("[email] send failed:", e);
    return { id: null, sent: false };
  }
}

export interface FounderAlertInput {
  subject: string;
  body: string;
}

export async function sendFounderAlert(
  input: FounderAlertInput
): Promise<{ sent: boolean }> {
  const to = process.env.FOUNDER_ALERT_EMAIL || "nameetpotnis@gmail.com";
  const c = client();
  if (!c) {
    console.log(`[email/founder-alert] would send "${input.subject}" to ${to}\n${input.body}`);
    return { sent: false };
  }
  try {
    await c.emails.send({
      from: FROM,
      to,
      subject: `[MarkZero alert] ${input.subject}`,
      text: input.body,
    });
    return { sent: true };
  } catch (e) {
    console.warn("[email/founder-alert] send failed:", e);
    return { sent: false };
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
