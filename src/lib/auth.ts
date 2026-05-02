// Auth helper — wraps Clerk + Prisma upsert.
//
// Returns the Prisma User row for the current Clerk session. Creates the row
// on first call. If Clerk env vars are missing (local dev without keys),
// throws a descriptive error so callers can decide what to do.

import { auth, currentUser } from "@clerk/nextjs/server";
import { ApiError } from "./api-error";
import { prisma } from "./prisma";
import type { User } from "@prisma/client";

const DEMO_FALLBACK_EMAIL = "demo@markzero.com";

export function clerkConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
  );
}

/**
 * Returns the current authenticated User row, upserting on first hit.
 * Throws a 401 ApiError if not signed in.
 *
 * In dev environments where Clerk is not configured at all, falls back to the
 * seeded demo user. Never use the demo fallback in production.
 */
export async function getCurrentUser(): Promise<User> {
  if (!clerkConfigured()) {
    if (process.env.NODE_ENV === "production") {
      throw new ApiError(500, "Auth not configured", "config");
    }
    const demo = await prisma.user.findUnique({
      where: { email: DEMO_FALLBACK_EMAIL },
    });
    if (demo) return demo;
    return prisma.user.create({
      data: {
        clerkId: "user_demo_seed",
        email: DEMO_FALLBACK_EMAIL,
      },
    });
  }

  const { userId } = await auth();
  if (!userId) {
    throw new ApiError(401, "Not signed in", "unauthorized");
  }

  const existing = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (existing) return existing;

  const cu = await currentUser();
  const email =
    cu?.primaryEmailAddress?.emailAddress ??
    cu?.emailAddresses?.[0]?.emailAddress ??
    `${userId}@no-email.markzero.local`;

  return prisma.user.upsert({
    where: { clerkId: userId },
    create: { clerkId: userId, email },
    update: {},
  });
}

/**
 * Like getCurrentUser but returns null instead of throwing — for pages that
 * want to render a public preview when not signed in.
 */
export async function getCurrentUserOrNull(): Promise<User | null> {
  try {
    return await getCurrentUser();
  } catch {
    return null;
  }
}
