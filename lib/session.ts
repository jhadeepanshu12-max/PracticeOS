import { SignJWT, jwtVerify } from "jose";

export type PracticeSession = {
  userId: string;
  firmId: string;
  name: string;
  email: string;
  role: "PARTNER" | "MANAGER" | "STAFF" | "ACCOUNTS";
  sessionVersion: number;
};

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET must be set to at least 32 characters.");
  return new TextEncoder().encode(value);
}

export async function createSession(payload: PracticeSession) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer("practiceos")
    .setAudience("practiceos-app")
    .setExpirationTime("8h")
    .sign(secret());
}

export async function readSession(token?: string | null): Promise<PracticeSession | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), {
      issuer: "practiceos",
      audience: "practiceos-app",
    });
    if (
      typeof payload.userId !== "string" ||
      typeof payload.firmId !== "string" ||
      typeof payload.name !== "string" ||
      typeof payload.email !== "string" ||
      !["PARTNER", "MANAGER", "STAFF", "ACCOUNTS"].includes(String(payload.role)) ||
      typeof payload.sessionVersion !== "number"
    ) return null;
    return payload as unknown as PracticeSession;
  } catch {
    return null;
  }
}
