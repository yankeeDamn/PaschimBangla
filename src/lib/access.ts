import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Role } from "./model";
import { cookieName, findSession } from "./session";
import { HttpError } from "./http";
export const currentUser = cache(async () => findSession((await cookies()).get(cookieName)?.value));
export const homeFor = (role: Role) => (role === "SUPER_ADMIN" ? "/admin" : "/dashboard");
export async function requirePage(role: Role) {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role !== role) redirect(homeFor(user.role));
  return user;
}
export async function requireApi(role: Role) {
  const user = await currentUser();
  if (!user) throw new HttpError(401, "Sign in to continue.");
  if (user.role !== role) throw new HttpError(403, "Your account cannot access this resource.");
  return user;
}
