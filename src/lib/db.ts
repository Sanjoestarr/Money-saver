import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Reuse one Prisma client during development so hot-reload doesn't open
// a new database connection on every file save.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  // On Vercel, prefer the pooled connection: it handles many short-lived
  // serverless requests without running out of database connections.
  // Migrations (prisma.config.ts) still use the direct DATABASE_URL.
  const connectionString =
    process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL;
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

export const db = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
