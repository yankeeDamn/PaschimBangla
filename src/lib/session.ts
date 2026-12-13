import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { authWindows, sessions, users } from "@/db/schema";
import type { CurrentUser } from "./model";
import { HttpError } from "./http";

export const cookieName = "banglatrack_session";
export const sessionAge = 60 * 60 * 24 * 7;
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
export async function findSession(token?: string): Promise<CurrentUser | null> {
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return null;
  const [user] = await db()
    .select({ id: users.id, name: users.name, role: users.role })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.user_id))
    .where(and(eq(sessions.token_hash, hash(token)), gt(sessions.expires_at, new Date())))
    .limit(1);
  return user ?? null;
}
export async function newSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  await db()
    .insert(sessions)
    .values({
      user_id: userId,
      token_hash: hash(token),
      expires_at: new Date(Date.now() + sessionAge * 1000),
    });
  return token;
}
export async function endSession(token: string) {
  await db()
    .delete(sessions)
    .where(eq(sessions.token_hash, hash(token)));
}
export async function throttle(attemptKey: string, limit: number) {
  const now = new Date();
  const expires = new Date(now.getTime() + 15 * 60 * 1000);
  const [row] = await db()
    .insert(authWindows)
    .values({ key: hash(attemptKey), attempts: 1, expires_at: expires })
    .onConflictDoUpdate({
      target: authWindows.key,
      set: {
        attempts: sql.raw(
          "CASE WHEN auth_windows.expires_at <= now() THEN 1 ELSE auth_windows.attempts + 1 END",
        ),
        expires_at: sql.raw(
          "CASE WHEN auth_windows.expires_at <= now() THEN excluded.expires_at ELSE auth_windows.expires_at END",
        ),
      },
    })
    .returning({ attempts: authWindows.attempts });
  if (row.attempts > limit) throw new HttpError(429, "Too many attempts. Try again in 15 minutes.");
  if (Math.random() < 0.02)
    await Promise.all([
      db().delete(authWindows).where(lt(authWindows.expires_at, now)),
      db().delete(sessions).where(lt(sessions.expires_at, now)),
    ]);
}
