import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { contributions, holdings, ledgerEntries, paymentOrders, projects, referralRewards, rounds, users, wallets } from "@/db/schema";
import { getFeaturedRound } from "@/lib/queries";
import { resolveRoundPricing } from "@/lib/pricing";

export type Pool = {
  key: string;
  name: string;
  slug: string;
  active: boolean;
  raisedUsd: number;
  targetUsd: number;
  price: number;
  nextPrice: number;
  contributedUsd: number;
};

/** Pools shown on Overview and Collective purchases. */
export async function getPools(userId: string): Promise<Pool[]> {
  const round = await getFeaturedRound();
  const pools: Pool[] = [];
  if (round) {
    const p = resolveRoundPricing({
      totalRaisedUsd: round.totalRaisedUsd,
      targetRaisedUsd: round.targetRaisedUsd,
      startPriceUsd: round.startPriceUsd,
      floorPriceUsd: round.floorPriceUsd,
      tiers: round.tiers,
    });
    const [mine] = await db
      .select({ total: sql<string>`coalesce(sum(${contributions.amountUsd}),0)` })
      .from(contributions)
      .where(and(eq(contributions.userId, userId), eq(contributions.roundId, round.id), eq(contributions.status, "confirmed")));
    pools.push({
      key: round.id,
      name: round.name,
      slug: round.slug,
      active: round.status === "open" || round.status === "extended",
      raisedUsd: Number(round.totalRaisedUsd),
      targetUsd: Number(round.targetRaisedUsd),
      price: p.currentPrice,
      nextPrice: Number(round.nextPriceUsd ?? round.floorPriceUsd ?? p.currentPrice),
      contributedUsd: Number(mine?.total ?? 0),
    });
  }
  // The standing ATQM pack is not modelled as a round yet; figures from the reference.
  pools.push({ key: "atqm-pack", name: "ATQM pack", slug: "atqm", active: true, raisedUsd: 6500, targetUsd: 20_000_000, price: 0.19, nextPrice: 0.18, contributedUsd: 0 });
  return pools;
}

export async function getActualPaid(userId: string) {
  const [r] = await db
    .select({ total: sql<string>`coalesce(sum(${contributions.amountUsd}),0)` })
    .from(contributions)
    .where(and(eq(contributions.userId, userId), eq(contributions.status, "confirmed")));
  return Number(r?.total ?? 0);
}

export async function getReferralStats(userId: string) {
  const [me] = await db.select({ code: users.referralCode }).from(users).where(eq(users.id, userId)).limit(1);
  const invited = await db
    .select({ id: users.id, handle: users.handle, createdAt: users.createdAt })
    .from(users)
    .where(eq(users.referredByUserId, userId))
    .orderBy(desc(users.createdAt));
  const rewards = await db
    .select({ referred: referralRewards.referredUserId, reward: referralRewards.rewardUsd, at: referralRewards.createdAt, claimedAt: referralRewards.claimedAt })
    .from(referralRewards)
    .where(eq(referralRewards.referrerUserId, userId));
  const earnedBy = new Map<string, number>();
  for (const r of rewards) earnedBy.set(r.referred, (earnedBy.get(r.referred) ?? 0) + Number(r.reward));
  const unclaimed = rewards.filter((r) => !r.claimedAt).reduce((s, r) => s + Number(r.reward), 0);
  const [w] = await db.select({ rewardsUsd: wallets.rewardsUsd }).from(wallets).where(eq(wallets.userId, userId)).limit(1);
  return {
    code: me?.code ?? null,
    count: invited.length,
    unclaimed,
    rewardsBalance: Number(w?.rewardsUsd ?? 0),
    history: invited.map((u) => ({ handle: u.handle ?? "—", date: u.createdAt, earned: earnedBy.get(u.id) ?? 0 })),
  };
}

export async function getTokenBalances(userId: string) {
  const rows = await db
    .select({ symbol: projects.symbol, balance: holdings.balance, price: projects.marketPriceUsd })
    .from(holdings)
    .innerJoin(projects, eq(holdings.projectId, projects.id))
    .where(eq(holdings.userId, userId));
  return new Map(rows.map((r) => [r.symbol, { balance: Number(r.balance), price: Number(r.price ?? 0) }]));
}

export type HistoryRow = {
  id: string;
  project: string;
  date: Date;
  operation: string;
  kind: string;
  amountUsd: number | null;
  tokens: number | null;
  status: "Completed" | "Pending" | "Cancelled";
  hash: string;
};

const OP: Record<string, string> = {
  deposit: "Deposit",
  withdrawal: "Withdrawal",
  purchase: "Purchase",
  stake_lock: "Stake",
  stake_unlock: "Unstake",
  stake_reward: "Staking reward",
  referral_reward: "Referral reward",
  adjustment: "Adjustment",
};

export async function getHistory(userId: string, limit = 100): Promise<HistoryRow[]> {
  const orders = await db
    .select({ id: paymentOrders.id, reference: paymentOrders.reference, amountUsd: paymentOrders.amountUsd, currency: paymentOrders.currency, status: paymentOrders.status, createdAt: paymentOrders.createdAt })
    .from(paymentOrders)
    .where(and(eq(paymentOrders.userId, userId), sql`${paymentOrders.status} <> 'paid'`))
    .orderBy(desc(paymentOrders.createdAt))
    .limit(limit);
  const ledger = await getLedgerHistory(userId, limit);
  const fromOrders: HistoryRow[] = orders.map((o) => ({
    id: o.id,
    project: "ATQM",
    date: o.createdAt,
    operation: "Payment in " + o.currency,
    kind: "order",
    amountUsd: Number(o.amountUsd),
    tokens: null,
    status: o.status === "pending" ? "Pending" : "Cancelled",
    hash: o.reference,
  }));
  return [...fromOrders, ...ledger].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, limit);
}

async function getLedgerHistory(userId: string, limit: number): Promise<HistoryRow[]> {
  const rows = await db
    .select({
      id: ledgerEntries.id,
      kind: ledgerEntries.kind,
      amountUsd: ledgerEntries.amountUsd,
      tokenAmount: ledgerEntries.tokenAmount,
      createdAt: ledgerEntries.createdAt,
      description: ledgerEntries.description,
      symbol: projects.symbol,
    })
    .from(ledgerEntries)
    .leftJoin(projects, eq(ledgerEntries.projectId, projects.id))
    .where(eq(ledgerEntries.userId, userId))
    .orderBy(desc(ledgerEntries.createdAt))
    .limit(limit);
  return rows.map((r) => ({
    id: r.id,
    project: r.symbol ?? "Atom Quantum Vault",
    date: r.createdAt,
    operation: OP[r.kind] ?? r.kind,
    kind: r.kind,
    amountUsd: r.amountUsd ? Number(r.amountUsd) : null,
    tokens: r.tokenAmount ? Number(r.tokenAmount) : null,
    status: "Completed",
    hash: `0x${r.id.replace(/-/g, "").slice(0, 10)}…${r.id.replace(/-/g, "").slice(-4)}`,
  }));
}

export async function getProfile(userId: string) {
  const [u] = await db
    .select({ handle: users.handle, email: users.email, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return { handle: u?.handle ?? null, email: u?.email ?? null, hasPassword: Boolean(u?.passwordHash) };
}

export { rounds };
