"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { users } from "@/db/schema";
import bcrypt from "bcryptjs";
import { currentActiveUser, requireUser } from "@/lib/session";
import { emails } from "@/lib/email";

const Username = z
  .string()
  .trim()
  .min(3, "Use at least 3 characters.")
  .max(24, "Use at most 24 characters.")
  .regex(/^[a-zA-Z0-9_.]+$/, "Use letters, numbers, dots and underscores only.");

export type UsernameState = { error?: string; ok?: boolean };

/** Sets the signed-in user's public username (shown on profile and referrals). */
export async function setUsernameAction(_prev: UsernameState, formData: FormData): Promise<UsernameState> {
  const user = await requireUser();
  const parsed = Username.safeParse(formData.get("username"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const handle = parsed.data.toLowerCase();
  const [taken] = await db.select({ id: users.id }).from(users).where(eq(users.handle, handle)).limit(1);
  if (taken && taken.id !== user.id) return { error: "That username is already taken." };

  await db.update(users).set({ handle }).where(eq(users.id, user.id));
  revalidatePath("/dashboard", "layout");
  return { ok: true };
}

const NewPassword = z.string().min(8, "Use at least 8 characters.").max(128).regex(/[A-Za-z]/, "Include a letter.").regex(/\d/, "Include a number.");

export type PasswordState = { error?: string; ok?: boolean };

/** Change (or, for Google-only accounts, set) the account password. */
export async function changePasswordAction(_prev: PasswordState, formData: FormData): Promise<PasswordState> {
  const user = await currentActiveUser();
  if (!user) return { error: "Please sign in again." };
  const next = NewPassword.safeParse(formData.get("newPassword"));
  if (!next.success) return { error: next.error.issues[0].message };
  if (formData.get("confirmPassword") !== next.data) return { error: "The new passwords don't match." };
  if (user.passwordHash) {
    const ok = await bcrypt.compare(String(formData.get("currentPassword") ?? ""), user.passwordHash);
    if (!ok) return { error: "Your current password is incorrect." };
  }
  const [row] = await db.update(users).set({ passwordHash: await bcrypt.hash(next.data, 10) }).where(eq(users.id, user.id)).returning({ email: users.email });
  if (row?.email) await emails.passwordChanged(row.email);
  return { ok: true };
}
