"use server";

import { revalidatePath, revalidateTag } from "next/cache";

import { PUBLIC_TAG } from "@/lib/shared-cache";
import { and, eq, gte, ne, or, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { db } from "@/db";
import { adminActions, events, ledgerEntries, payAddresses, paymentOrders, rounds, users, wallets } from "@/db/schema";
import { addressProblem, findCurrency } from "@/lib/payments";
import { isAdmin } from "@/lib/admin-auth";
import { confirmOrder } from "@/lib/orders";
import { emails } from "@/lib/email";

export type AdminState = { error?: string; ok?: string };

/** Every action re-checks the admin cookie; server actions are public endpoints. */
async function admin() {
  return (await isAdmin()) ? { id: "admin" } : null;
}

function refresh(userId?: string) {
  // Round totals, leaderboards and buyer feeds changed: drop the shared public cache now.
  revalidateTag(PUBLIC_TAG, { expire: 0 });
  revalidatePath("/admin", "layout");
  revalidatePath("/dashboard", "layout");
  if (userId) revalidatePath(`/admin/users/${userId}`);
}

/* ------------------------------------------------------------------ */

const adjustSchema = z.object({
  userId: z.string().min(1),
  direction: z.enum(["credit", "debit"]),
  balance: z.enum(["available", "rewards"]),
  amountUsd: z.coerce.number().positive("Enter an amount greater than zero.").max(10_000_000, "That amount is too large."),
  reason: z.string().trim().min(3, "Give a short reason (it is recorded in the audit log).").max(300),
});

/**
 * Top up (credit) or deduct (debit) a user's balance. Debits never take a
 * balance below zero. Every change writes a ledger entry and an audit row.
 */
export async function adjustWalletAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const me = await admin();
  if (!me) return { error: "Not allowed." };
  const parsed = adjustSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { userId, direction, balance, amountUsd, reason } = parsed.data;
  const amt = amountUsd.toFixed(2);
  const col = balance === "available" ? wallets.availableUsd : wallets.rewardsUsd;
  const label = balance === "available" ? "wallet" : "referral balance";

  const result = await db.transaction(async (tx) => {
    const [target] = await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).limit(1);
    if (!target) return "User not found.";
    // Make sure a wallet row exists (older accounts may not have one).
    await tx.insert(wallets).values({ userId }).onConflictDoNothing();

    const delta = direction === "credit" ? sql`${col} + ${amt}` : sql`${col} - ${amt}`;
    const updated = await tx
      .update(wallets)
      .set(balance === "available" ? { availableUsd: delta, updatedAt: new Date() } : { rewardsUsd: delta, updatedAt: new Date() })
      .where(direction === "debit" ? and(eq(wallets.userId, userId), gte(col, amt)) : eq(wallets.userId, userId))
      .returning({ availableUsd: wallets.availableUsd, rewardsUsd: wallets.rewardsUsd });
    if (!updated.length) return `The ${label} doesn't have $${amt} to deduct.`;

    await tx.insert(ledgerEntries).values({
      userId,
      kind: balance === "rewards" ? "adjustment" : direction === "credit" ? "deposit" : "withdrawal",
      amountUsd: amt,
      description: direction === "credit" ? `Top-up by support (${label})` : `Deduction by support (${label})`,
      metadata: { by: "admin", reason, balance, direction },
    });
    await tx.insert(adminActions).values({
      actor: "admin",
      action: `wallet.${direction}`,
      targetUserId: userId,
      amountUsd: amt,
      reason,
      details: { balance, after: updated[0] },
    });
    return null;
  });

  if (result) return { error: result };
  refresh(userId);
  return { ok: `${direction === "credit" ? "Added" : "Deducted"} $${Number(amt).toLocaleString("en-US", { minimumFractionDigits: 2 })} ${direction === "credit" ? "to" : "from"} the ${label}.` };
}

/* ------------------------------------------------------------------ */

export async function setUserDisabledAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const me = await admin();
  if (!me) return { error: "Not allowed." };
  const userId = String(formData.get("userId") ?? "");
  const disable = formData.get("disable") === "1";
  const reason = String(formData.get("reason") ?? "").trim();
  if (disable && reason.length < 3) return { error: "Give a short reason for disabling this account." };
  const done = await db.update(users).set({ disabledAt: disable ? new Date() : null }).where(eq(users.id, userId)).returning({ id: users.id });
  if (!done.length) return { error: "User not found." };
  await db.insert(adminActions).values({ actor: "admin", action: disable ? "user.disable" : "user.enable", targetUserId: userId, reason: reason || null });
  refresh(userId);
  return { ok: disable ? "Account disabled. The user is signed out on their next request." : "Account enabled." };
}

/* ------------------------------------------------------------------ */

export async function confirmPaymentAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const me = await admin();
  if (!me) return { error: "Not allowed." };
  const orderId = String(formData.get("orderId") ?? "");
  const txHash = String(formData.get("txHash") ?? "").trim() || undefined;
  const note = String(formData.get("note") ?? "").trim() || undefined;
  const res = await confirmOrder(orderId, { byAdmin: true, txHash, note });
  if (!res.ok) return { error: res.error };
  refresh();
  revalidatePath("/");
  return { ok: "Payment confirmed and tokens credited." };
}

export async function cancelPaymentAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const me = await admin();
  if (!me) return { error: "Not allowed." };
  const orderId = String(formData.get("orderId") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  if (reason.length < 3) return { error: "Give a short reason for cancelling." };
  const [o] = await db
    .update(paymentOrders)
    .set({ status: "cancelled", resolvedAt: new Date(), confirmedBy: "admin", note: reason })
    .where(and(eq(paymentOrders.id, orderId), eq(paymentOrders.status, "pending")))
    .returning();
  if (!o) return { error: "This payment was already handled." };
  const [u] = await db.select({ email: users.email }).from(users).where(eq(users.id, o.userId)).limit(1);
  if (u?.email) await emails.paymentCancelled(u.email, { reference: o.reference, amountUsd: Number(o.amountUsd), reason });
  await db.insert(adminActions).values({ actor: "admin", action: "payment.cancel", targetUserId: o.userId, amountUsd: o.amountUsd, reason, details: { orderId, reference: o.reference } });
  refresh();
  return { ok: "Payment order cancelled." };
}

/* ------------------------------------------------------------------ */

/**
 * Save, enable/disable or remove the receiving address for one
 * currency + network. Orders already created keep the address they were given.
 */
export async function saveWalletAddressAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const me = await admin();
  if (!me) return { error: "Not allowed." };
  const currency = String(formData.get("currency") ?? "");
  const network = String(formData.get("network") ?? "");
  const intent = String(formData.get("intent") ?? "save");
  if (!findCurrency(currency, network)) return { error: "Unknown currency or network." };
  const where = and(eq(payAddresses.currency, currency), eq(payAddresses.network, network));
  const [before] = await db.select().from(payAddresses).where(where);

  if (intent === "remove") {
    if (!before) return { error: "Nothing saved to remove." };
    await db.delete(payAddresses).where(where);
    await db.insert(adminActions).values({ actor: "admin", action: "address.remove", details: { currency, network, address: before.address } });
    refreshWallets();
    return { ok: "Address removed." };
  }

  if (intent === "toggle") {
    if (!before) return { error: "Save an address first." };
    await db.update(payAddresses).set({ enabled: !before.enabled, updatedAt: new Date() }).where(where);
    await db.insert(adminActions).values({ actor: "admin", action: before.enabled ? "address.disable" : "address.enable", details: { currency, network, address: before.address } });
    refreshWallets();
    return { ok: before.enabled ? "Turned off. Buyers can't pick this option now." : "Turned on. Buyers can pay this way again." };
  }

  const address = String(formData.get("address") ?? "").trim();
  const problem = addressProblem(network, address);
  if (problem) return { error: problem };
  if (before?.address === address) return { ok: "No change." };
  await db
    .insert(payAddresses)
    .values({ currency, network, address, enabled: true })
    .onConflictDoUpdate({ target: [payAddresses.currency, payAddresses.network], set: { address, updatedAt: new Date() } });
  await db.insert(adminActions).values({ actor: "admin", action: "address.set", details: { currency, network, address, previous: before?.address ?? null } });
  refreshWallets();
  return { ok: "Address saved. New orders use it right away." };
}

function refreshWallets() {
  revalidatePath("/admin/wallets");
  revalidatePath("/admin/audit");
}

/* ------------------------------------------------------------------ */

const editSchema = z.object({
  userId: z.string().min(1),
  name: z.string().trim().max(80, "Name is too long."),
  handle: z
    .string()
    .trim()
    .min(3, "Username needs at least 3 characters.")
    .max(24, "Username is too long.")
    .regex(/^[a-zA-Z0-9_.]+$/, "Username can only use letters, numbers, _ and ."),
  email: z.string().trim().toLowerCase().email("Enter a valid email."),
  emailVerified: z.enum(["0", "1"]).optional(),
  newPassword: z.string().max(200).optional(),
});

/** Edit a user's profile details, and optionally set a new password for them. */
export async function updateUserAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  if (!(await admin())) return { error: "Not allowed." };
  const parsed = editSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { userId, name, handle, email, emailVerified, newPassword } = parsed.data;
  const [before] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!before) return { error: "User not found." };

  const clash = await db
    .select({ id: users.id, email: users.email, handle: users.handle })
    .from(users)
    .where(and(ne(users.id, userId), or(eq(users.email, email), eq(sql`lower(${users.handle})`, handle.toLowerCase()))));
  if (clash.some((c) => c.email === email)) return { error: "Another account already uses that email." };
  if (clash.length) return { error: "Another account already uses that username." };

  const pw = newPassword?.trim() ?? "";
  if (pw && (pw.length < 8 || !/[a-zA-Z]/.test(pw) || !/\d/.test(pw))) return { error: "New password needs 8+ characters with a letter and a number." };

  const set: Partial<typeof users.$inferInsert> = { name: name || null, handle, email };
  if (emailVerified !== undefined) set.emailVerified = emailVerified === "1" ? (before.emailVerified ?? new Date()) : null;
  if (pw) set.passwordHash = await bcrypt.hash(pw, 12);
  await db.update(users).set(set).where(eq(users.id, userId));

  const changed: Record<string, { from: unknown; to: unknown }> = {};
  for (const k of ["name", "handle", "email"] as const) if ((before[k] ?? null) !== (set[k] ?? null)) changed[k] = { from: before[k], to: set[k] };
  if (emailVerified !== undefined && Boolean(before.emailVerified) !== (emailVerified === "1")) changed.emailVerified = { from: Boolean(before.emailVerified), to: emailVerified === "1" };
  if (pw) changed.password = { from: "…", to: "reset by admin" };
  if (!Object.keys(changed).length) return { ok: "No changes." };
  await db.insert(adminActions).values({ actor: "admin", action: "user.edit", targetUserId: userId, details: { changed } });
  refresh(userId);
  return { ok: pw ? "Details saved and password changed." : "Details saved." };
}

/**
 * Permanently delete a user and everything tied to them (wallet, holdings,
 * purchases, orders, history). The admin must type the user's email to confirm.
 * Round totals are left as they are: that money was really received.
 */
export async function deleteUserAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  if (!(await admin())) return { error: "Not allowed." };
  const userId = String(formData.get("userId") ?? "");
  const typed = String(formData.get("confirm") ?? "").trim().toLowerCase();
  const [u] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!u) return { error: "User not found." };
  const expected = (u.email ?? u.handle ?? "").toLowerCase();
  if (!typed || typed !== expected) return { error: `Type ${u.email ? "the user's email" : "the username"} exactly to confirm.` };

  const [w] = await db.select().from(wallets).where(eq(wallets.userId, userId));
  await db.insert(adminActions).values({
    actor: "admin",
    action: "user.delete",
    reason: String(formData.get("reason") ?? "").trim() || null,
    details: { userId, email: u.email, handle: u.handle, name: u.name, createdAt: u.createdAt, wallet: w ? { available: w.availableUsd, rewards: w.rewardsUsd } : null },
  });
  await db.update(users).set({ referredByUserId: null }).where(eq(users.referredByUserId, userId));
  await db.delete(users).where(eq(users.id, userId));
  revalidatePath("/admin", "layout");
  redirect("/admin/users?deleted=1");
}

/* ------------------------------------------------------------------ */

/**
 * Change when a sale round closes, or the Legion Race hard deadline.
 * The date is taken as the end of that day (23:59 UTC). A date in the past
 * closes it right away.
 */
export async function setEndDateAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const me = await admin();
  if (!me) return { error: "Not allowed." };
  const kind = String(formData.get("kind") ?? "");
  const slug = String(formData.get("slug") ?? "");
  const day = String(formData.get("date") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return { error: "Pick a date." };
  const when = new Date(`${day}T23:59:00Z`);
  if (Number.isNaN(when.getTime())) return { error: "That date isn't valid." };
  if (when.getTime() > Date.now() + 3 * 365 * 86_400_000) return { error: "Pick a date within the next 3 years." };

  let previous: Date | null = null;
  if (kind === "round") {
    const [r] = await db.select({ closesAt: rounds.closesAt }).from(rounds).where(eq(rounds.slug, slug)).limit(1);
    if (!r) return { error: "Round not found." };
    previous = r.closesAt;
    await db.update(rounds).set({ closesAt: when }).where(eq(rounds.slug, slug));
  } else if (kind === "event") {
    const [e] = await db.select({ hardDeadline: events.hardDeadline }).from(events).where(eq(events.slug, slug)).limit(1);
    if (!e) return { error: "Event not found." };
    previous = e.hardDeadline;
    await db.update(events).set({ hardDeadline: when }).where(eq(events.slug, slug));
  } else {
    return { error: "Unknown item." };
  }

  await db.insert(adminActions).values({
    actor: "admin",
    action: kind === "round" ? "round.close_date" : "event.deadline",
    details: { slug, to: when.toISOString(), from: previous?.toISOString() ?? null },
  });
  refresh();
  const label = when.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  if (when.getTime() <= Date.now()) return { ok: kind === "round" ? `Saved. The round is now closed to buyers.` : `Saved. The Legion Race has ended.` };
  return { ok: kind === "round" ? `Saved. Buyers can purchase until the end of ${label} (UTC).` : `Saved. The Legion Race now runs until the end of ${label} (UTC).` };
}
