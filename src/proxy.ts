import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

// Fast first check: only looks at whether a login cookie exists.
// The real check (is the session valid?) happens on the server in requireUser().
const protectedPaths = ["/dashboard", "/transactions", "/budgets", "/goals", "/settings", "/admin"];
const authPaths = ["/login", "/signup"];

// On/off switch: set SITE_CLOSED=true in Vercel (then redeploy) to close the site.
// Every page shows "closed for now" and nobody can log in, but all data stays in
// the database. Remove the setting (and redeploy) to open it again.
const siteClosed = process.env.SITE_CLOSED?.trim().toLowerCase() === "true";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (siteClosed) {
    if (pathname === "/closed") return NextResponse.next();
    if (pathname.startsWith("/api")) {
      return NextResponse.json({ error: "Money Saver is closed for now." }, { status: 503 });
    }
    return NextResponse.rewrite(new URL("/closed", request.url), { status: 503 });
  }
  if (pathname === "/closed") return NextResponse.redirect(new URL("/", request.url));

  const hasSession = Boolean(getSessionCookie(request));

  const isProtected = protectedPaths.some((p) => pathname.startsWith(p));
  if (isProtected && !hasSession) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const isAuthPage = authPaths.some((p) => pathname.startsWith(p));
  if (isAuthPage && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Every page and API call, but not the files that make pages look right.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
