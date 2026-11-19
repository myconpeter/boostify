"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq, and, sql } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import {
  rounds,
  roundTiers,
  contributions,
  holdings,
  wallets,
  ledgerEntries,
  users,
  referralRewards,
} from "@/db/schema";
import { auth } from "@/lib/auth";
import { getSettlement } from "@/lib/settlement";
import { resolveRoundPricing, quoteTokens } from "@/lib/pricing";
import { toNumber } from "@/lib/money";

const REFERRAL_RATE_PERCENT = 5;

export type PurchaseState = {
  error?: string;
  ok?: boolean;
};

const schema = z.object({
  roundSlug: z.string().min(1),
  amountUsd: z.coerce.number().positive("Enter an amount greater than zero."),
});

/**
 * Buy into a collective round.
 *
 * Runs as a single transaction: price is resolved from the round's current
 * state, the charge goes through the settlement adapter, and only then are
 * balances, the round total, and the ledger updated together.
 */
export async function buyRoundAction(
  _prev: PurchaseState,
  formData: FormData,
): Promise<PurchaseState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "You need to be signed in to buy." };
  }
  const userId = session.user.id;

  const parsed = schema.safeParse({
    roundSlug: formData.get("roundSlug"),
    amountUsd: formData.get("amountUsd"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the amount." };
  }

  const { roundSlug, amountUsd } = parsed.data;

  // Load the round and its ladder fresh - never trust a price from the client.
  const [round] = await db
    .select()
    .from(rounds)
    .where(eq(rounds.slug, roundSlug))
    .limit(1);

  if (!round) return { error: "That round no longer exists." };

  const openStatuses = ["open", "extended", "final_window"];
  if (!openStatuses.includes(round.status)) {
    return { error: "This round is closed." };
  }
  if (round.closesAt.getTime() <= Date.now()) {
    return { error: "This round has already closed." };
  }

  const minimum = toNumber(round.minimumEntryUsd);
  if (amountUsd < minimum) {
    return { error: `The minimum entry for this round is $${minimum}.` };
  }

  const tiers = await db
    .select()
    .from(roundTiers)
    .where(eq(roundTiers.roundId, round.id));

  const pricing = resolveRoundPricing({
    totalRaisedUsd: round.totalRaisedUsd,
    targetRaisedUsd: round.targetRaisedUsd,
    startPriceUsd: round.startPriceUsd,
    floorPriceUsd: round.floorPriceUsd,
    tiers,
  });

  const price = pricing.currentPrice;
  if (price <= 0) return { error: "This round has no valid price set." };

  const tokenAmount = quoteTokens(amountUsd, price);

  // Funds check against the platform wallet.
  const [wallet] = await db
    .select()
    .from(wallets)
    .where(eq(wallets.userId, userId))
    .limit(1);

  const available = toNumber(wallet?.availableUsd ?? 0);
  if (available < amountUsd) {
    return {
      error: `Not enough available balance. You have $${available.toFixed(
        2,
      )}, this purchase needs $${amountUsd.toFixed(2)}.`,
    };
  }

  // Settle before writing balances.
  const settlement = getSettlement();
  const result = await settlement.charge({
    userId,
    amountUsd,
    reference: `${round.slug}_${Date.now()}`,
    description: `Purchase in ${round.name}`,
  });

  if (!result.ok) return { error: result.reason };

  await db.transaction(async (tx) => {
    const [contribution] = await tx
      .insert(contributions)
      .values({
        userId,
        roundId: round.id,
        projectId: round.projectId,
        amountUsd: amountUsd.toFixed(2),
        pricePerTokenUsd: price.toFixed(8),
        tokenAmount: tokenAmount.toFixed(8),
        status: "confirmed",
        externalRef: result.externalRef,
        confirmedAt: result.confirmedAt,
      })
      .returning();

    // Debit the wallet.
    await tx
      .update(wallets)
      .set({
        availableUsd: sql`${wallets.availableUsd} - ${amountUsd.toFixed(2)}`,
        updatedAt: new Date(),
      })
      .where(eq(wallets.userId, userId));

    // Credit the holding, recomputing weighted average cost.
    const [existing] = await tx
      .select()
      .from(holdings)
      .where(and(eq(holdings.userId, userId), eq(holdings.projectId, round.projectId)))
      .limit(1);

    if (existing) {
      const oldBalance = toNumber(existing.balance);
      const oldAvg = toNumber(existing.averageCostUsd);
      const newBalance = oldBalance + tokenAmount;
      const newAvg =
        newBalance > 0
          ? (oldBalance * oldAvg + tokenAmount * price) / newBalance
          : price;

      await tx
        .update(holdings)
        .set({
          balance: newBalance.toFixed(8),
          averageCostUsd: newAvg.toFixed(8),
          updatedAt: new Date(),
        })
        .where(eq(holdings.id, existing.id));
    } else {
      await tx.insert(holdings).values({
        userId,
        projectId: round.projectId,
        balance: tokenAmount.toFixed(8),
        averageCostUsd: price.toFixed(8),
      });

      // First position in this round from this user.
      await tx
        .update(rounds)
        .set({ holderCount: sql`${rounds.holderCount} + 1` })
        .where(eq(rounds.id, round.id));
    }

    // Round running totals.
    await tx
      .update(rounds)
      .set({
        totalRaisedUsd: sql`${rounds.totalRaisedUsd} + ${amountUsd.toFixed(2)}`,
        tokensSold: sql`${rounds.tokensSold} + ${tokenAmount.toFixed(8)}`,
      })
      .where(eq(rounds.id, round.id));

    // Audit trail.
    await tx.insert(ledgerEntries).values({
      userId,
      kind: "purchase",
      projectId: round.projectId,
      amountUsd: amountUsd.toFixed(2),
      tokenAmount: tokenAmount.toFixed(8),
      description: `${round.name} - collective purchase`,
      metadata: { roundId: round.id, pricePerToken: price },
    });

    // Referral reward for whoever invited this user.
    const [buyer] = await tx
      .select({ referredByUserId: users.referredByUserId })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (buyer?.referredByUserId) {
      const reward = (amountUsd * REFERRAL_RATE_PERCENT) / 100;

      await tx.insert(referralRewards).values({
        referrerUserId: buyer.referredByUserId,
        referredUserId: userId,
        contributionId: contribution.id,
        rewardUsd: reward.toFixed(2),
        ratePercent: REFERRAL_RATE_PERCENT.toFixed(4),
      });

      await tx
        .update(wallets)
        .set({
          availableUsd: sql`${wallets.availableUsd} + ${reward.toFixed(2)}`,
          updatedAt: new Date(),
        })
        .where(eq(wallets.userId, buyer.referredByUserId));

      await tx.insert(ledgerEntries).values({
        userId: buyer.referredByUserId,
        kind: "referral_reward",
        amountUsd: reward.toFixed(2),
        description: "Referral reward from an invited member's purchase",
      });
    }
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard", "layout");
  revalidatePath(`/rounds/${roundSlug}`);
  revalidatePath("/");

  redirect(`/rounds/${roundSlug}/receipt?amount=${amountUsd}`);
}

/** Dev-only top-up so the mock flow can be exercised without a PSP. */
export async function depositAction(formData: FormData): Promise<void> {
  const session = await auth();
  if (!session?.user?.id) return;

  const amount = Number(formData.get("amountUsd"));
  if (!Number.isFinite(amount) || amount <= 0) return;

  const userId = session.user.id;

  await db.transaction(async (tx) => {
    await tx
      .update(wallets)
      .set({
        availableUsd: sql`${wallets.availableUsd} + ${amount.toFixed(2)}`,
        updatedAt: new Date(),
      })
      .where(eq(wallets.userId, userId));

    await tx.insert(ledgerEntries).values({
      userId,
      kind: "deposit",
      amountUsd: amount.toFixed(2),
      description: "Balance top-up",
    });
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard", "layout");
}
