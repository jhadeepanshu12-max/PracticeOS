import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/session";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  const session = await readSession(request.cookies.get("practiceos_session")?.value);
  if (!session) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, role: true, active: true, sessionVersion: true, firm: { select: { id: true, name: true } } },
  });
  if (!user || !user.active || user.sessionVersion !== session.sessionVersion || user.firm.id !== session.firmId) {
    return NextResponse.json({ error: "Session expired" }, { status: 401 });
  }
  return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role }, firm: user.firm });
}
