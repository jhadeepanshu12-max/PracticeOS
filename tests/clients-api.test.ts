import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { dbMock, encryptMock, hashMock } = vi.hoisted(() => ({
  dbMock: {
    firm: { findUnique: vi.fn() },
    client: { findMany: vi.fn(), findFirst: vi.fn(), create: vi.fn() },
  },
  encryptMock: vi.fn((value: string) => `encrypted:${value}`),
  hashMock: vi.fn((value: string) => `hash:${value.trim().toUpperCase()}`),
}));

vi.mock("@/lib/db", () => ({ db: dbMock }));
vi.mock("@/lib/crypto", () => ({ encrypt: encryptMock, hashIdentifier: hashMock }));

import { GET, POST } from "@/app/api/clients/route";

const validPayload = {
  name: "Rahul Sharma", type: "INDIVIDUAL", pan: "ABCDE1234F", gstin: "",
  tan: "", cin: "", phone: "9876543210", email: "rahul.test@example.com",
  services: [{ service: "GST_RETURNS", feeRupees: 1000, frequency: "MONTHLY" }],
};

function request(body: unknown) {
  return new NextRequest("http://localhost:3108/api/clients", {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
  });
}

describe("PracticeOS Clients API", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    dbMock.firm.findUnique.mockResolvedValue({ id: "demo-firm" });
    dbMock.client.findFirst.mockResolvedValue(null);
    dbMock.client.findMany.mockResolvedValue([]);
    dbMock.client.create.mockImplementation(async ({ data }: any) => ({
      id: "client-1", name: data.name, type: data.type, panEnc: data.panEnc,
      gstin: data.gstin, phone: data.phone, email: data.email, assignedStaff: null,
      services: data.services.create.map((service: any) => ({ ...service, id: "service-1" })),
      createdAt: new Date("2026-12-07T00:00:00.000Z"),
    }));
    encryptMock.mockImplementation((value: string) => `encrypted:${value}`);
    hashMock.mockImplementation((value: string) => `hash:${value.trim().toUpperCase()}`);
  });

  it("creates a client and encrypts and hashes PAN before persistence", async () => {
    const response = await POST(request(validPayload));
    const body = await response.json();
    expect(response.status).toBe(201);
    expect(body.client.name).toBe("Rahul Sharma");
    expect(body.client.pan).toBe("••••••••••");
    expect(encryptMock).toHaveBeenCalledWith("ABCDE1234F");
    expect(hashMock).toHaveBeenCalledWith("ABCDE1234F");
    expect(dbMock.client.create.mock.calls[0][0].data).toMatchObject({
      panHash: "hash:ABCDE1234F",
      services: { create: [{ service: "GST_RETURNS", feePaisa: 100000, frequency: "MONTHLY" }] },
    });
  });

  it("rejects invalid PAN without writing to the database", async () => {
    const response = await POST(request({ ...validPayload, pan: "NOT-A-PAN" }));
    expect(response.status).toBe(400);
    expect(dbMock.client.create).not.toHaveBeenCalled();
  });

  it("rejects a duplicate PAN within the firm", async () => {
    dbMock.client.findFirst.mockResolvedValueOnce({ id: "existing-client" });
    const response = await POST(request(validPayload));
    expect(response.status).toBe(409);
    expect((await response.json()).field).toBe("pan");
    expect(dbMock.client.create).not.toHaveBeenCalled();
  });

  it("rejects a duplicate GSTIN within the firm", async () => {
    const gstin = "27ABCDE1234F1Z5";
    dbMock.client.findFirst.mockResolvedValueOnce({ id: "existing-client" });
    const response = await POST(request({ ...validPayload, pan: "", gstin }));
    expect(response.status).toBe(409);
    expect((await response.json()).field).toBe("gstin");
    expect(dbMock.client.create).not.toHaveBeenCalled();
  });

  it("rejects invalid input without writing to the database", async () => {
    const response = await POST(request({ ...validPayload, name: " " }));
    expect(response.status).toBe(400);
    expect(dbMock.client.create).not.toHaveBeenCalled();
  });

  it("returns a setup error when the firm does not exist", async () => {
    dbMock.firm.findUnique.mockResolvedValue(null);
    const response = await POST(request(validPayload));
    expect(response.status).toBe(409);
    expect(dbMock.client.create).not.toHaveBeenCalled();
  });

  it("returns a controlled error when the database write fails", async () => {
    dbMock.client.create.mockRejectedValue(new Error("database unavailable"));
    const response = await POST(request(validPayload));
    expect(response.status).toBe(500);
  });

  it("lists firm clients and applies the search query", async () => {
    const response = await GET(new NextRequest("http://localhost:3108/api/clients?q=Rahul"));
    expect(response.status).toBe(200);
    expect(dbMock.client.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        firmId: "demo-firm",
        OR: expect.arrayContaining([{ name: { contains: "Rahul", mode: "insensitive" } }]),
      }),
    }));
  });

  it("returns a controlled error when listing clients fails", async () => {
    dbMock.client.findMany.mockRejectedValue(new Error("database unavailable"));
    const response = await GET(new NextRequest("http://localhost:3108/api/clients"));
    expect(response.status).toBe(503);
  });
});
