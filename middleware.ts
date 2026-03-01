import { NextRequest, NextResponse } from "next/server"

const PUBLIC_ROUTES = ["/login", "/api/auth/login"]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get("loginet_token")?.value

  if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route))) {
    if (token && pathname === "/login") {
      return NextResponse.redirect(new URL("/dashboard/orders", request.url))
    }
    return NextResponse.next()
  }

  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
