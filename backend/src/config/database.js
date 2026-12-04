import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import dotenv from "dotenv";
import { createPoolConfig } from "./databaseSsl.js";
import { isDatabaseBootstrapSkipped } from "./production.js";

dotenv.config();

const DB_UNAVAILABLE =
  "Database is not configured. Set DATABASE_URL on Render, or fix Cockroach, then set SKIP_DATABASE_BOOTSTRAP=false.";

function createSkippedDatabaseProxy() {
  const unavailable = () => {
    throw new Error(DB_UNAVAILABLE);
  };
  const modelProxy = new Proxy(
    {},
    {
      get() {
        return unavailable;
      },
    },
  );
  return new Proxy(
    {},
    {
      get(_target, prop) {
        if (prop === "$disconnect") {
          return async () => {};
        }
        if (prop === "$queryRaw" || prop === "$executeRaw") {
          return unavailable;
        }
        return modelProxy;
      },
    },
  );
}

const { Pool } = pg;

// Prisma Client instance with PostgreSQL adapter
const prismaClientSingleton = () => {
  const rawConnectionString = process.env.DATABASE_URL;

  if (!rawConnectionString) {
    throw new Error("DATABASE_URL environment variable is not set");
  }

  const poolConfig = createPoolConfig(rawConnectionString);
  const pool = new Pool(poolConfig);

  pool.on("error", (err) => {
    console.error("🔴 Unexpected error on idle client:", err);
  });

  const adapter = new PrismaPg(pool);

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
};

const globalForPrisma = globalThis;

function getPrismaClient() {
  const cached = globalForPrisma.prisma;
  if (cached?.studentPlannerEvent && cached?.studentActivityLog) {
    return cached;
  }

  const client = prismaClientSingleton();

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = client;
  }

  return client;
}

export const prisma =
  isDatabaseBootstrapSkipped() && !process.env.DATABASE_URL?.trim()
    ? createSkippedDatabaseProxy()
    : getPrismaClient();

export async function testConnection() {
  try {
    await prisma.$queryRaw`SELECT 1 as connected`;
    console.log("✅ Database connection successful");
    return true;
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);
    throw error;
  }
}

process.on("SIGINT", async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await prisma.$disconnect();
  process.exit(0);
});

export default prisma;
