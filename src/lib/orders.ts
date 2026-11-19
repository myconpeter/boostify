import "server-only";
import { and, eq } from "drizzle-orm";

import { db } from "@/db";
import { adminActions, paymentOrders } from "@/db/schema";
import { executePurchase } from "@/lib/purchase-core";
import { addressEnvKey, DEMO_ADDRESS } from "@/lib/payments";

export function isDemoPayments() {
  return process.env.SETTLEMENT_MODE !== "live";
}

/** Receiving address for a network: configured env value, else the demo placeholder. */
export function depositAddressFor(code: string, network: string) {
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
export async function confirmOrder(orderId: string, opts: { adminId?: string; txHash?: string; note?: string; allowClosedRound?: boolean } = {}) {
  const [claimed] = await db
    .update(paymentOrders)
    .set({ status: "paid", resolvedAt: new Date(), confirmedBy: opts.adminId ?? null, txHash: opts.txHash ?? null, note: opts.note ?? null })
    .where(and(eq(paymentOrders.id, orderId), eq(paymentOrders.status, "pending")))
    .returning();
  if (!claimed) return { ok: false as const, error: "This payment was already handled." };

  const res = await executePurchase({
    userId: claimed.userId,
    roundId: claimed.roundId,
    amountUsd: Number(claimed.amountUsd),
    source: "external",
    externalRef: claimed.reference,
    allowClosedRound: opts.allowClosedRound ?? Boolean(opts.adminId),
  });

  if (!res.ok) {
    // Put the order back so it can be retried or cancelled.
    await db.update(paymentOrders).set({ status: "pending", resolvedAt: null, confirmedBy: null }).where(eq(paymentOrders.id, orderId));
    return res;
  }

  await db.update(paymentOrders).set({ contributionId: res.contributionId }).where(eq(paymentOrders.id, orderId));
  if (opts.adminId) {
    await db.insert(adminActions).values({
      adminId: opts.adminId,
      action: "payment.confirm",
      targetUserId: claimed.userId,
      amountUsd: claimed.amountUsd,
      reason: opts.note ?? null,
      details: { orderId, reference: claimed.reference, txHash: opts.txHash ?? null, currency: claimed.currency, network: claimed.network },
    });
  }
  return { ok: true as const, contributionId: res.contributionId, roundSlug: res.roundSlug };
}
