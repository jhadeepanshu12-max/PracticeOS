import { NextRequest, NextResponse } from "next/server";
import { ClientType, ServiceType, Frequency, Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";
import { encrypt, hashIdentifier } from "@/lib/crypto";

const DEFAULT_FIRM_ID = process.env.PRACTICEOS_FIRM_ID || "demo-firm";

// Production requests receive this value from the authenticated middleware.
// The test-only fallback lets route unit tests exercise handlers without running middleware.
function getFirmId(request: NextRequest) {
  return request.headers.get("x-practiceos-firm-id")
    || (process.env.NODE_ENV === "test" ? DEFAULT_FIRM_ID : null);
}

const panSchema = z.string().trim().toUpperCase().regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, "Enter a valid PAN").optional().or(z.literal(""));
const gstinSchema = z.string().trim().toUpperCase().regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, "Enter a valid GSTIN").optional().or(z.literal(""));
const tanSchema = z.string().trim().toUpperCase().regex(/^[A-Z]{4}[0-9]{5}[A-Z]$/, "Enter a valid TAN").optional().or(z.literal(""));

const schema = z.object({
  name: z.string().trim().min(2).max(160),
  type: z.nativeEnum(ClientType),
  pan: panSchema,
  gstin: gstinSchema,
  tan: tanSchema,
  cin: z.string().trim().toUpperCase().max(21).optional().or(z.literal("")),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  email: z.string().trim().email().max(160).optional().or(z.literal("")),
  services: z.array(z.object({
    service: z.nativeEnum(ServiceType),
    feeRupees: z.number().finite().min(0).max(100000000),
    frequency: z.nativeEnum(Frequency),
  })).max(12).default([]),
});

function safeClient(c: any) {
  return {
    id: c.id, name: c.name, type: c.type,
    pan: c.panEnc ? "••••••••••" : "",
    gstin: c.gstin || "", phone: c.phone || "", email: c.email || "",
    assignedStaff: c.assignedStaff?.name || "Unassigned",
    services: c.services.map((s: any) => ({
      service: s.service, feeRupees: s.feePaisa / 100, frequency: s.frequency,
    })),
    createdAt: c.createdAt,
  };
}

function isUniqueConstraintError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

export async function GET(request: NextRequest) {
  const firmId = getFirmId(request);
  if (!firmId) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  try {
    const q = request.nextUrl.searchParams.get("q")?.trim() || "";
    const panHash = /^[A-Z]{5}[0-9]{4}[A-Z]$/i.test(q) ? hashIdentifier(q) : null;
    const clients = await db.client.findMany({
      where: {
        firmId,
        ...(q ? { OR: [
          { name: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
          { phone: { contains: q } },
          { gstin: { contains: q, mode: "insensitive" } },
          ...(panHash ? [{ panHash }] : []),
        ] } : {}),
      },
      include: { assignedStaff: { select: { name: true } }, services: true },
      orderBy: { name: "asc" }, take: 250,
    });
    return NextResponse.json({ clients: clients.map(safeClient) });
  } catch (error) {
    console.error("clients.list", error);
    return NextResponse.json({ error: "Unable to load clients. Check the database connection and identifier hash configuration." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const firmId = getFirmId(request);
  if (!firmId) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Please check the client details.", fields: parsed.error.flatten().fieldErrors }, { status: 400 });
    }
    const firm = await db.firm.findUnique({ where: { id: firmId } });
    if (!firm) {
      return NextResponse.json({ error: "Firm is not set up. Run the database seed or complete first-run setup." }, { status: 409 });
    }

    const d = parsed.data;
    const pan = d.pan || "";
    const gstin = d.gstin || "";
    const panHash = pan ? hashIdentifier(pan) : null;

    if (panHash) {
      const duplicatePan = await db.client.findFirst({ where: { firmId, panHash }, select: { id: true } });
      if (duplicatePan) return NextResponse.json({ error: "A client with this PAN already exists in your firm.", field: "pan" }, { status: 409 });
    }
    if (gstin) {
      const duplicateGstin = await db.client.findFirst({ where: { firmId, gstin }, select: { id: true } });
      if (duplicateGstin) return NextResponse.json({ error: "A client with this GSTIN already exists in your firm.", field: "gstin" }, { status: 409 });
    }

    const client = await db.client.create({
      data: {
        firmId, name: d.name, type: d.type,
        panEnc: pan ? encrypt(pan) : null, panHash,
        tanEnc: d.tan ? encrypt(d.tan) : null,
        cinEnc: d.cin ? encrypt(d.cin) : null,
        gstin: gstin || null, phone: d.phone || null, email: d.email || null,
        services: { create: d.services.map(s => ({
          service: s.service, feePaisa: Math.round(s.feeRupees * 100), frequency: s.frequency,
        })) },
      },
      include: { assignedStaff: { select: { name: true } }, services: true },
    });
    return NextResponse.json({ client: safeClient(client) }, { status: 201 });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return NextResponse.json({ error: "A client with this PAN or GSTIN already exists in your firm." }, { status: 409 });
    }
    console.error("clients.create", error);
    return NextResponse.json({ error: "Client could not be saved." }, { status: 500 });
  }
}
