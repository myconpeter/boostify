"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { db } from "@/db";
import { adminActions } from "@/db/schema";
import { adminConfigured, checkAdminCredentials, endAdminSession, isAdmin, startAdminSession } from "@/lib/admin-auth";

export type AdminLoginState = { error?: string };

// Wrong guesses per IP, kept in memory: 5 tries, then a 15-minute lockout.
const MAX_TRIES = 5;
const LOCK_MS = 15 * 60 * 1000;
const tries = new Map<string, { n: number; until: number }>();

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "unknown";
}

export async function adminLoginAction(_prev: AdminLoginState, formData: FormData): Promise<AdminLoginState> {
  if (!adminConfigured()) return { error: "Admin sign-in isn't set up. Add ADMIN_EMAIL and ADMIN_PASSWORD to the server settings." };
  const ip = await clientIp();
  const now = Date.now();
  const t = tries.get(ip);
  if (t && t.n >= MAX_TRIES && t.until > now) {
    const mins = Math.ceil((t.until - now) / 60000);
    return { error: `Too many attempts. Try again in ${mins} minute${mins === 1 ? "" : "s"}.` };
  }

  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const ok = await checkAdminCredentials(email, password);
  if (!ok) {
    const n = t && t.until > now ? t.n + 1 : 1;
    tries.set(ip, { n, until: now + LOCK_MS });
    await db.insert(adminActions).values({ actor: "system", action: "admin.login_failed", details: { ip, email: email.slice(0, 120) } });
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return { error: "Wrong email or password." };
  }

  tries.delete(ip);
  await startAdminSession();
  await db.insert(adminActions).values({ actor: "admin", action: "admin.login", details: { ip } });
  redirect("/admin");
}

export async function adminLogoutAction() {
  if (await isAdmin()) await db.insert(adminActions).values({ actor: "admin", action: "admin.logout" });
  await endAdminSession();
  redirect("/admin/login");
}
