"use server";

import { revalidatePath } from "next/cache";
import { and, eq, gte, sql } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { adminActions, ledgerEntries, payAddresses, paymentOrders, users, wallets } from "@/db/schema";
import { addressProblem, findCurrency } from "@/lib/payments";
import { currentActiveUser } from "@/lib/session";
import { confirmOrder } from "@/lib/orders";

export type AdminState = { error?: string; ok?: string };

async function admin() {
  const u = await currentActiveUser();
  return u?.isAdmin ? u : null;
}

function refresh(userId?: string) {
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
      metadata: { adminId: me.id, reason, balance, direction },
    });
    await tx.insert(adminActions).values({
      adminId: me.id,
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
  if (userId === me.id) return { error: "You can't disable your own account." };
  if (disable && reason.length < 3) return { error: "Give a short reason for disabling this account." };
  const done = await db.update(users).set({ disabledAt: disable ? new Date() : null }).where(eq(users.id, userId)).returning({ id: users.id });
  if (!done.length) return { error: "User not found." };
  await db.insert(adminActions).values({ adminId: me.id, action: disable ? "user.disable" : "user.enable", targetUserId: userId, reason: reason || null });
  refresh(userId);
  return { ok: disable ? "Account disabled. The user is signed out on their next request." : "Account enabled." };
}

export async function setUserAdminAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const me = await admin();
  if (!me) return { error: "Not allowed." };
  const userId = String(formData.get("userId") ?? "");
  const makeAdmin = formData.get("makeAdmin") === "1";
  if (userId === me.id && !makeAdmin) return { error: "You can't remove your own admin access." };
  const done = await db.update(users).set({ isAdmin: makeAdmin }).where(eq(users.id, userId)).returning({ id: users.id });
  if (!done.length) return { error: "User not found." };
  await db.insert(adminActions).values({ adminId: me.id, action: makeAdmin ? "user.grant_admin" : "user.revoke_admin", targetUserId: userId });
  refresh(userId);
  return { ok: makeAdmin ? "Admin access granted." : "Admin access removed." };
}

/* ------------------------------------------------------------------ */

export async function confirmPaymentAction(_prev: AdminState, formData: FormData): Promise<AdminState> {
  const me = await admin();
  if (!me) return { error: "Not allowed." };
  const orderId = String(formData.get("orderId") ?? "");
  const txHash = String(formData.get("txHash") ?? "").trim() || undefined;
  const note = String(formData.get("note") ?? "").trim() || undefined;
  const res = await confirmOrder(orderId, { adminId: me.id, txHash, note });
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
    .set({ status: "cancelled", resolvedAt: new Date(), confirmedBy: me.id, note: reason })
    .where(and(eq(paymentOrders.id, orderId), eq(paymentOrders.status, "pending")))
    .returning();
  if (!o) return { error: "This payment was already handled." };
  await db.insert(adminActions).values({ adminId: me.id, action: "payment.cancel", targetUserId: o.userId, amountUsd: o.amountUsd, reason, details: { orderId, reference: o.reference } });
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
    await db.insert(adminActions).values({ adminId: me.id, action: "address.remove", details: { currency, network, address: before.address } });
    refreshWallets();
    return { ok: "Address removed." };
  }

  if (intent === "toggle") {
    if (!before) return { error: "Save an address first." };
    await db.update(payAddresses).set({ enabled: !before.enabled, updatedBy: me.id, updatedAt: new Date() }).where(where);
    await db.insert(adminActions).values({ adminId: me.id, action: before.enabled ? "address.disable" : "address.enable", details: { currency, network, address: before.address } });
    refreshWallets();
    return { ok: before.enabled ? "Turned off. Buyers can't pick this option now." : "Turned on. Buyers can pay this way again." };
  }

  const address = String(formData.get("address") ?? "").trim();
  const problem = addressProblem(network, address);
  if (problem) return { error: problem };
  if (before?.address === address) return { ok: "No change." };
  await db
    .insert(payAddresses)
    .values({ currency, network, address, enabled: true, updatedBy: me.id })
    .onConflictDoUpdate({ target: [payAddresses.currency, payAddresses.network], set: { address, updatedBy: me.id, updatedAt: new Date() } });
  await db.insert(adminActions).values({ adminId: me.id, action: "address.set", details: { currency, network, address, previous: before?.address ?? null } });
  refreshWallets();
  return { ok: "Address saved. New orders use it right away." };
}

function refreshWallets() {
  revalidatePath("/admin/wallets");
  revalidatePath("/admin/audit");
}
