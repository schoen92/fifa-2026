import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/jwt";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("session")?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (!session && pathname !== "/join") {
    return NextResponse.redirect(new URL("/join", request.url));
  }

  if (session && (pathname === "/join" || pathname === "/")) {
    return NextResponse.redirect(new URL("/bracket", request.url));
  }

  if (pathname.startsWith("/admin") && !session?.isAdmin) {
    return NextResponse.redirect(new URL("/bracket", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/join", "/bracket", "/leaderboard", "/admin/:path*"],
};
