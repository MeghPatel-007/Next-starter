import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

// This function can be marked `async` if using `await` inside
export function proxy(request: NextRequest) {
  // Add custom middleware logic here
  // For example: authentication, redirects, etc.

  // Example: Redirect /login to /sign-in
  if (request.nextUrl.pathname === "/login") {
    return NextResponse.redirect(new URL("/sign-in", request.url))
  }

  // Example: Redirect /register to /sign-up
  if (request.nextUrl.pathname === "/register") {
    return NextResponse.redirect(new URL("/sign-up", request.url))
  }

  // Auth pages live in the (auth) route group, so "/auth/sign-in" has no real route.
  if (/^\/auth(\/|$)/.test(request.nextUrl.pathname)) {
    const target = request.nextUrl.pathname.replace(/^\/auth/, "") || "/sign-in"
    return NextResponse.redirect(new URL(target, request.url))
  }

  return NextResponse.next()
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    // Match all request paths except for the ones starting with:
    // - api (API routes)
    // - _next/static (static files)
    // - _next/image (image optimization files)
    // - favicon.ico (favicon file)
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
}
