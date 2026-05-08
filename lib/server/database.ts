import { drizzle } from "drizzle-orm/node-postgres";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "@/db/schema";

const globalForPool = globalThis as typeof globalThis & {
  DB_POOL?: Pool;
  DRIZZLE?: NodePgDatabase<typeof schema>;
};

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL não está definido. Configure em `.env.local` (veja `.env.example`).",
    );
  }
  return url;
}

function getPool(): Pool {
  if (!globalForPool.DB_POOL) {
    globalForPool.DB_POOL = new Pool({
      connectionString: getDatabaseUrl(),
      max: 10,
    });
  }
  return globalForPool.DB_POOL;
}

export function getDb(): NodePgDatabase<typeof schema> {
  if (!globalForPool.DRIZZLE) {
    globalForPool.DRIZZLE = drizzle(getPool(), { schema });
  }
  return globalForPool.DRIZZLE;
}
