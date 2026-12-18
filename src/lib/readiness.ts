import type { Pool, PoolClient } from "pg";
import { getPool } from "@/db";

const deadlineMs = 3500;
const cacheMs = 5000;
let pending: Promise<boolean> | undefined;
let last: { ready: boolean; checked: number } | undefined;

// Limit the entire probe, including pool acquisition. Discard only this probe's
// connection if the query stalls, and release a late checkout without using it.
export async function probeDatabase(pool: Pool, timeoutMs = deadlineMs): Promise<boolean> {
  let client: PoolClient | undefined;
  let expired = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<boolean>(resolve => {
    timer = setTimeout(() => { expired = true; resolve(false); }, timeoutMs);
  });
  async function query() {
    const acquired = await pool.connect();
    if (expired) {
      acquired.release();
      return false;
    }
    client = acquired;
    await client.query("select 1");
    return true;
  }
  let ok = false;
  try {
    ok = await Promise.race([query(), deadline]);
    return ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
    client?.release(!ok);
  }
}

async function check(): Promise<boolean> {
  const started = Date.now();
  let ready = false;
  try {
    ready = await probeDatabase(getPool());
  } catch {
    // Missing runtime configuration also means the app cannot serve DB reads.
  }
  if (ready !== last?.ready) {
    console.info(JSON.stringify({ event: "database_readiness", ready, durationMs: Date.now() - started,
      rssMiB: Math.round(process.memoryUsage().rss / 1048576) }));
  }
  last = { ready, checked: Date.now() };
  return ready;
}

export function databaseReady(): Promise<boolean> {
  if (last && Date.now() - last.checked < cacheMs) return Promise.resolve(last.ready);
  return pending ??= check().finally(() => { pending = undefined; });
}
