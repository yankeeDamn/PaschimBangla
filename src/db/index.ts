import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
const shared = globalThis as typeof globalThis & { banglaPool?: Pool };
export function getPool() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
  if (shared.banglaPool) return shared.banglaPool;
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 30000,
  });
  // pg removes disconnected idle clients. Handle its error event without
  // terminating the HTTP process or logging connection details.
  pool.on("error", () => {
    console.error(JSON.stringify({ event: "postgres_idle_connection_error",
      total: pool.totalCount, idle: pool.idleCount, waiting: pool.waitingCount }));
  });
  shared.banglaPool = pool;
  return pool;
}
export function db() {
  return drizzle(getPool(), { schema });
}
export type Database = ReturnType<typeof db>;
export type Tx = Parameters<Parameters<Database["transaction"]>[0]>[0];
