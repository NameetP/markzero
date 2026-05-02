import path from "node:path";
import { defineConfig } from "prisma/config";

// Resolve the SQLite path from DATABASE_URL ("file:./prisma/dev.db") into an
// absolute path so CLI commands always agree.
function resolveSqliteUrl(): string {
  const raw = process.env.DATABASE_URL ?? "file:./prisma/dev.db";
  if (raw === ":memory:" || raw.startsWith(":memory:")) return "file::memory:";
  const stripped = raw.startsWith("file:") ? raw.slice("file:".length) : raw;
  if (path.isAbsolute(stripped)) return `file:${stripped}`;
  return `file:${path.resolve(process.cwd(), stripped)}`;
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: resolveSqliteUrl(),
  },
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
});
