import { PrismaClient } from "@prisma/client";

// Reuse a single Prisma instance across reloads and serverless warm containers
const globalForPrisma = globalThis;

function connectionUrl() {
  const raw = process.env.DATABASE_URL;
  if (!raw) return raw;
  const url = new URL(raw);
  if (url.hostname.includes("-pooler.")) {
    if (!url.searchParams.has("pgbouncer")) url.searchParams.set("pgbouncer", "true");
    if (!url.searchParams.has("connection_limit")) url.searchParams.set("connection_limit", "10");
    if (!url.searchParams.has("pool_timeout")) url.searchParams.set("pool_timeout", "20");
    if (!url.searchParams.has("connect_timeout")) url.searchParams.set("connect_timeout", "15");
  }
  return url.toString();
}

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    datasourceUrl: connectionUrl(),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

globalForPrisma.prisma = prisma;

export function isTransientConnectionError(error) {
  const code = error?.code;
  const message = String(error?.message || "");
  return (
    code === "P1017" ||
    code === "P1001" ||
    code === "P1008" ||
    /kind:\s*Closed|Server has closed the connection|Connection reset|Can't reach database server/i.test(message)
  );
}

/**
 * Retry wrapper for transient PostgreSQL/PgBouncer socket closures (Closed, P1017, P1001, P1008).
 * IMPORTANT: Use ONLY for idempotent read/lookup operations — never wrap create, update,
 * delete, restore, or non-idempotent transactions here, as retrying after a post-commit
 * socket drop can duplicate records.
 */
export async function withDbRetry(operation, retries = 1) {
  try {
    return await operation();
  } catch (error) {
    if (retries > 0 && isTransientConnectionError(error)) {
      await prisma.$disconnect().catch(() => {});
      return operation();
    }
    throw error;
  }
}
