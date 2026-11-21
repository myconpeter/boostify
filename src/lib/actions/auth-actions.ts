"use server";

import { redirect } from "next/navigation";

import { AuthError } from "next-auth";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { db } from "@/db";
import { users, wallets } from "@/db/schema";
import { signIn } from "@/lib/auth";

export type AuthFormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
};

const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Tell us what to call you.").max(80),
    email: z.string().trim().toLowerCase().email("Enter a valid email address."),
    password: z
      .string()
      .min(8, "Use at least 8 characters.")
      .max(200, "That password is too long."),
    acceptTerms: z.literal("on", {
      message: "You need to accept the terms to continue.",
    }),
    marketingOptIn: z.string().optional(),
    referralCode: z.string().trim().optional(),
  });

function handleFromEmail(email: string) {
  return email.split("@")[0].replace(/[^a-z0-9]/gi, "").toLowerCase();
}

async function uniqueHandle(base: string) {
  const candidate = base || "member";
  for (let i = 0; i < 12; i++) {
    const attempt = i === 0 ? candidate : `${candidate}${i}`;
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.handle, attempt))
      .limit(1);
    if (!existing) return attempt;
  }
  return `${candidate}${Date.now().toString().slice(-5)}`;
}

export async function registerAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    acceptTerms: formData.get("acceptTerms"),
    marketingOptIn: formData.get("marketingOptIn") ?? undefined,
    referralCode: formData.get("referralCode") ?? undefined,
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { fieldErrors };
  }

  const { name, email, password, marketingOptIn, referralCode } = parsed.data;

  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing) {
    return {
      fieldErrors: {
        email: "An account already exists for that email. Try signing in.",
      },
    };
  }

  // Resolve the referrer before creating anything.
  let referredByUserId: string | null = null;
  if (referralCode) {
    const [referrer] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.referralCode, referralCode.toUpperCase()))
      .limit(1);
    if (!referrer) return { error: "That referral code doesn't exist. Check it, or leave the box empty." };
    referredByUserId = referrer.id;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const handle = await uniqueHandle(handleFromEmail(email));

  const [created] = await db
    .insert(users)
    .values({
      name,
      email,
      passwordHash,
      handle,
      referredByUserId,
      marketingOptIn: marketingOptIn === "on",
      referralCode: `BOOSTY-${handle.slice(0, 6).toUpperCase()}${Math.floor(
        Math.random() * 90 + 10,
      )}`,
    })
    .returning({ id: users.id });

  await db.insert(wallets).values({ userId: created.id });

  // signIn redirects on success, which throws NEXT_REDIRECT - let it bubble.
  await signIn("credentials", {
    email,
    password,
    redirectTo: "/dashboard",
  });

  return {};
}

export async function loginAction(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/dashboard");

  if (!email || !password) {
    return { error: "Enter your email and password." };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: next.startsWith("/") ? next : "/dashboard",
    });
    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        return { error: "That email and password combination didn't work." };
      }
      return { error: "We couldn't sign you in. Try again." };
    }
    // NEXT_REDIRECT and anything else must keep bubbling.
    throw error;
  }
}

export async function googleSignInAction(formData: FormData) {
  const next = String(formData.get("next") ?? "/dashboard");
  if (!process.env.AUTH_GOOGLE_ID || !process.env.AUTH_GOOGLE_SECRET) redirect("/login?google=off");
  await signIn("google", {
    redirectTo: next.startsWith("/") ? next : "/dashboard",
  });
}

/** Looks up a referral code for the register form's "Check" button. */
export async function checkReferralCodeAction(code: string): Promise<boolean> {
  const c = String(code ?? "").trim().toUpperCase();
  if (c.length < 4 || c.length > 40) return false;
  const [row] = await db.select({ id: users.id }).from(users).where(eq(users.referralCode, c)).limit(1);
  return Boolean(row);
}
