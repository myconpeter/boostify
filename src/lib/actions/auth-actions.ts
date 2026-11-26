"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";

import { AuthError } from "next-auth";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { db } from "@/db";
import { users, wallets } from "@/db/schema";
import { signIn } from "@/lib/auth";
import { emails } from "@/lib/email";
import { consumeCode, issueCode } from "@/lib/email-codes";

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
      referralCode: `AQV-${handle.slice(0, 6).toUpperCase()}${Math.floor(
        Math.random() * 90 + 10,
      )}`,
    })
    .returning({ id: users.id });

  await db.insert(wallets).values({ userId: created.id });

  // The account can't sign in until the email is confirmed with a code.
  const code = await issueCode(email, "verify");
  if (code) await emails.verifyCode(email, code);
  redirect(`/verify-email?email=${encodeURIComponent(email)}`);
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

  // Check the password here first so an unverified account can be sent to
  // the code screen (only once the password is known to be right).
  const [user] = await db
    .select({ passwordHash: users.passwordHash, emailVerified: users.emailVerified, disabledAt: users.disabledAt })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  const passwordOk = Boolean(user?.passwordHash) && (await bcrypt.compare(password, user!.passwordHash!));
  if (!passwordOk || user?.disabledAt) {
    return { error: "That email and password combination didn't work." };
  }
  if (!user!.emailVerified) {
    const code = await issueCode(email, "verify");
    if (code) await emails.verifyCode(email, code);
    redirect(`/verify-email?email=${encodeURIComponent(email)}`);
  }

  await emails.newSignIn(email, new Date(), (await headers()).get("user-agent"));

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

/* ------------------------------------------------------------------ */
/* Email verification                                                  */
/* ------------------------------------------------------------------ */

export type CodeFormState = { error?: string; info?: string };

const emailField = (fd: FormData) => String(fd.get("email") ?? "").trim().toLowerCase();

export async function verifyEmailAction(_prev: CodeFormState, formData: FormData): Promise<CodeFormState> {
  const email = emailField(formData);
  const code = String(formData.get("code") ?? "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) return { error: "Enter the 6-digit code from the email." };

  const [user] = await db.select({ id: users.id, name: users.name, emailVerified: users.emailVerified }).from(users).where(eq(users.email, email)).limit(1);
  if (!user) return { error: "That code is incorrect." };
  if (user.emailVerified) redirect(`/login?verified=1&email=${encodeURIComponent(email)}`);

  const res = await consumeCode(email, "verify", code);
  if (res === "expired") return { error: "This code has expired or had too many attempts. Send a new one." };
  if (res === "invalid") return { error: "That code is incorrect." };

  await db.update(users).set({ emailVerified: new Date() }).where(eq(users.id, user.id));
  await emails.welcome(email, user.name);
  redirect(`/login?verified=1&email=${encodeURIComponent(email)}`);
}

export async function resendVerifyCodeAction(_prev: CodeFormState, formData: FormData): Promise<CodeFormState> {
  const email = emailField(formData);
  const [user] = await db.select({ emailVerified: users.emailVerified }).from(users).where(eq(users.email, email)).limit(1);
  if (user && !user.emailVerified) {
    const code = await issueCode(email, "verify");
    if (!code) return { error: "Please wait a minute before asking for another code." };
    await emails.verifyCode(email, code);
  }
  return { info: "A new code is on its way. Check your inbox and spam folder." };
}

/* ------------------------------------------------------------------ */
/* Forgot password                                                     */
/* ------------------------------------------------------------------ */

export type ResetState = { error?: string; step?: "code"; email?: string; info?: string };

const NewPassword = z.string().min(8, "Use at least 8 characters.").max(128).regex(/[A-Za-z]/, "Include a letter.").regex(/\d/, "Include a number.");

/** Step 1: send a reset code. Always answers the same way so it can't reveal which emails have accounts. */
export async function requestPasswordResetAction(_prev: ResetState, formData: FormData): Promise<ResetState> {
  const email = emailField(formData);
  if (!z.string().email().safeParse(email).success) return { error: "Enter a valid email address." };
  const [user] = await db.select({ id: users.id, disabledAt: users.disabledAt }).from(users).where(eq(users.email, email)).limit(1);
  if (user && !user.disabledAt) {
    const code = await issueCode(email, "reset");
    if (code) await emails.resetCode(email, code);
  }
  return { step: "code", email, info: "If an account exists for that email, we've sent it a 6-digit code." };
}

/** Step 2: check the code and set the new password. */
export async function resetPasswordAction(_prev: ResetState, formData: FormData): Promise<ResetState> {
  const email = emailField(formData);
  const code = String(formData.get("code") ?? "").replace(/\s/g, "");
  const back = { step: "code" as const, email };
  if (!/^\d{6}$/.test(code)) return { ...back, error: "Enter the 6-digit code from the email." };
  const pw = NewPassword.safeParse(formData.get("password"));
  if (!pw.success) return { ...back, error: pw.error.issues[0].message };
  if (formData.get("confirmPassword") !== pw.data) return { ...back, error: "The passwords don't match." };

  const res = await consumeCode(email, "reset", code);
  if (res === "expired") return { ...back, error: "This code has expired or had too many attempts. Request a new one." };
  if (res === "invalid") return { ...back, error: "That code is incorrect." };

  // Receiving the code proves ownership of the inbox, so the email counts as verified too.
  await db.update(users).set({ passwordHash: await bcrypt.hash(pw.data, 10), emailVerified: new Date() }).where(eq(users.email, email));
  await emails.passwordChanged(email);
  redirect(`/login?reset=1&email=${encodeURIComponent(email)}`);
}
