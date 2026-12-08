import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const hasSession =
    request.cookies.has("refresh_ishop_token") ||
    request.cookies.has("dummy_demo_session");

  if (
    !hasSession &&
    request.nextUrl.pathname.startsWith("/dashboard")
  ) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}