import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/session";

const protectedPaths = ["/dashboard", "/clients", "/calendar", "/tasks", "/documents", "/reminders", "/billing", "/workload", "/reports", "/settings", "/api/clients"];

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (!protectedPaths.some((prefix) => path === prefix || path.startsWith(prefix + "/"))) return NextResponse.next();

  const session = await readSession(request.cookies.get("practiceos_session")?.value);
  if (!session) {
    if (path.startsWith("/api/")) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    const url = new URL("/login", request.url);
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-practiceos-user-id", session.userId);
  requestHeaders.set("x-practiceos-firm-id", session.firmId);
  requestHeaders.set("x-practiceos-role", session.role);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/dashboard/:path*", "/clients/:path*", "/calendar/:path*", "/tasks/:path*", "/documents/:path*", "/reminders/:path*", "/billing/:path*", "/workload/:path*", "/reports/:path*", "/settings/:path*", "/api/clients/:path*"],
};
