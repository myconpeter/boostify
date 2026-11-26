import "server-only";

import { createHash, randomInt } from "node:crypto";
import { and, desc, eq, gt } from "drizzle-orm";

import { db } from "@/db";
import { emailCodes } from "@/db/schema";

export type CodePurpose = "verify" | "reset";

const TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const RESEND_GAP_MS = 60 * 1000;

const hash = (email: string, code: string) => createHash("sha256").update(`${email}:${code}`).digest("hex");

/**
 * Issues a fresh 6-digit code, replacing any earlier one for the same purpose.
 * Returns null when a code was sent less than a minute ago (resend throttle).
 */
export async function issueCode(email: string, purpose: CodePurpose): Promise<string | null> {
  const [recent] = await db
    .select({ createdAt: emailCodes.createdAt })
    .from(emailCodes)
    .where(and(eq(emailCodes.email, email), eq(emailCodes.purpose, purpose)))
    .orderBy(desc(emailCodes.createdAt))
    .limit(1);
  if (recent && Date.now() - recent.createdAt.getTime() < RESEND_GAP_MS) return null;

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await db.delete(emailCodes).where(and(eq(emailCodes.email, email), eq(emailCodes.purpose, purpose)));
  await db.insert(emailCodes).values({ email, purpose, codeHash: hash(email, code), expiresAt: new Date(Date.now() + TTL_MS) });
  return code;
}

/** Checks a code. Correct codes are consumed; wrong ones count toward the attempt cap. */
export async function consumeCode(email: string, purpose: CodePurpose, code: string): Promise<"ok" | "invalid" | "expired"> {
  const [row] = await db
    .select()
    .from(emailCodes)
    .where(and(eq(emailCodes.email, email), eq(emailCodes.purpose, purpose), gt(emailCodes.expiresAt, new Date())))
    .limit(1);
  if (!row || row.attempts >= MAX_ATTEMPTS) return "expired";
  if (row.codeHash !== hash(email, code.trim())) {
    await db.update(emailCodes).set({ attempts: row.attempts + 1 }).where(eq(emailCodes.id, row.id));
    return row.attempts + 1 >= MAX_ATTEMPTS ? "expired" : "invalid";
  }
  await db.delete(emailCodes).where(eq(emailCodes.id, row.id));
  return "ok";
}
