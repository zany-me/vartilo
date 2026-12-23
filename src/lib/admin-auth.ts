import crypto from "crypto";
import type { Db } from "mongodb";
import { cookies } from "next/headers";

import { getMongoClient } from "@/lib/mongodb";

export const ADMIN_COOKIE = "vartilo_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const DEFAULT_ADMIN_EMAIL = "himanshukumar935437@gmail.com";
const DEFAULT_ADMIN_PASSWORD = "secretBackdoor01";

function getSessionSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || "vartilo-admin-hmac-secret-9f2c8b1e4a7d";
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, expectedHex] = storedHash.split(":");
  if (!salt || !expectedHex) return false;
  const derivedHex = crypto.scryptSync(password, salt, 64).toString("hex");
  return safeEqual(derivedHex, expectedHex);
}

async function ensureDefaultAdmin(db: Db) {
  const users = db.collection("users");
  const existing = await users.findOne({ email: DEFAULT_ADMIN_EMAIL });
  if (!existing) {
    await users.insertOne({
      email: DEFAULT_ADMIN_EMAIL,
      passwordHash: hashPassword(DEFAULT_ADMIN_PASSWORD),
      role: "admin",
      createdAt: new Date(),
    });
  }
}

export async function authenticateAdminFromDb(
  email: string,
  password: string,
): Promise<{ email: string; role: "admin" } | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !password) return null;

  const client = await getMongoClient();
  const db = client.db();
  await ensureDefaultAdmin(db);

  const user = await db.collection("users").findOne<{
    email: string;
    passwordHash?: string;
    role?: string;
  }>({ email: normalized, role: "admin" });

  if (!user || user.role !== "admin" || typeof user.passwordHash !== "string") {
    return null;
  }

  if (!verifyPassword(password, user.passwordHash)) {
    return null;
  }

  return { email: user.email, role: "admin" };
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
}

export function createSessionToken(email: string, role: "admin"): string {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ email, role, exp })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined): { email: string; role: "admin" } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = sign(payload);
  if (!safeEqual(sig, expected)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      email?: string;
      role?: string;
      exp?: number;
    };
    if (!parsed.email || parsed.role !== "admin" || !parsed.exp || Date.now() > parsed.exp) return null;
    return { email: parsed.email, role: "admin" };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<{ email: string; role: "admin" } | null> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  return verifySessionToken(token);
}
