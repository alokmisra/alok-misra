import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/admin/session";

/**
 * Admin panel guard for /admin/*.
 * Redirects signed-out visitors to the login page. Every admin page and
 * server action also verifies the session itself; this is only the redirect.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLogin = pathname === "/admin/login";
  const authed = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);

  if (!authed && !isLogin) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  if (authed && isLogin) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
