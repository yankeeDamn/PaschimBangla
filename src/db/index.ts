import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
const shared = globalThis as typeof globalThis & { banglaPool?: Pool };
export function getPool() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
  return (shared.banglaPool ??= new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 30000,
  }));
}
export function db() {
  return drizzle(getPool(), { schema });
}
export type Database = ReturnType<typeof db>;
export type Tx = Parameters<Parameters<Database["transaction"]>[0]>[0];
