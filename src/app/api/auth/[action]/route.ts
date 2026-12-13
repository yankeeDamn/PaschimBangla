import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { endpoint, HttpError, json, readBody } from "@/lib/http";
import { cookieName, endSession, newSession, sessionAge, throttle } from "@/lib/session";
import { hashPassword, verifyPassword } from "@/lib/password";
import { homeFor } from "@/lib/access";
const credentials = z.strictObject({
  email: z
    .email()
    .max(254)
    .transform((s) => s.toLowerCase()),
  password: z.string().min(1).max(256),
});
const signup = credentials.extend({
  name: z.string().trim().min(2).max(100),
  password: z.string().min(12).max(256),
});
export async function POST(req: Request, { params }: { params: Promise<{ action: string }> }) {
  return endpoint(async () => {
    const { action } = await params;
    const input = await readBody(req, 4096);
    const jar = await cookies();
    if (action === "logout") {
      const token = jar.get(cookieName)?.value;
      if (token) await endSession(token);
      jar.delete(cookieName);
      return json({ redirect: "/" });
    }
    if (action !== "register" && action !== "login") throw new HttpError(404, "Action not found.");
    const values = (action === "register" ? signup : credentials).parse(input);
    await throttle(action + ":" + values.email, action === "login" ? 12 : 5);
    // Only enable an address header that the deployment's reverse proxy overwrites.
    const trustedHeader = process.env.TRUSTED_CLIENT_IP_HEADER;
    const address = trustedHeader && req.headers.get(trustedHeader)?.split(",")[0].trim();
    if (address) await throttle(action + ":network:" + address, action === "login" ? 75 : 15);
    let user;
    if (action === "register") {
      if (["admin@banglatrack.in", "citizen@banglatrack.in"].includes(values.email))
        throw new HttpError(409, "This email is unavailable.");
      const { name, email, password } = signup.parse(input);
      [user] = await db()
        .insert(users)
        .values({ name, email, password_hash: await hashPassword(password), role: "CUSTOMER" })
        .onConflictDoNothing()
        .returning({ id: users.id, role: users.role });
      if (!user) throw new HttpError(409, "This email is unavailable.");
    } else {
      const [account] = await db()
        .select()
        .from(users)
        .where(eq(users.email, values.email))
        .limit(1);
      const matches = await verifyPassword(values.password, account?.password_hash);
      if (!account || !matches) throw new HttpError(401, "Email or password is incorrect.");
      user = account;
    }
    const token = await newSession(user.id);
    jar.set(cookieName, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: sessionAge,
    });
    return json({ redirect: homeFor(user.role) }, action === "register" ? 201 : 200);
  });
}
