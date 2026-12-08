
import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  randomBytes
} from "node:crypto";

function key() {
  const raw = process.env.ENCRYPTION_KEY;

  if (!raw) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("ENCRYPTION_KEY is required in production");
    }
    return Buffer.alloc(32, 7);
  }

  const k = Buffer.from(raw, "base64");

  if (k.length !== 32) {
    throw new Error("ENCRYPTION_KEY must decode to exactly 32 bytes");
  }

  return k;
}

function identifierHashKey() {
  const raw = process.env.IDENTIFIER_HASH_KEY;

  if (!raw) {
    throw new Error("IDENTIFIER_HASH_KEY is required");
  }

  const k = Buffer.from(raw, "base64");

  if (k.length !== 32) {
    throw new Error("IDENTIFIER_HASH_KEY must decode to exactly 32 bytes");
  }

  return k;
}

export function encrypt(value: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);

  const ciphertext = Buffer.concat([
    c.update(value, "utf8"),
    c.final()
  ]);

  return `enc:v1:${iv.toString("base64url")}:${c.getAuthTag().toString("base64url")}:${ciphertext.toString("base64url")}`;
}

export function decrypt(value: string) {
  if (!isEncrypted(value)) return value;

  const [, v, iv, tag, data] = value.split(":");

  const d = createDecipheriv(
    "aes-256-gcm",
    key(),
    Buffer.from(iv, "base64url")
  );

  d.setAuthTag(Buffer.from(tag, "base64url"));

  return Buffer.concat([
    d.update(Buffer.from(data, "base64url")),
    d.final()
  ]).toString("utf8");
}

export function isEncrypted(value: string) {
  return value.startsWith("enc:v1:");
}

export function hashIdentifier(value: string) {
  const normalized = value.trim().toUpperCase();

  if (!normalized) return null;

  return createHmac("sha256", identifierHashKey())
    .update(normalized)
    .digest("hex");
}
