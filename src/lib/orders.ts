import "server-only";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { adminActions, payAddresses, paymentOrders, rounds, users } from "@/db/schema";
import { emails } from "@/lib/email";
import { executePurchase } from "@/lib/purchase-core";
import { addressEnvKey, DEMO_ADDRESS } from "@/lib/payments";

export function isDemoPayments() {
  return process.env.SETTLEMENT_MODE !== "live";
}

/**
 * Receiving address for a currency + network. Order of precedence:
 * the address saved in /admin/wallets (a disabled row means "not offered"),
 * then a PAY_ADDRESS_* env value, then the demo placeholder in mock mode.
 */
export async function depositAddressFor(code: string, network: string) {
  const [row] = await db
    .select({ address: payAddresses.address, enabled: payAddresses.enabled })
    .from(payAddresses)
    .where(and(eq(payAddresses.currency, code), eq(payAddresses.network, network)));
  if (row) return row.enabled ? row.address : null;
  const configured = process.env[addressEnvKey(code, network)];
  if (configured) return configured;
  if (!isDemoPayments()) return null; // live mode must never show a placeholder
  return DEMO_ADDRESS[network] ?? DEMO_ADDRESS.Bitcoin;
}

/**
 * Confirms a pending order and records the purchase exactly once.
 * The status flip from 'pending' is the idempotency guard: a second call
 * (double click, webhook retry, two admins) finds nothing to update.
 */
export async function confirmOrder(orderId: string, opts: { byAdmin?: boolean; txHash?: string; note?: string; allowClosedRound?: boolean } = {}) {
  const [claimed] = await db
    .update(paymentOrders)
    .set({ status: "paid", resolvedAt: new Date(), confirmedBy: opts.byAdmin ? "admin" : null, txHash: opts.txHash ?? null, note: opts.note ?? null })
    .where(and(eq(paymentOrders.id, orderId), eq(paymentOrders.status, "pending")))
    .returning();
  if (!claimed) return { ok: false as const, error: "This payment was already handled." };

  const res = await executePurchase({
    userId: claimed.userId,
    roundId: claimed.roundId,
    amountUsd: Number(claimed.amountUsd),
    source: "external",
    externalRef: claimed.reference,
    allowClosedRound: opts.allowClosedRound ?? Boolean(opts.byAdmin),
  });

  if (!res.ok) {
    // Put the order back so it can be retried or cancelled.
    await db.update(paymentOrders).set({ status: "pending", resolvedAt: null, confirmedBy: null }).where(eq(paymentOrders.id, orderId));
    return res;
  }

  await db.update(paymentOrders).set({ contributionId: res.contributionId }).where(eq(paymentOrders.id, orderId));
  if (opts.byAdmin) {
    await db.insert(adminActions).values({
      actor: "admin",
      action: "payment.confirm",
      targetUserId: claimed.userId,
      amountUsd: claimed.amountUsd,
      reason: opts.note ?? null,
      details: { orderId, reference: claimed.reference, txHash: opts.txHash ?? null, currency: claimed.currency, network: claimed.network },
    });
  }
  const [info] = await db
    .select({ email: users.email, round: rounds.name })
    .from(users)
    .leftJoin(rounds, eq(rounds.id, claimed.roundId))
    .where(eq(users.id, claimed.userId))
    .limit(1);
  if (info?.email) await emails.paymentConfirmed(info.email, { reference: claimed.reference, amountUsd: Number(claimed.amountUsd), round: info.round });

  return { ok: true as const, contributionId: res.contributionId, roundSlug: res.roundSlug };
}
