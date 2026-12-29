"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";

import { PUBLIC_TAG } from "@/lib/shared-cache";
import { redirect } from "next/navigation";
import { and, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { ledgerEntries, paymentOrders, referralRewards, users, wallets } from "@/db/schema";
import { emails } from "@/lib/email";
import { currentActiveUser } from "@/lib/session";
import { executePurchase, validatePurchase } from "@/lib/purchase-core";
import { confirmOrder, depositAddressFor, isDemoPayments } from "@/lib/orders";
import { cryptoAmount, findCurrency, METHODS } from "@/lib/payments";

export type PurchaseState = { error?: string; ok?: boolean };

function revalidateMoney(roundSlug?: string) {
  // Round totals, leaderboards and buyer feeds changed: drop the shared public cache now.
  revalidateTag(PUBLIC_TAG, { expire: 0 });
  revalidatePath("/dashboard", "layout");
  revalidatePath("/admin", "layout");
  revalidatePath("/");
  if (roundSlug) revalidatePath(`/rounds/${roundSlug}`);
}

const buySchema = z.object({
  roundSlug: z.string().min(1),
  amountUsd: z.coerce.number().positive("Enter an amount greater than zero."),
});

/** Buy from the platform wallet balance (the /rounds/[slug]/buy page). */
export async function buyRoundAction(_prev: PurchaseState, formData: FormData): Promise<PurchaseState> {
  const user = await currentActiveUser();
  if (!user) return { error: "You need to be signed in to buy." };

  const parsed = buySchema.safeParse({ roundSlug: formData.get("roundSlug"), amountUsd: formData.get("amountUsd") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the amount." };
  const { roundSlug, amountUsd } = parsed.data;

  const check = await validatePurchase(roundSlug, amountUsd);
  if (!check.ok) return { error: check.error };

  // The wallet balance is our own ledger (funded by confirmed payments or
  // admin top-ups), so paying from it is an internal debit in both modes.
  const res = await executePurchase({ userId: user.id, roundId: check.round.id, amountUsd, source: "wallet", externalRef: `wallet_${crypto.randomUUID()}` });
  if (!res.ok) return { error: res.error };

  revalidateMoney(roundSlug);
  redirect(`/rounds/${roundSlug}/receipt?amount=${amountUsd}`);
}

/* ------------------------------------------------------------------ */
/* Buy flow (Collective purchase modal)                                */
/* ------------------------------------------------------------------ */

const orderSchema = z.object({
  roundSlug: z.string().min(1),
  amountUsd: z.coerce.number().positive(),
  method: z.enum(METHODS.map((m) => m.id) as [string, ...string[]]),
  currency: z.string().min(2).max(10),
  network: z.string().min(2).max(40),
});

export type OrderView = {
  id: string;
  reference: string;
  status: "pending" | "paid" | "cancelled" | "expired";
  amountUsd: number;
  currency: string;
  network: string;
  payAmount: string;
  address: string;
  demo: boolean;
};

export type CreateOrderResult = { error: string } | { order: OrderView } | { paidFromRewards: true; roundSlug: string };

/**
 * Step 3 of the buy flow. Paying from referral balance completes at once;
 * crypto methods create a pending order with the amount recomputed here
 * (never trusted from the browser).
 */
export async function createPaymentOrderAction(input: z.input<typeof orderSchema>): Promise<CreateOrderResult> {
  const user = await currentActiveUser();
  if (!user) return { error: "Please sign in again." };
  const parsed = orderSchema.safeParse(input);
  if (!parsed.success) return { error: "Check the payment details." };
  const { roundSlug, amountUsd, method, currency, network } = parsed.data;

  const check = await validatePurchase(roundSlug, amountUsd);
  if (!check.ok) return { error: check.error };

  if (method === "referral") {
    const res = await executePurchase({ userId: user.id, roundId: check.round.id, amountUsd, source: "rewards", externalRef: `rewards_${Date.now()}` });
    if (!res.ok) return { error: res.error };
    revalidateMoney(roundSlug);
    return { paidFromRewards: true, roundSlug };
  }

  const cur = findCurrency(currency, network);
  if (!cur) return { error: "That currency and network combination isn't supported." };
  const address = await depositAddressFor(cur.code, network);
  if (!address) return { error: "Payments in this currency are not available yet. Please choose another currency." };

  // Reuse an identical pending order instead of piling up duplicates.
  const [existing] = await db
    .select()
    .from(paymentOrders)
    .where(
      and(
        eq(paymentOrders.userId, user.id),
        eq(paymentOrders.roundId, check.round.id),
        eq(paymentOrders.status, "pending"),
        eq(paymentOrders.amountUsd, amountUsd.toFixed(2)),
        eq(paymentOrders.currency, cur.code),
        eq(paymentOrders.network, network),
      ),
    )
    .limit(1);

  const order =
    existing ??
    (
      await db
        .insert(paymentOrders)
        .values({
          reference: `AQV-${randomBytes(4).toString("hex").toUpperCase()}`,
          userId: user.id,
          roundId: check.round.id,
          amountUsd: amountUsd.toFixed(2),
          method,
          currency: cur.code,
          network,
          payAmount: String(cryptoAmount(cur, amountUsd)),
          depositAddress: address,
        })
        .returning()
    )[0];

  if (!existing) {
    const [u] = await db.select({ email: users.email }).from(users).where(eq(users.id, user.id)).limit(1);
    if (u?.email)
      await emails.orderCreated(u.email, {
        reference: order.reference,
        amountUsd: Number(order.amountUsd),
        payAmount: order.payAmount,
        currency: order.currency,
        network: order.network,
        address: order.depositAddress,
      });
  }

  revalidatePath("/dashboard", "layout");
  revalidatePath("/admin", "layout");
  return { order: toView(order) };
}

function toView(o: typeof paymentOrders.$inferSelect): OrderView {
  return {
    id: o.id,
    reference: o.reference,
    status: o.status,
    amountUsd: Number(o.amountUsd),
    currency: o.currency,
    network: o.network,
    payAmount: o.payAmount,
    address: o.depositAddress,
    demo: isDemoPayments(),
  };
}

/** Polled by the payment step so the status updates on its own. */
export async function getPaymentOrderAction(orderId: string): Promise<OrderView | null> {
  const user = await currentActiveUser();
  if (!user) return null;
  const [o] = await db.select().from(paymentOrders).where(and(eq(paymentOrders.id, orderId), eq(paymentOrders.userId, user.id))).limit(1);
  return o ? toView(o) : null;
}

/** Buyer cancels their own pending order. */
export async function cancelMyOrderAction(orderId: string): Promise<PurchaseState> {
  const user = await currentActiveUser();
  if (!user) return { error: "Please sign in again." };
  const done = await db
    .update(paymentOrders)
    .set({ status: "cancelled", resolvedAt: new Date(), note: "Cancelled by buyer" })
    .where(and(eq(paymentOrders.id, orderId), eq(paymentOrders.userId, user.id), eq(paymentOrders.status, "pending")))
    .returning({ id: paymentOrders.id });
  revalidatePath("/dashboard", "layout");
  return done.length ? { ok: true } : { error: "This order can no longer be cancelled." };
}

/** Demo mode only: stand in for the payment provider and confirm one's own order. */
export async function simulatePaymentAction(orderId: string): Promise<PurchaseState & { roundSlug?: string; amountUsd?: number }> {
  if (!isDemoPayments()) return { error: "Not available." };
  const user = await currentActiveUser();
  if (!user) return { error: "Please sign in again." };
  const [o] = await db.select().from(paymentOrders).where(and(eq(paymentOrders.id, orderId), eq(paymentOrders.userId, user.id))).limit(1);
  if (!o) return { error: "Order not found." };
  const res = await confirmOrder(orderId, { note: "Simulated payment (demo mode)", allowClosedRound: false });
  if (!res.ok) return { error: res.error };
  revalidateMoney(res.roundSlug);
  return { ok: true, roundSlug: res.roundSlug, amountUsd: Number(o.amountUsd) };
}

/* ------------------------------------------------------------------ */
/* Referral rewards                                                    */
/* ------------------------------------------------------------------ */

/** Moves all unclaimed referral rewards into the spendable referral balance. */
export async function claimReferralRewardsAction(): Promise<PurchaseState & { claimed?: number }> {
  const user = await currentActiveUser();
  if (!user) return { error: "Please sign in again." };

  const claimed = await db.transaction(async (tx) => {
    const rows = await tx
      .update(referralRewards)
      .set({ claimedAt: new Date() })
      .where(and(eq(referralRewards.referrerUserId, user.id), isNull(referralRewards.claimedAt)))
      .returning({ reward: referralRewards.rewardUsd });
    const total = rows.reduce((s, r) => s + Number(r.reward), 0);
    if (total <= 0) return 0;
    await tx
      .update(wallets)
      .set({ rewardsUsd: sql`${wallets.rewardsUsd} + ${total.toFixed(2)}`, updatedAt: new Date() })
      .where(eq(wallets.userId, user.id));
    await tx.insert(ledgerEntries).values({
      userId: user.id,
      kind: "adjustment",
      amountUsd: total.toFixed(2),
      description: "Referral rewards claimed to referral balance",
      metadata: { rewards: rows.length },
    });
    return total;
  });

  revalidatePath("/dashboard", "layout");
  return claimed > 0 ? { ok: true, claimed } : { error: "There are no rewards to claim." };
}

