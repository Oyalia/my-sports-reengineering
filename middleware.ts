import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

/**
 * Routes that require authentication.
 * Middleware will redirect unauthenticated users to /login.
 */
const PROTECTED_PREFIXES = ["/dashboard"];

/**
 * Routes that are only accessible to UNAUTHENTICATED users.
 * Authenticated users will be redirected to /dashboard.
 */
const AUTH_ONLY_ROUTES = ["/login", "/register"];

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const token = req.nextauth.token;

    // Redirect authenticated users away from login/register pages
    if (token && AUTH_ONLY_ROUTES.some((route) => pathname.startsWith(route))) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      /**
       * Return true to allow access, false to redirect to signIn page.
       * Public routes always return true; protected routes require a token.
       */
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;

        // If the route is protected, require a valid JWT token
        if (PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
          return !!token;
        }

        // All other routes (public pages, auth pages) are always authorized
        return true;
      },
    },
    pages: {
      signIn: "/login",
    },
  }
);

/**
 * Matcher configuration — apply middleware only to relevant routes.
 * Excludes: Next.js internals, static files, images, API routes (except protected ones).
 */
export const config = {
  matcher: [
    /*
     * Match all paths EXCEPT:
     * - _next/static  (static files)
     * - _next/image   (image optimization)
     * - favicon.ico   (browser favicon)
     * - public assets (*.svg, *.png, *.jpg, *.webp, *.ico)
     * - API routes handled by NextAuth (/api/auth/*)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$|api/auth).*)",
  ],
};
