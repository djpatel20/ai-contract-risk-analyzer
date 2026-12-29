import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import authConfig from "./auth.config";

// Edge instance: no adapter, no Credentials, no Prisma.
const { auth } = NextAuth(authConfig);

const AUTH_ROUTES = ["/login", "/register", "/forgot-password", "/reset-password"];
const PUBLIC_PREFIXES = [
  "/",
  "/pricing",
  "/docs",
  "/privacy",
  "/terms",
  "/verify-email",
  "/auth-error",
  "/api/health",
];
const ADMIN_PREFIX = "/admin";
const DEFAULT_REDIRECT = "/dashboard";

function isPublic(pathname: string) {
  return PUBLIC_PREFIXES.some((p) => pathname === p || (p !== "/" && pathname.startsWith(`${p}/`)));
}

export default auth((req) => {
  const { nextUrl } = req;
  const { pathname } = nextUrl;
  const session = req.auth;
  const isLoggedIn = Boolean(session?.user);

  // Signed-in users have no business on /login etc.
  if (AUTH_ROUTES.includes(pathname)) {
    return isLoggedIn
      ? NextResponse.redirect(new URL(DEFAULT_REDIRECT, nextUrl))
      : NextResponse.next();
  }

  if (isPublic(pathname)) return NextResponse.next();

  if (!isLoggedIn) {
    const callbackUrl = `${pathname}${nextUrl.search}`;
    const login = new URL("/login", nextUrl);
    login.searchParams.set("callbackUrl", callbackUrl);
    return NextResponse.redirect(login);
  }

  // Defence in depth only — role is a JWT claim and can go stale. Every
  // admin Server Action/route re-checks the DB role too (see lib/auth-guards.ts).
  if (pathname.startsWith(ADMIN_PREFIX) && session!.user.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard?error=forbidden", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
