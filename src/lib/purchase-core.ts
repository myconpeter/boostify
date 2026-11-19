import "server-only";
import { and, eq, gte, sql } from "drizzle-orm";

import { db } from "@/db";
import { contributions, holdings, ledgerEntries, referralRewards, rounds, roundTiers, users, wallets } from "@/db/schema";
import { quoteTokens, resolveRoundPricing } from "@/lib/pricing";
import { toNumber } from "@/lib/money";

export const REFERRAL_RATE_PERCENT = 5;
const OPEN = ["open", "extended", "final_window"];

/**
 * Where the money for a purchase comes from.
 * - wallet:   the user's platform balance (debited here)
 * - rewards:  claimed referral rewards (debited here)
 * - external: paid outside the platform (crypto payment confirmed by a
 *             provider webhook or an admin); nothing is debited
 */
export type FundingSource = "wallet" | "rewards" | "external";

export type PurchaseInput = {
  userId: string;
  roundId: string;
  amountUsd: number;
  source: FundingSource;
  externalRef: string;
  /** Skip the round-closed check (an admin honouring a payment made in time). */
  allowClosedRound?: boolean;
};

export type PurchaseResult =
  | { ok: true; contributionId: string; tokenAmount: number; price: number; roundSlug: string }
  | { ok: false; error: string };

export class PurchaseError extends Error {}

/** Shared pre-checks so actions can fail fast with a friendly message. */
export async function validatePurchase(roundSlug: string, amountUsd: number) {
  const [round] = await db.select().from(rounds).where(eq(rounds.slug, roundSlug)).limit(1);
  if (!round) return { ok: false as const, error: "That round no longer exists." };
  if (!OPEN.includes(round.status) || round.closesAt.getTime() <= Date.now()) {
    return { ok: false as const, error: "This round is closed." };
  }
  const minimum = toNumber(round.minimumEntryUsd);
  if (!(amountUsd >= minimum)) return { ok: false as const, error: `The minimum entry for this round is $${minimum.toLocaleString("en-US")}.` };
  return { ok: true as const, round };
}

/**
 * Records a purchase in one transaction. The round and wallet rows are
 * locked, the price is resolved from the round's live state, and the
 * contribution, holding, round totals, ledger and referral reward are
 * written together - or not at all.
 */
export async function executePurchase(input: PurchaseInput): Promise<PurchaseResult> {
  const { userId, roundId, amountUsd, source, externalRef } = input;
  if (!Number.isFinite(amountUsd) || amountUsd <= 0) return { ok: false, error: "Enter an amount greater than zero." };

  try {
    return await db.transaction(async (tx) => {
      const [round] = await tx.select().from(rounds).where(eq(rounds.id, roundId)).for("update");
      if (!round) throw new PurchaseError("That round no longer exists.");
      if (!input.allowClosedRound && (!OPEN.includes(round.status) || round.closesAt.getTime() <= Date.now())) {
        throw new PurchaseError("This round is closed.");
      }
      const minimum = toNumber(round.minimumEntryUsd);
      if (amountUsd < minimum) throw new PurchaseError(`The minimum entry for this round is $${minimum.toLocaleString("en-US")}.`);

      const tiers = await tx.select().from(roundTiers).where(eq(roundTiers.roundId, round.id));
      const price = resolveRoundPricing({
        totalRaisedUsd: round.totalRaisedUsd,
        targetRaisedUsd: round.targetRaisedUsd,
        startPriceUsd: round.startPriceUsd,
        floorPriceUsd: round.floorPriceUsd,
        tiers,
      }).currentPrice;
      if (price <= 0) throw new PurchaseError("This round has no valid price set.");
      const tokenAmount = quoteTokens(amountUsd, price);
      const amt = amountUsd.toFixed(2);

      // Debit the funding source atomically; the WHERE clause is the funds check.
      if (source === "wallet" || source === "rewards") {
        const col = source === "wallet" ? wallets.availableUsd : wallets.rewardsUsd;
        const debited = await tx
          .update(wallets)
          .set(source === "wallet" ? { availableUsd: sql`${wallets.availableUsd} - ${amt}`, updatedAt: new Date() } : { rewardsUsd: sql`${wallets.rewardsUsd} - ${amt}`, updatedAt: new Date() })
          .where(and(eq(wallets.userId, userId), gte(col, amt)))
          .returning({ userId: wallets.userId });
        if (!debited.length) {
          throw new PurchaseError(source === "wallet" ? "Not enough available balance for this purchase." : "Not enough referral balance for this purchase.");
        }
      }

      const [contribution] = await tx
        .insert(contributions)
        .values({
          userId,
          roundId: round.id,
          projectId: round.projectId,
          amountUsd: amt,
          pricePerTokenUsd: price.toFixed(8),
          tokenAmount: tokenAmount.toFixed(8),
          status: "confirmed",
          externalRef,
          confirmedAt: new Date(),
        })
        .returning();

      const [existing] = await tx
        .select()
        .from(holdings)
        .where(and(eq(holdings.userId, userId), eq(holdings.projectId, round.projectId)))
        .for("update");
      if (existing) {
        const oldBal = toNumber(existing.balance);
        const newBal = oldBal + tokenAmount;
        const newAvg = newBal > 0 ? (oldBal * toNumber(existing.averageCostUsd) + tokenAmount * price) / newBal : price;
        await tx
          .update(holdings)
          .set({ balance: newBal.toFixed(8), averageCostUsd: newAvg.toFixed(8), updatedAt: new Date() })
          .where(eq(holdings.id, existing.id));
      } else {
        await tx.insert(holdings).values({ userId, projectId: round.projectId, balance: tokenAmount.toFixed(8), averageCostUsd: price.toFixed(8) });
        await tx.update(rounds).set({ holderCount: sql`${rounds.holderCount} + 1` }).where(eq(rounds.id, round.id));
      }

      await tx
        .update(rounds)
        .set({ totalRaisedUsd: sql`${rounds.totalRaisedUsd} + ${amt}`, tokensSold: sql`${rounds.tokensSold} + ${tokenAmount.toFixed(8)}` })
        .where(eq(rounds.id, round.id));

      await tx.insert(ledgerEntries).values({
        userId,
        kind: "purchase",
        projectId: round.projectId,
        amountUsd: amt,
        tokenAmount: tokenAmount.toFixed(8),
        description: `${round.name} - collective purchase`,
        metadata: { roundId: round.id, pricePerToken: price, source, externalRef },
      });

      // Referral reward: recorded as unclaimed; the referrer claims it later.
      const [buyer] = await tx.select({ referredByUserId: users.referredByUserId }).from(users).where(eq(users.id, userId)).limit(1);
      if (buyer?.referredByUserId) {
        const reward = (amountUsd * REFERRAL_RATE_PERCENT) / 100;
        await tx.insert(referralRewards).values({
          referrerUserId: buyer.referredByUserId,
          referredUserId: userId,
          contributionId: contribution.id,
          rewardUsd: reward.toFixed(2),
          ratePercent: REFERRAL_RATE_PERCENT.toFixed(4),
        });
        await tx.insert(ledgerEntries).values({
          userId: buyer.referredByUserId,
          kind: "referral_reward",
          amountUsd: reward.toFixed(2),
          description: "Referral reward earned (unclaimed)",
          metadata: { contributionId: contribution.id },
        });
      }

      return { ok: true as const, contributionId: contribution.id, tokenAmount, price, roundSlug: round.slug };
    });
  } catch (e) {
    if (e instanceof PurchaseError) return { ok: false, error: e.message };
    throw e;
  }
}
