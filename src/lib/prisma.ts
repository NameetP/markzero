// Prisma client singleton — adapter-based per Prisma 7.
//
// Prisma 7 requires a driver adapter. We use better-sqlite3 for the MVP.
// Cache the client across hot-reloads in development.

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

function makePrisma(): PrismaClient {
  const adapter = new PrismaBetterSqlite3({ url: resolveSqliteUrl() });
  return new PrismaClient({ adapter });
}

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma = globalForPrisma.prisma ?? makePrisma();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
