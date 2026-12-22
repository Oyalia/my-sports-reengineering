import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

const PROTECTED_PREFIXES = ["/dashboard", "/admin", "/content", "/favorites"];
const ADMIN_PREFIX = "/admin";
const CONTENT_PREFIX = "/content";
const AUTH_ONLY_ROUTES = ["/login", "/register"];

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const token = req.nextauth.token;

    if (token && AUTH_ONLY_ROUTES.some((route) => pathname.startsWith(route))) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    if (pathname.startsWith(ADMIN_PREFIX) && token?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    if (
      pathname.startsWith(CONTENT_PREFIX) &&
      token?.role !== "ADMIN" &&
      token?.role !== "CONTENT_MANAGER"
    ) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;

        if (PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
          return Boolean(token);
        }

        return true;
      },
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$|api/auth).*)",
  ],
};
