import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const ADMIN_SESSION_COOKIE = "bep_admin_session";
const SESSION_DAYS = 7;

function getAdminPassword(): string {
  // Fallback dev — ganti lewat env di production
  return process.env.ADMIN_PASSWORD || "admin123";
}

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_PASSWORD ||
    "bep-dev-session-secret-change-me"
  );
}

function sign(payload: string): string {
  return createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  try {
    const ba = Buffer.from(a);
    const bb = Buffer.from(b);
    if (ba.length !== bb.length) return false;
    return timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}

/** Verifikasi password admin (server-only). */
export function verifyAdminPassword(password: string): boolean {
  const expected = getAdminPassword();
  return safeEqual(password, expected);
}

/** Buat token sesi (base64url: admin:exp:sig). */
export function createSessionToken(): string {
  const exp = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const payload = `admin:${exp}`;
  const sig = sign(payload);
  return Buffer.from(`${payload}:${sig}`, "utf8").toString("base64url");
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  try {
    const raw = Buffer.from(token, "base64url").toString("utf8");
    const parts = raw.split(":");
    if (parts.length !== 3) return false;
    const [role, expStr, sig] = parts;
    if (role !== "admin") return false;
    const exp = Number(expStr);
    if (!Number.isFinite(exp) || Date.now() > exp) return false;
    const payload = `${role}:${expStr}`;
    const expected = sign(payload);
    return safeEqual(sig, expected);
  } catch {
    return false;
  }
}

/** Cek cookie sesi admin di request server. */
export async function isAdminAuthenticated(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(ADMIN_SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

export function sessionCookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
