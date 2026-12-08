import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { readSession } from "@/lib/session";

async function partnerContext(request: NextRequest) {
  const session = await readSession(request.cookies.get("practiceos_session")?.value);
  if (!session) return { error: NextResponse.json({ error: "Unauthenticated" }, { status: 401 }) };
  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { id: true, firmId: true, role: true, active: true, sessionVersion: true },
  });
  if (!user || !user.active || user.sessionVersion !== session.sessionVersion || user.firmId !== session.firmId) {
    return { error: NextResponse.json({ error: "Session expired" }, { status: 401 }) };
  }
  if (user.role !== "PARTNER") return { error: NextResponse.json({ error: "Only a firm partner can change firm settings." }, { status: 403 }) };
  return { user };
}

export async function GET(request: NextRequest) {
  try {
    const ctx = await partnerContext(request);
    if ("error" in ctx) return ctx.error;
    const firm = await db.firm.findUnique({
      where: { id: ctx.user.firmId },
      select: { id: true, name: true, address: true, state: true, gstin: true, phone: true, email: true },
    });
    if (!firm) return NextResponse.json({ error: "Firm not found." }, { status: 404 });
    const audit = await db.auditLog.findMany({
      where: { firmId: ctx.user.firmId },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { id: true, action: true, entity: true, createdAt: true },
    });
    return NextResponse.json({ firm, audit });
  } catch (error) {
    console.error("settings.get", error);
    return NextResponse.json({ error: "Settings could not be loaded." }, { status: 503 });
  }
}

const schema = z.object({
  name: z.string().trim().min(2).max(160),
  address: z.string().trim().max(500).nullable().optional(),
  state: z.string().trim().min(2).max(80),
  gstin: z.string().trim().max(15).nullable().optional(),
  phone: z.string().trim().max(20).nullable().optional(),
  email: z.string().trim().email().max(160).nullable().optional(),
});

export async function PATCH(request: NextRequest) {
  try {
    const ctx = await partnerContext(request);
    if ("error" in ctx) return ctx.error;
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Please check the firm details and try again.", issues: parsed.error.flatten() }, { status: 400 });
    const data = parsed.data;
    const firm = await db.firm.update({
      where: { id: ctx.user.firmId },
      data: {
        name: data.name,
        address: data.address || null,
        state: data.state,
        gstin: data.gstin || null,
        phone: data.phone || null,
        email: data.email || null,
      },
      select: { id: true, name: true, address: true, state: true, gstin: true, phone: true, email: true },
    });
    await db.auditLog.create({
      data: { firmId: ctx.user.firmId, userId: ctx.user.id, action: "FIRM_SETTINGS_UPDATED", entity: "Firm", entityId: firm.id },
    });
    return NextResponse.json({ firm });
  } catch (error) {
    console.error("settings.update", error);
    return NextResponse.json({ error: "Firm settings could not be saved." }, { status: 503 });
  }
}
