import { cache } from "react";

import { sharedCache } from "@/lib/shared-cache";
import { desc, eq, and, asc, sql } from "drizzle-orm";

import { db } from "@/db";
import {
  projects,
  rounds,
  roundTiers,
  contributions,
  users,
  packs,
  events,
  legions,
  eventPurchases,
  mediaItems,
  faqItems,
  holdings,
  stakes,
  stakingPlans,
  referralRewards,
  ledgerEntries,
  wallets,
} from "@/db/schema";

/* ------------------------------------------------------------------ */
/* Catalog                                                            */
/* ------------------------------------------------------------------ */

export const getNavProjects = cache(
  sharedCache("getNavProjects", async () => {
  return db
    .select({
      slug: projects.slug,
      name: projects.name,
      symbol: projects.symbol,
      themeKey: projects.themeKey,
    })
    .from(projects)
    .orderBy(asc(projects.navOrder));
  }),
);

export const getAllProjects = cache(
  sharedCache("getAllProjects", async () => {
  return db.select().from(projects).orderBy(asc(projects.navOrder));
  }),
);

export const getProjectBySlug = cache(
  sharedCache("getProjectBySlug", async (slug: string) => {
  const [row] = await db
    .select()
    .from(projects)
    .where(eq(projects.slug, slug))
    .limit(1);
  return row ?? null;
  }),
);

export const getFlagshipProject = cache(
  sharedCache("getFlagshipProject", async () => {
  const [row] = await db
    .select()
    .from(projects)
    .where(eq(projects.isFlagship, true))
    .limit(1);
  return row ?? null;
  }),
);

/* ------------------------------------------------------------------ */
/* Rounds                                                             */
/* ------------------------------------------------------------------ */

export type FeaturedRound = Awaited<ReturnType<typeof getFeaturedRound>>;

export const getFeaturedRound = cache(
  sharedCache("getFeaturedRound", async () => {
  const [round] = await db
    .select()
    .from(rounds)
    .where(eq(rounds.status, "extended"))
    .limit(1);

  if (!round) {
    const [fallback] = await db
      .select()
      .from(rounds)
      .where(eq(rounds.status, "open"))
      .limit(1);
    if (!fallback) return null;
    return hydrateRound(fallback);
  }

  return hydrateRound(round);
  }),
);

export const getRoundBySlug = cache(
  sharedCache("getRoundBySlug", async (slug: string) => {
  const [round] = await db
    .select()
    .from(rounds)
    .where(eq(rounds.slug, slug))
    .limit(1);
  return round ? hydrateRound(round) : null;
  }),
);

async function hydrateRound(round: typeof rounds.$inferSelect) {
  const [tiers, project] = await Promise.all([
    db
      .select()
      .from(roundTiers)
      .where(eq(roundTiers.roundId, round.id))
      .orderBy(asc(roundTiers.sortOrder)),
    db.select().from(projects).where(eq(projects.id, round.projectId)).limit(1),
  ]);

  return { ...round, tiers, project: project[0] ?? null };
}

/** Recent confirmed buyers, masked for public display. */
export const getRecentBuyers = cache(
  sharedCache("getRecentBuyers", async (roundId: string, limit = 5) => {
  return db
    .select({
      handle: users.handle,
      amountUsd: contributions.amountUsd,
      tokenAmount: contributions.tokenAmount,
      createdAt: contributions.createdAt,
    })
    .from(contributions)
    .innerJoin(users, eq(contributions.userId, users.id))
    .where(
      and(
        eq(contributions.roundId, roundId),
        eq(contributions.status, "confirmed"),
      ),
    )
    .orderBy(desc(contributions.createdAt))
    .limit(limit);
  }),
);

/** Largest positions in a round, as a share of everything raised. */
export const getRoundLeaderboard = cache(
  sharedCache("getRoundLeaderboard", async (roundId: string, limit = 5) => {
  const total = sql<string>`sum(${contributions.amountUsd})`;
  const rows = await db
    .select({ handle: users.handle, amountUsd: total })
    .from(contributions)
    .innerJoin(users, eq(contributions.userId, users.id))
    .where(and(eq(contributions.roundId, roundId), eq(contributions.status, "confirmed")))
    .groupBy(users.handle)
    .orderBy(desc(total))
    .limit(limit);

  const [round] = await db
    .select({ totalRaisedUsd: rounds.totalRaisedUsd })
    .from(rounds)
    .where(eq(rounds.id, roundId));
  const raised = Number(round?.totalRaisedUsd ?? 0) || 1;

  return rows.map((r) => ({
    handle: r.handle ?? "",
    amountUsd: Number(r.amountUsd),
    sharePercent: (Number(r.amountUsd) / raised) * 100,
  }));
  }),
);

/* ------------------------------------------------------------------ */
/* Packs                                                              */
/* ------------------------------------------------------------------ */

export const getPacksForProject = cache(
  sharedCache("getPacksForProject", async (projectId: string) => {
  return db
    .select()
    .from(packs)
    .where(and(eq(packs.projectId, projectId), eq(packs.isActive, true)))
    .orderBy(asc(packs.sortOrder));
  }),
);

/* ------------------------------------------------------------------ */
/* Legion Race                                                        */
/* ------------------------------------------------------------------ */

export const getActiveEvent = cache(
  sharedCache("getActiveEvent", async () => {
  const [event] = await db
    .select()
    .from(events)
    .where(eq(events.isActive, true))
    .limit(1);

  if (!event) return null;

  const legionRows = await db
    .select()
    .from(legions)
    .where(eq(legions.eventId, event.id))
    .orderBy(asc(legions.sortOrder));

  return { ...event, legions: legionRows };
  }),
);

export const getEventFeed = cache(
  sharedCache("getEventFeed", async (eventId: string, limit = 25) => {
  return db
    .select({
      id: eventPurchases.id,
      userId: eventPurchases.userId,
      paidUsd: eventPurchases.paidUsd,
      eventScore: eventPurchases.eventScore,
      phaseLabel: eventPurchases.phaseLabel,
      multiplierApplied: eventPurchases.multiplierApplied,
      createdAt: eventPurchases.createdAt,
      handle: users.handle,
      legionName: legions.name,
      legionColor: legions.colorHex,
      legionSlug: legions.slug,
      packName: packs.name,
    })
    .from(eventPurchases)
    .innerJoin(users, eq(eventPurchases.userId, users.id))
    .innerJoin(legions, eq(eventPurchases.legionId, legions.id))
    .leftJoin(packs, eq(eventPurchases.packId, packs.id))
    .where(eq(eventPurchases.eventId, eventId))
    .orderBy(desc(eventPurchases.createdAt))
    .limit(limit);
  }),
);

/* ------------------------------------------------------------------ */
/* Content                                                            */
/* ------------------------------------------------------------------ */

export const getMediaCount = cache(
  sharedCache("getMediaCount", async () => {
  const rows = await db.select({ id: mediaItems.id }).from(mediaItems);
  return rows.length;
  }),
);

/** Everything the /media page lists, newest first. */
export const getMediaFeed = cache(
  sharedCache("getMediaFeed", async () => {
    return db
      .select({
        id: mediaItems.id,
        title: mediaItems.title,
        summary: mediaItems.summary,
        kind: mediaItems.kind,
        publishedAt: mediaItems.publishedAt,
        projectSlug: projects.slug,
        projectSymbol: projects.symbol,
        projectName: projects.name,
        themeKey: projects.themeKey,
      })
      .from(mediaItems)
      .leftJoin(projects, eq(mediaItems.projectId, projects.id))
      .orderBy(desc(mediaItems.publishedAt));
  }),
);

export const getMedia = cache(
  sharedCache("getMedia", async (limit = 6) => {
  return db
    .select()
    .from(mediaItems)
    .orderBy(asc(mediaItems.sortOrder))
    .limit(limit);
  }),
);

export const getGlobalFaq = cache(
  sharedCache("getGlobalFaq", async () => {
  return db
    .select()
    .from(faqItems)
    .where(eq(faqItems.scope, "global"))
    .orderBy(asc(faqItems.sortOrder));
  }),
);

/* ------------------------------------------------------------------ */
/* Per-user                                                           */
/* ------------------------------------------------------------------ */

export async function getPortfolio(userId: string) {
  const rows = await db
    .select({
      balance: holdings.balance,
      lockedBalance: holdings.lockedBalance,
      averageCostUsd: holdings.averageCostUsd,
      projectId: projects.id,
      name: projects.name,
      symbol: projects.symbol,
      slug: projects.slug,
      themeKey: projects.themeKey,
      marketPriceUsd: projects.marketPriceUsd,
      priceChange24h: projects.priceChange24h,
    })
    .from(holdings)
    .innerJoin(projects, eq(holdings.projectId, projects.id))
    .where(eq(holdings.userId, userId));

  return rows;
}

export async function getWallet(userId: string) {
  const [row] = await db
    .select()
    .from(wallets)
    .where(eq(wallets.userId, userId))
    .limit(1);
  return row ?? null;
}

export async function getUserStakes(userId: string) {
  return db
    .select({
      id: stakes.id,
      principal: stakes.principal,
      aprPercent: stakes.aprPercent,
      accruedReward: stakes.accruedReward,
      status: stakes.status,
      startedAt: stakes.startedAt,
      unlocksAt: stakes.unlocksAt,
      lastAccruedAt: stakes.lastAccruedAt,
      planName: stakingPlans.name,
      lockDays: stakingPlans.lockDays,
      symbol: projects.symbol,
      projectSlug: projects.slug,
    })
    .from(stakes)
    .innerJoin(stakingPlans, eq(stakes.planId, stakingPlans.id))
    .innerJoin(projects, eq(stakes.projectId, projects.id))
    .where(eq(stakes.userId, userId))
    .orderBy(desc(stakes.startedAt));
}

export const getStakingPlans = cache(async () => {
  return db
    .select({
      id: stakingPlans.id,
      name: stakingPlans.name,
      lockDays: stakingPlans.lockDays,
      aprPercent: stakingPlans.aprPercent,
      minimumTokens: stakingPlans.minimumTokens,
      earlyExitPenaltyPercent: stakingPlans.earlyExitPenaltyPercent,
      projectId: stakingPlans.projectId,
      symbol: projects.symbol,
    })
    .from(stakingPlans)
    .innerJoin(projects, eq(stakingPlans.projectId, projects.id))
    .where(eq(stakingPlans.isActive, true))
    .orderBy(asc(stakingPlans.sortOrder));
});

export async function getReferralSummary(userId: string) {
  const [me] = await db
    .select({ referralCode: users.referralCode })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  const invited = await db
    .select({
      id: users.id,
      handle: users.handle,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.referredByUserId, userId));

  const rewards = await db
    .select()
    .from(referralRewards)
    .where(eq(referralRewards.referrerUserId, userId))
    .orderBy(desc(referralRewards.createdAt));

  return { referralCode: me?.referralCode ?? null, invited, rewards };
}

export async function getActivity(userId: string, limit = 50) {
  return db
    .select()
    .from(ledgerEntries)
    .where(eq(ledgerEntries.userId, userId))
    .orderBy(desc(ledgerEntries.createdAt))
    .limit(limit);
}

export async function getUserContributions(userId: string) {
  return db
    .select({
      id: contributions.id,
      amountUsd: contributions.amountUsd,
      tokenAmount: contributions.tokenAmount,
      pricePerTokenUsd: contributions.pricePerTokenUsd,
      status: contributions.status,
      createdAt: contributions.createdAt,
      symbol: projects.symbol,
      projectSlug: projects.slug,
    })
    .from(contributions)
    .innerJoin(projects, eq(contributions.projectId, projects.id))
    .where(eq(contributions.userId, userId))
    .orderBy(desc(contributions.createdAt));
}

export async function getUserRoundPosition(userId: string, roundId: string) {
  const rows = await db
    .select({
      amountUsd: contributions.amountUsd,
      tokenAmount: contributions.tokenAmount,
    })
    .from(contributions)
    .where(
      and(
        eq(contributions.userId, userId),
        eq(contributions.roundId, roundId),
        eq(contributions.status, "confirmed"),
      ),
    );

  return rows.reduce(
    (acc, r) => ({
      amountUsd: acc.amountUsd + Number(r.amountUsd),
      tokenAmount: acc.tokenAmount + Number(r.tokenAmount),
    }),
    { amountUsd: 0, tokenAmount: 0 },
  );
}
