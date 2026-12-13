import { NextResponse, type NextRequest } from "next/server";
import { cookieName, findSession } from "./lib/session";
export async function proxy(req: NextRequest) {
  const user = await findSession(req.cookies.get(cookieName)?.value);
  const required = req.nextUrl.pathname.startsWith("/admin") ? "SUPER_ADMIN" : "CUSTOMER";
  if (!user) return NextResponse.redirect(new URL("/login", req.url));
  if (user.role !== required)
    return NextResponse.redirect(
      new URL(user.role === "CUSTOMER" ? "/dashboard" : "/admin", req.url),
    );
  return NextResponse.next();
}
export const config = { matcher: ["/admin/:path*", "/dashboard/:path*"] };
