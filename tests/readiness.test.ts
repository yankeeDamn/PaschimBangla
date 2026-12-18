import assert from "node:assert/strict";
import test from "node:test";
import type { Pool } from "pg";
import { probeDatabase } from "../src/lib/readiness";

function fixture(query: () => Promise<unknown>, connectDelay = 0) {
  const releases: boolean[] = [];
  const pool = { async connect() {
    if (connectDelay) await new Promise(resolve => setTimeout(resolve, connectDelay));
    return { query, release(discard = false) { releases.push(discard); } };
  }};
  return { pool: pool as unknown as Pool, releases };
}
test("readiness returns a working client and discards a stalled probe client", async () => {
  const good = fixture(async () => 1);
  assert.equal(await probeDatabase(good.pool), true);
  assert.deepEqual(good.releases, [false]);
  const stalled = fixture(() => new Promise(() => {}));
  assert.equal(await probeDatabase(stalled.pool, 10), false);
  assert.deepEqual(stalled.releases, [true]);
});
test("a checkout arriving after timeout is returned unused", async () => {
  let queries = 0;
  const late = fixture(async () => ++queries, 50);
  assert.equal(await probeDatabase(late.pool, 5), false);
  await new Promise(resolve => setTimeout(resolve, 70));
  assert.deepEqual(late.releases, [false]);
  assert.equal(queries, 0);
});
