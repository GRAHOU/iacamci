import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is missing. Copy .env.example to .env and configure Supabase PostgreSQL.",
    );
  }

  return new PrismaClient({
    adapter: new PrismaPg({
      connectionString,
      max: process.env.NODE_ENV === "production" ? 1 : 5,
      connectionTimeoutMillis: 5_000,
    }),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

type PrismaGlobal = typeof globalThis & {
  prisma?: ReturnType<typeof createPrismaClient>;
};

const globalForPrisma = globalThis as PrismaGlobal;

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
