import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify, SignJWT } from "jose";
import bcrypt from "bcryptjs";

/**
 * Admin sign-in, completely separate from user accounts.
 *
 * There is one admin, defined by env vars:
 *   ADMIN_EMAIL     the login email
 *   ADMIN_PASSWORD  the password (plain, or a bcrypt hash starting with $2)
 *   ADMIN_SECRET    optional; signs the admin cookie (falls back to AUTH_SECRET)
 *
 * The session is a signed cookie scoped to this app. Changing ADMIN_EMAIL or
 * ADMIN_PASSWORD signs every open admin session out.
 */

const COOKIE = "bf_admin";
const HOURS = 12;

function config() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SECRET || process.env.AUTH_SECRET;
  if (!email || !password || !secret) return null;
  return { email, password, secret };
}

export function adminConfigured() {
  return config() !== null;
}

function key(secret: string) {
  return new TextEncoder().encode(`admin:${secret}`);
}

/** Fingerprint of the credentials: rotating them invalidates old cookies. */
function fingerprint(c: { email: string; password: string }) {
  return createHash("sha256").update(`${c.email}\n${c.password}`).digest("base64url").slice(0, 16);
}

function sameText(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export async function checkAdminCredentials(email: string, password: string) {
  const c = config();
  if (!c) return false;
  const emailOk = sameText(email.trim().toLowerCase(), c.email);
  const passOk = c.password.startsWith("$2") ? await bcrypt.compare(password, c.password) : sameText(password, c.password);
  return emailOk && passOk;
}

export async function startAdminSession() {
  const c = config();
  if (!c) throw new Error("Admin is not configured.");
  const token = await new SignJWT({ fp: fingerprint(c) })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("admin")
    .setIssuedAt()
    .setExpirationTime(`${HOURS}h`)
    .sign(key(c.secret));
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: HOURS * 3600,
  });
}

export async function endAdminSession() {
  (await cookies()).delete(COOKIE);
}

/** True when the request carries a valid admin cookie. */
export async function isAdmin() {
  const c = config();
  if (!c) return false;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, key(c.secret), { algorithms: ["HS256"], subject: "admin" });
    return payload.fp === fingerprint(c);
  } catch {
    return false;
  }
}

/** For admin pages: send anyone without an admin session to the admin login. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
