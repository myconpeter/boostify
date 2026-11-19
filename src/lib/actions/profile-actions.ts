"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { users } from "@/db/schema";
import { requireUser } from "@/lib/session";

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
