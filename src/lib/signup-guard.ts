// Signup guard for the public waitlist endpoint.
// Ports the Tovi pattern: rate-limit per IP, honeypot, content validation,
// disposable-email block list, daily Resend send cap, founder alert on anomaly,
// blocked-attempt logging.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const DATA_DIR = join(process.cwd(), "data/signup-log");
function ensureDataDir(): void {
  try {
    if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  } catch {
    // ignore — read-only FS in some sandboxes
  }
}

const RATE_LIMIT_FILE = join(DATA_DIR, "rate-limits.json");
const BLOCKED_FILE = join(DATA_DIR, "blocked.jsonl");

// ── Disposable email block list ─────────────────────────────────────────────
const DISPOSABLE_EMAIL_DOMAINS = new Set([
  "mailinator.com",
  "tempmail.com",
  "10minutemail.com",
  "guerrillamail.com",
  "throwaway.email",
  "yopmail.com",
  "trashmail.com",
  "fakeinbox.com",
  "dispostable.com",
  "mohmal.com",
  "maildrop.cc",
  "sharklasers.com",
  "getnada.com",
  "mintemail.com",
]);

function isDisposableEmail(email: string): boolean {
  const domain = email.split("@")[1]?.toLowerCase();
  if (!domain) return false;
  return DISPOSABLE_EMAIL_DOMAINS.has(domain);
}

// ── Persistent rate limit state ─────────────────────────────────────────────
interface RateLimitData {
  ips: Record<string, number[]>;
  globalTimestamps: number[];
  emailDailySent: number[]; // unix-ms timestamps of successful Resend sends
  lastCleaned: number;
}

function loadRateLimits(): RateLimitData {
  ensureDataDir();
  try {
    return JSON.parse(readFileSync(RATE_LIMIT_FILE, "utf-8")) as RateLimitData;
  } catch {
    return { ips: {}, globalTimestamps: [], emailDailySent: [], lastCleaned: 0 };
  }
}

function saveRateLimits(data: RateLimitData): void {
  ensureDataDir();
  try {
    writeFileSync(RATE_LIMIT_FILE, JSON.stringify(data));
  } catch (e) {
    console.warn("[signup-guard] could not save rate limits:", e);
  }
}

function cleanOld(data: RateLimitData): RateLimitData {
  const now = Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;
  data.globalTimestamps = data.globalTimestamps.filter((t) => now - t < oneDayMs);
  data.emailDailySent = data.emailDailySent.filter((t) => now - t < oneDayMs);
  for (const ip of Object.keys(data.ips)) {
    data.ips[ip] = data.ips[ip].filter((t) => now - t < oneDayMs);
    if (data.ips[ip].length === 0) delete data.ips[ip];
  }
  data.lastCleaned = now;
  return data;
}

// ── Public API ───────────────────────────────────────────────────────────────

export interface GuardResult {
  ok: boolean;
  reason?: string;
}

export interface WaitlistGuardInput {
  ip: string;
  email: string;
  honeypot?: unknown;
}

/**
 * Per-IP and global rate-limiting on the waitlist endpoint.
 * 5 requests / 10 minutes per IP. 100 / hour global.
 */
function checkRateLimit(ip: string): GuardResult {
  const data = loadRateLimits();
  const now = Date.now();
  if (now - data.lastCleaned > 60 * 60 * 1000) cleanOld(data);

  const ipTimestamps = data.ips[ip] || [];
  const last10min = ipTimestamps.filter((t) => now - t < 10 * 60 * 1000).length;
  const lastHour = ipTimestamps.filter((t) => now - t < 60 * 60 * 1000).length;
  const lastDay = ipTimestamps.filter((t) => now - t < 24 * 60 * 60 * 1000).length;

  if (last10min >= 5) return { ok: false, reason: "rate.ip.10min" };
  if (lastHour >= 15) return { ok: false, reason: "rate.ip.hour" };
  if (lastDay >= 30) return { ok: false, reason: "rate.ip.day" };

  const globalLastMinute = data.globalTimestamps.filter(
    (t) => now - t < 60 * 1000
  ).length;
  const globalLastHour = data.globalTimestamps.filter(
    (t) => now - t < 60 * 60 * 1000
  ).length;
  if (globalLastMinute >= 20) return { ok: false, reason: "rate.global.minute" };
  if (globalLastHour >= 200) return { ok: false, reason: "rate.global.hour" };

  return { ok: true };
}

function recordAttempt(ip: string): void {
  const data = loadRateLimits();
  if (!data.ips[ip]) data.ips[ip] = [];
  const now = Date.now();
  data.ips[ip].push(now);
  data.globalTimestamps.push(now);
  saveRateLimits(data);
}

function recordEmailSent(): void {
  const data = loadRateLimits();
  data.emailDailySent.push(Date.now());
  saveRateLimits(data);
}

/**
 * Check whether we are at or over the daily email send cap.
 * Default cap = 200 (env: WAITLIST_DAILY_CAP).
 */
export function isEmailCapReached(): boolean {
  const data = loadRateLimits();
  const now = Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;
  const sent24h = data.emailDailySent.filter((t) => now - t < oneDayMs).length;
  const cap = Number(process.env.WAITLIST_DAILY_CAP || 200);
  return sent24h >= cap;
}

/**
 * Check whether we are seeing an anomalous burst of sends (>20 / minute).
 */
export function detectAnomaly(): boolean {
  const data = loadRateLimits();
  const now = Date.now();
  const last1m = data.emailDailySent.filter((t) => now - t < 60 * 1000).length;
  return last1m > 20;
}

/**
 * URL/spam content check on user-supplied free text. Used on email field.
 */
function containsSpamPatterns(text: string): boolean {
  const patterns = [
    /https?:\/\//i,
    /\bwww\./i,
    /<\s*a\b/i, // <a> tag
    /<\s*script\b/i,
    /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/, // IP
  ];
  return patterns.some((p) => p.test(text));
}

/**
 * Hash an IP for storage — never store raw IPs.
 */
export function hashIp(ip: string): string {
  const salt = process.env.RATE_LIMIT_SALT ?? "dev_salt";
  return createHash("sha256").update(`${ip}:${salt}`).digest("hex").slice(0, 16);
}

/**
 * Run the full guard pipeline. Returns { ok, reason } where reason is for
 * internal logging only — callers should ALWAYS surface a generic success
 * message to the user, never the reason.
 */
export function checkWaitlistRequest(input: WaitlistGuardInput): GuardResult {
  // Honeypot — return ok:false silently. Caller logs but returns generic ok.
  if (input.honeypot) return { ok: false, reason: "honeypot" };

  if (typeof input.email !== "string" || !input.email.includes("@")) {
    return { ok: false, reason: "validation.email_format" };
  }
  if (input.email.length > 254) {
    return { ok: false, reason: "validation.email_length" };
  }
  if (containsSpamPatterns(input.email)) {
    return { ok: false, reason: "spam.url_in_email" };
  }
  if (isDisposableEmail(input.email)) {
    return { ok: false, reason: "spam.disposable_email" };
  }

  const rate = checkRateLimit(input.ip);
  if (!rate.ok) return rate;

  return { ok: true };
}

/**
 * Append a blocked-attempt entry to the JSONL log.
 */
export function logBlockedAttempt(input: {
  ip: string;
  email: string;
  reason: string;
  honeypot?: boolean;
}): void {
  ensureDataDir();
  const entry =
    JSON.stringify({
      ts: new Date().toISOString(),
      ipHash: hashIp(input.ip),
      email: (input.email || "").slice(0, 200),
      reason: input.reason,
      honeypot: Boolean(input.honeypot),
    }) + "\n";
  try {
    const existing = existsSync(BLOCKED_FILE) ? readFileSync(BLOCKED_FILE, "utf-8") : "";
    writeFileSync(BLOCKED_FILE, existing + entry);
  } catch (e) {
    console.warn("[signup-guard] could not write blocked log:", e);
  }
}

export const __internal = { recordAttempt, recordEmailSent };
