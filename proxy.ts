import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

// The pages reserved to signed-in members send a visitor without a session cookie to
// the sign-in page, then back. A quick check, without the database: each page checks
// the session itself (lib/current-user.ts), and this one only spares a useless render.
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next();
  const url = new URL("/sign-in", request.url);
  url.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/account/:path*"],
};
