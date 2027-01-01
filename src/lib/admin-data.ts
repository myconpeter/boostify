import "server-only";
import { and, count, desc, eq, gte, ilike, or, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";

import { db } from "@/db";
import { adminActions, contributions, events, holdings, ledgerEntries, paymentOrders, projects, referralRewards, rounds, users, wallets } from "@/db/schema";

export const PAGE_SIZE = 25;
const num = (v: unknown) => Number(v ?? 0);

export async function getAdminStats() {
  const since = new Date(Date.now() - 7 * 86_400_000);
  const [[u], [u7], [paid], [pending], [bal], [disabled]] = await Promise.all([
    db.select({ n: count() }).from(users),
    db.select({ n: count() }).from(users).where(gte(users.createdAt, since)),
    db.select({ n: count(), sum: sql<string>`coalesce(sum(${contributions.amountUsd}),0)` }).from(contributions).where(eq(contributions.status, "confirmed")),
    db.select({ n: count(), sum: sql<string>`coalesce(sum(${paymentOrders.amountUsd}),0)` }).from(paymentOrders).where(eq(paymentOrders.status, "pending")),
    db.select({ avail: sql<string>`coalesce(sum(${wallets.availableUsd}),0)`, rewards: sql<string>`coalesce(sum(${wallets.rewardsUsd}),0)` }).from(wallets),
    db.select({ n: count() }).from(users).where(sql`${users.disabledAt} is not null`),
  ]);
  const roundRows = await db.select({ name: rounds.name, slug: rounds.slug, status: rounds.status, raised: rounds.totalRaisedUsd, target: rounds.targetRaisedUsd, holders: rounds.holderCount, closesAt: rounds.closesAt }).from(rounds);
  const eventRows = await db.select({ name: events.name, slug: events.slug, isActive: events.isActive, hardDeadline: events.hardDeadline }).from(events);
  return {
    events: eventRows.map((e) => ({ ...e, ended: e.hardDeadline.getTime() <= Date.now() })),
    users: u.n,
    newUsers7d: u7.n,
    disabled: disabled.n,
    purchases: paid.n,
    purchasedUsd: num(paid.sum),
    pendingOrders: pending.n,
    pendingUsd: num(pending.sum),
    walletUsd: num(bal.avail),
    rewardsUsd: num(bal.rewards),
    rounds: roundRows.map((r) => ({ ...r, raised: num(r.raised), target: num(r.target), closed: r.closesAt.getTime() <= Date.now() })),
  };
}

export async function listUsers({ q, page, filter }: { q?: string; page: number; filter?: string }) {
  const conds: SQL[] = [];
  if (q?.trim()) {
    const like = `%${q.trim()}%`;
    conds.push(or(ilike(users.email, like), ilike(users.handle, like), ilike(users.name, like), ilike(users.referralCode, like))!);
  }
  if (filter === "disabled") conds.push(sql`${users.disabledAt} is not null`);
  const where = conds.length ? and(...conds) : undefined;

  const paidSub = db
    .select({ userId: contributions.userId, paid: sql<string>`sum(${contributions.amountUsd})`.as("paid") })
    .from(contributions)
    .where(eq(contributions.status, "confirmed"))
    .groupBy(contributions.userId)
    .as("paid_sub");

  const [rows, [{ n }]] = await Promise.all([
    db
      .select({
        id: users.id,
        email: users.email,
        handle: users.handle,
        name: users.name,
        disabledAt: users.disabledAt,
        createdAt: users.createdAt,
        available: wallets.availableUsd,
        rewards: wallets.rewardsUsd,
        paid: paidSub.paid,
      })
      .from(users)
      .leftJoin(wallets, eq(wallets.userId, users.id))
      .leftJoin(paidSub, eq(paidSub.userId, users.id))
      .where(where)
      .orderBy(desc(users.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ n: count() }).from(users).where(where),
  ]);
  return { rows: rows.map((r) => ({ ...r, available: num(r.available), rewards: num(r.rewards), paid: num(r.paid) })), total: n };
}

export async function getUserDetail(id: string) {
  const referrer = alias(users, "referrer");
  const [u] = await db
    .select({
      id: users.id,
      email: users.email,
      handle: users.handle,
      name: users.name,
      emailVerified: users.emailVerified,
      disabledAt: users.disabledAt,
      createdAt: users.createdAt,
      referralCode: users.referralCode,
      hasPassword: sql<boolean>`${users.passwordHash} is not null`,
      referrerHandle: referrer.handle,
      referrerId: referrer.id,
      available: wallets.availableUsd,
      rewards: wallets.rewardsUsd,
    })
    .from(users)
    .leftJoin(wallets, eq(wallets.userId, users.id))
    .leftJoin(referrer, eq(referrer.id, users.referredByUserId))
    .where(eq(users.id, id))
    .limit(1);
  if (!u) return null;

  const [ledger, orders, holds, invited, [unclaimed], audit] = await Promise.all([
    db.select().from(ledgerEntries).where(eq(ledgerEntries.userId, id)).orderBy(desc(ledgerEntries.createdAt)).limit(50),
    db.select().from(paymentOrders).where(eq(paymentOrders.userId, id)).orderBy(desc(paymentOrders.createdAt)).limit(20),
    db.select({ symbol: projects.symbol, balance: holdings.balance, avg: holdings.averageCostUsd }).from(holdings).innerJoin(projects, eq(projects.id, holdings.projectId)).where(eq(holdings.userId, id)),
    db.select({ n: count() }).from(users).where(eq(users.referredByUserId, id)),
    db.select({ sum: sql<string>`coalesce(sum(${referralRewards.rewardUsd}),0)` }).from(referralRewards).where(and(eq(referralRewards.referrerUserId, id), sql`${referralRewards.claimedAt} is null`)),
    listAdminActions({ targetUserId: id, limit: 20 }),
  ]);
  const [paid] = await db
    .select({ sum: sql<string>`coalesce(sum(${contributions.amountUsd}),0)`, n: count() })
    .from(contributions)
    .where(and(eq(contributions.userId, id), eq(contributions.status, "confirmed")));

  return {
    ...u,
    available: num(u.available),
    rewards: num(u.rewards),
    paid: num(paid.sum),
    purchases: paid.n,
    invited: invited[0]?.n ?? 0,
    unclaimed: num(unclaimed.sum),
    ledger,
    orders,
    holdings: holds.map((h) => ({ ...h, balance: num(h.balance), avg: num(h.avg) })),
    audit,
  };
}

export async function listOrders({ status, page, q }: { status: string; page: number; q?: string }) {
  const conds: SQL[] = [];
  if (status !== "all") conds.push(eq(paymentOrders.status, status as "pending"));
  if (q?.trim()) {
    const like = `%${q.trim()}%`;
    conds.push(or(ilike(paymentOrders.reference, like), ilike(users.email, like), ilike(users.handle, like))!);
  }
  const where = conds.length ? and(...conds) : undefined;
  const [rows, [{ n }]] = await Promise.all([
    db
      .select({ o: paymentOrders, email: users.email, handle: users.handle, round: rounds.name })
      .from(paymentOrders)
      .innerJoin(users, eq(users.id, paymentOrders.userId))
      .innerJoin(rounds, eq(rounds.id, paymentOrders.roundId))
      .where(where)
      .orderBy(desc(paymentOrders.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ n: count() }).from(paymentOrders).innerJoin(users, eq(users.id, paymentOrders.userId)).where(where),
  ]);
  return { rows, total: n };
}

export const LEDGER_KINDS = ["deposit", "withdrawal", "purchase", "stake_lock", "stake_unlock", "stake_reward", "referral_reward", "adjustment"] as const;

export async function listLedger({ kind, page, q }: { kind: string; page: number; q?: string }) {
  const conds: SQL[] = [];
  if ((LEDGER_KINDS as readonly string[]).includes(kind)) conds.push(eq(ledgerEntries.kind, kind as (typeof LEDGER_KINDS)[number]));
  if (q?.trim()) {
    const like = `%${q.trim()}%`;
    conds.push(or(ilike(users.email, like), ilike(users.handle, like), ilike(ledgerEntries.description, like))!);
  }
  const where = conds.length ? and(...conds) : undefined;
  const [rows, [{ n }]] = await Promise.all([
    db
      .select({ e: ledgerEntries, email: users.email, handle: users.handle, userId: users.id })
      .from(ledgerEntries)
      .innerJoin(users, eq(users.id, ledgerEntries.userId))
      .where(where)
      .orderBy(desc(ledgerEntries.createdAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ n: count() }).from(ledgerEntries).innerJoin(users, eq(users.id, ledgerEntries.userId)).where(where),
  ]);
  return { rows, total: n };
}

export async function listAdminActions({ targetUserId, limit = 50, page = 1 }: { targetUserId?: string; limit?: number; page?: number } = {}) {
  const target = alias(users, "target");
  return db
    .select({ a: adminActions, target: target.email, targetHandle: target.handle })
    .from(adminActions)
    .leftJoin(target, eq(target.id, adminActions.targetUserId))
    .where(targetUserId ? eq(adminActions.targetUserId, targetUserId) : undefined)
    .orderBy(desc(adminActions.createdAt))
    .limit(limit)
    .offset((page - 1) * limit);
}
