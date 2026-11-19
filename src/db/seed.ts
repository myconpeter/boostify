/**
 * Seed script.  Run with:  npm run db:seed
 *
 * All projects, copy and figures below are invented for this platform.
 * Safe to re-run: it truncates the tables it owns first.
 */
import "dotenv/config";
import { config } from "dotenv";
config({ path: ".env.local" });

import bcrypt from "bcryptjs";
import { db } from "./index";
import {
  users,
  wallets,
  projects,
  projectSections,
  packs,
  rounds,
  roundTiers,
  contributions,
  holdings,
  ledgerEntries,
  stakingPlans,
  stakes,
  referralRewards,
  events,
  legions,
  legionMemberships,
  eventPurchases,
  mediaItems,
  faqItems,
  chatThreads,
  chatMessages,
} from "./schema";
import { sql } from "drizzle-orm";

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

function daysFromNow(d: number) {
  return new Date(now + d * DAY);
}
function daysAgo(d: number) {
  return new Date(now - d * DAY);
}

/** Deterministic pseudo-random so reseeding gives a stable-looking feed. */
let seedState = 1337;
function rand() {
  seedState = (seedState * 1664525 + 1013904223) % 4294967296;
  return seedState / 4294967296;
}
function pick<T>(arr: T[]): T {
  return arr[Math.floor(rand() * arr.length)];
}

const HANDLES = [
  "atlasreed", "northwind", "silkroute", "emberline", "quartzbay",
  "halcyon77", "vireo", "solenne", "kestrelx", "mirabel",
  "orenvale", "pacific9", "lumenco", "basalt", "cindermoor",
  "driftwood", "verity22", "northgate", "aurelio", "sablewood",
  "tideglass", "fernhollow", "copperfin", "junipera", "wrenhaven",
];

async function main() {
  console.log("Clearing existing data...");
  await db.execute(sql`
    TRUNCATE TABLE
      chat_message, chat_thread, faq_item, media_item,
      event_purchase, legion_membership, legion, "event",
      referral_reward, stake, staking_plan,
      ledger_entry, holding, contribution,
      round_tier, round, pack, project_section, project,
      wallet, "user"
    RESTART IDENTITY CASCADE
  `);

  /* ---------------------------------------------------------- PROJECTS */
  console.log("Seeding projects...");

  const projectRows = await db
    .insert(projects)
    .values([
      {
        slug: "vertex",
        name: "Vertex",
        symbol: "VRTX",
        tagline: "The settlement layer for the ecosystem",
        summary:
          "Vertex is the utility token used across every project on BoostyFi. It settles network fees, secures staking, and carries governance weight as the ecosystem grows.",
        sector: "Infrastructure",
        status: "live",
        themeKey: "flagship",
        isFlagship: true,
        isTradable: false,
        navOrder: 0,
        totalSupply: "2000000000",
      },
      {
        slug: "helix",
        name: "Helix Health",
        symbol: "HLX",
        tagline: "Clinical technology, prepared for market",
        summary:
          "Helix supports medical technology teams through validation, regulatory groundwork, and the long path to a market-ready product.",
        sector: "Medical technology",
        status: "in_development",
        themeKey: "med",
        navOrder: 1,
        saleCompleted: true,
        totalSupply: "800000000",
      },
      {
        slug: "terrafold",
        name: "Terrafold",
        symbol: "TERRA",
        tagline: "Infrastructure for the next generation of farming",
        summary:
          "Terrafold combines field hardware, carbon measurement, and processing capacity into one operating model for working farmland.",
        sector: "Agricultural technology",
        status: "mvp",
        themeKey: "agtech",
        navOrder: 2,
        saleCompleted: true,
        totalSupply: "1200000000",
      },
      {
        slug: "palmline",
        name: "Palmline",
        symbol: "PALM",
        tagline: "Everyday apps, shipped on a schedule",
        summary:
          "Palmline builds and tests consumer mobile apps on a fixed cadence, with a hard spend cap on every title and a clear rule for when to stop.",
        sector: "Consumer mobile",
        status: "live",
        themeKey: "mobile",
        navOrder: 3,
        saleCompleted: true,
        totalSupply: "500000000",
      },
      {
        slug: "arenaco",
        name: "ArenaCo",
        symbol: "ARNA",
        tagline: "Digital squads, real competition",
        summary:
          "ArenaCo runs a digital football league where squads are owned outright by the people who assemble them.",
        sector: "Sports",
        status: "live",
        themeKey: "sports",
        navOrder: 4,
        isTradable: true,
        saleCompleted: true,
        totalSupply: "3000000000",
        marketPriceUsd: "61.4200",
        priceChange24h: "-8.3000",
      },
      {
        slug: "cadence",
        name: "Cadence",
        symbol: "CDNC",
        tagline: "Where machine-made music finds an audience",
        summary:
          "Cadence is a marketplace and social layer for AI-assisted music, built so that creators keep ownership of what they make.",
        sector: "Creative tools",
        status: "live",
        themeKey: "studio",
        navOrder: 5,
        isTradable: true,
        saleCompleted: true,
        totalSupply: "1000000000",
        marketPriceUsd: "1.2840",
        priceChange24h: "4.6000",
      },
    ])
    .returning();

  const bySlug = Object.fromEntries(projectRows.map((p) => [p.slug, p]));
  const vertex = bySlug["vertex"];

  /* ------------------------------------------------------ PROJECT PAGES */
  console.log("Seeding project sections...");

  await db.insert(projectSections).values([
    {
      projectId: vertex.id,
      kind: "roadmap",
      heading: "Roadmap",
      sortOrder: 0,
      data: {
        phases: [
          {
            period: "Q1 2026",
            status: "done",
            items: ["Core network live", "Validator set opened", "Fee model finalised"],
          },
          {
            period: "Q2 2026",
            status: "done",
            items: ["Staking programme launch", "Portfolio tooling", "Second audit complete"],
          },
          {
            period: "Q3 2026",
            status: "in_progress",
            items: ["Cross-project settlement", "Mainnet alpha", "Exchange listings"],
          },
          {
            period: "Q4 2026",
            status: "planned",
            items: ["Governance handover", "Production scale-up", "Third-party integrations"],
          },
        ],
      },
    },
    {
      projectId: vertex.id,
      kind: "allocation",
      heading: "Token allocation",
      sortOrder: 1,
      data: {
        total: "2,000,000,000",
        slices: [
          { label: "Contributors and foundation", percent: 34.0 },
          { label: "Purchasers and advisors", percent: 26.5 },
          { label: "Community growth fund", percent: 18.2 },
          { label: "Exchange liquidity", percent: 12.1 },
          { label: "Ecosystem incentives", percent: 9.2 },
        ],
      },
    },
    {
      projectId: bySlug["terrafold"].id,
      kind: "pillars",
      heading: "One ecosystem, four pillars",
      sortOrder: 0,
      data: {
        pillars: [
          { title: "Equipment", body: "Field hardware built for measurement, not just operation." },
          { title: "Carbon platform", body: "Verification and registry workflows that stand up to audit." },
          { title: "Industrial crops", body: "Cultivation and processing across the supply chain." },
          { title: "Laboratory R&D", body: "Research capacity that feeds back into the hardware." },
        ],
      },
    },
  ]);

  /* ------------------------------------------------------------- ROUNDS */
  console.log("Seeding rounds and price ladders...");

  const [flagshipRound] = await db
    .insert(rounds)
    .values({
      projectId: vertex.id,
      slug: "summit-pack",
      name: "The Summit Pack",
      description:
        "A collective purchase of VRTX. Everyone in the round pays the same price per token, and that price improves for the whole group as the pool fills.",
      status: "extended",
      startPriceUsd: "0.03000000",
      nextPriceUsd: "0.02400000",
      floorPriceUsd: "0.01900000",
      targetRaisedUsd: "20000000.00",
      minimumEntryUsd: "10.00",
      totalRaisedUsd: "13420000.00",
      holderCount: 0,
      tokensSold: "0",
      opensAt: daysAgo(45),
      closesAt: daysFromNow(11),
    })
    .returning();

  await db.insert(roundTiers).values([
    {
      roundId: flagshipRound.id,
      thresholdUsd: "0.00",
      pricePerTokenUsd: "0.03000000",
      label: "Opening price",
      sortOrder: 0,
    },
    {
      roundId: flagshipRound.id,
      thresholdUsd: "5000000.00",
      pricePerTokenUsd: "0.02700000",
      label: "First milestone",
      sortOrder: 1,
    },
    {
      roundId: flagshipRound.id,
      thresholdUsd: "12000000.00",
      pricePerTokenUsd: "0.02400000",
      label: "Second milestone",
      sortOrder: 2,
    },
    {
      roundId: flagshipRound.id,
      thresholdUsd: "20000000.00",
      pricePerTokenUsd: "0.01900000",
      label: "Collective price",
      sortOrder: 3,
    },
  ]);

  /* -------------------------------------------------------------- PACKS */
  console.log("Seeding packs...");

  const packRows = await db
    .insert(packs)
    .values([
      {
        projectId: vertex.id,
        slug: "the-signal",
        name: "THE SIGNAL",
        tierLabel: null,
        priceUsd: "19.00",
        tokenAmount: "120",
        sortOrder: 0,
      },
      {
        projectId: vertex.id,
        slug: "the-bench",
        name: "THE BENCH",
        tierLabel: "Associate",
        priceUsd: "190.00",
        tokenAmount: "1400",
        sortOrder: 1,
      },
      {
        projectId: vertex.id,
        slug: "the-table",
        name: "THE TABLE",
        tierLabel: "Partner",
        priceUsd: "1900.00",
        tokenAmount: "17200",
        sortOrder: 2,
      },
      {
        projectId: vertex.id,
        slug: "the-chamber",
        name: "THE CHAMBER",
        tierLabel: "Principal",
        priceUsd: "19000.00",
        tokenAmount: "212000",
        sortOrder: 3,
      },
      {
        projectId: vertex.id,
        slug: "the-keystone",
        name: "THE KEYSTONE",
        tierLabel: "Founding",
        priceUsd: "190000.00",
        tokenAmount: "2600000",
        sortOrder: 4,
      },
    ])
    .returning();

  /* -------------------------------------------------------------- USERS */
  console.log("Seeding users...");

  const demoPassword = await bcrypt.hash("demo12345", 10);

  const userRows = await db
    .insert(users)
    .values([
      {
        name: "Demo Investor",
        email: "demo@boostyfi.test",
        passwordHash: demoPassword,
        handle: "demoinvestor",
        referralCode: "BOOSTY-DEMO",
        emailVerified: daysAgo(30),
        isAdmin: true,
      },
      ...HANDLES.map((h, i) => ({
        name: h,
        email: `${h}@boostyfi.test`,
        handle: h,
        referralCode: `BOOSTY-${h.slice(0, 4).toUpperCase()}${i}`,
        emailVerified: daysAgo(20 + i),
      })),
    ])
    .returning();

  const demo = userRows[0];
  const crowd = userRows.slice(1);

  await db.insert(wallets).values(
    userRows.map((u) => ({
      userId: u.id,
      availableUsd: u.id === demo.id ? "4250.00" : "0.00",
    })),
  );

  /* ------------------------------------------------- CONTRIBUTIONS/FEED */
  console.log("Seeding contributions...");

  const contributionValues = [];
  for (let i = 0; i < 60; i++) {
    const u = pick(crowd);
    const amount = pick([19, 19, 19, 190, 190, 1900, 19000]);
    const price = 0.024;
    contributionValues.push({
      userId: u.id,
      roundId: flagshipRound.id,
      projectId: vertex.id,
      amountUsd: amount.toFixed(2),
      pricePerTokenUsd: price.toFixed(8),
      tokenAmount: (amount / price).toFixed(8),
      status: "confirmed" as const,
      externalRef: `seed_${i}`,
      createdAt: new Date(now - Math.floor(rand() * 14 * DAY)),
      confirmedAt: new Date(now - Math.floor(rand() * 14 * DAY)),
    });
  }

  // The demo user's own position
  contributionValues.push({
    userId: demo.id,
    roundId: flagshipRound.id,
    projectId: vertex.id,
    amountUsd: "1900.00",
    pricePerTokenUsd: "0.02700000",
    tokenAmount: "70370.37037037",
    status: "confirmed" as const,
    externalRef: "seed_demo",
    createdAt: daysAgo(12),
    confirmedAt: daysAgo(12),
  });

  await db.insert(contributions).values(contributionValues);

  await db
    .update(rounds)
    .set({ holderCount: crowd.length + 1, tokensSold: "559166666.67" })
    .where(sql`${rounds.id} = ${flagshipRound.id}`);

  /* ----------------------------------------------------------- HOLDINGS */
  console.log("Seeding holdings...");

  await db.insert(holdings).values([
    {
      userId: demo.id,
      projectId: vertex.id,
      balance: "70370.37037037",
      lockedBalance: "25000.00000000",
      averageCostUsd: "0.02700000",
    },
    {
      userId: demo.id,
      projectId: bySlug["arenaco"].id,
      balance: "42.50000000",
      averageCostUsd: "58.10000000",
    },
    {
      userId: demo.id,
      projectId: bySlug["cadence"].id,
      balance: "1850.00000000",
      averageCostUsd: "0.94000000",
    },
  ]);

  await db.insert(ledgerEntries).values([
    {
      userId: demo.id,
      kind: "deposit",
      amountUsd: "5000.00",
      description: "Opening deposit",
      createdAt: daysAgo(30),
    },
    {
      userId: demo.id,
      kind: "purchase",
      projectId: vertex.id,
      amountUsd: "1900.00",
      tokenAmount: "70370.37037037",
      description: "The Summit Pack - collective purchase",
      createdAt: daysAgo(12),
    },
    {
      userId: demo.id,
      kind: "stake_lock",
      projectId: vertex.id,
      tokenAmount: "25000.00000000",
      description: "Staked into 90-day plan",
      createdAt: daysAgo(8),
    },
    {
      userId: demo.id,
      kind: "referral_reward",
      amountUsd: "47.50",
      description: "Referral reward",
      createdAt: daysAgo(5),
    },
  ]);

  /* ------------------------------------------------------------ STAKING */
  console.log("Seeding staking...");

  const planRows = await db
    .insert(stakingPlans)
    .values([
      {
        projectId: vertex.id,
        name: "Flexible",
        lockDays: 30,
        aprPercent: "6.5000",
        minimumTokens: "100",
        earlyExitPenaltyPercent: "0",
        sortOrder: 0,
      },
      {
        projectId: vertex.id,
        name: "Standard",
        lockDays: 90,
        aprPercent: "12.0000",
        minimumTokens: "1000",
        earlyExitPenaltyPercent: "2.5000",
        sortOrder: 1,
      },
      {
        projectId: vertex.id,
        name: "Committed",
        lockDays: 180,
        aprPercent: "18.5000",
        minimumTokens: "5000",
        earlyExitPenaltyPercent: "5.0000",
        sortOrder: 2,
      },
      {
        projectId: vertex.id,
        name: "Founding",
        lockDays: 365,
        aprPercent: "26.0000",
        minimumTokens: "20000",
        earlyExitPenaltyPercent: "10.0000",
        sortOrder: 3,
      },
    ])
    .returning();

  await db.insert(stakes).values({
    userId: demo.id,
    planId: planRows[1].id,
    projectId: vertex.id,
    principal: "25000.00000000",
    aprPercent: "12.0000",
    accruedReward: "65.75342466",
    status: "active",
    startedAt: daysAgo(8),
    unlocksAt: daysFromNow(82),
    lastAccruedAt: new Date(),
  });

  /* ---------------------------------------------------------- REFERRALS */
  console.log("Seeding referrals...");

  await db
    .update(users)
    .set({ referredByUserId: demo.id })
    .where(sql`${users.id} IN (${crowd[0].id}, ${crowd[1].id}, ${crowd[2].id})`);

  await db.insert(referralRewards).values([
    {
      referrerUserId: demo.id,
      referredUserId: crowd[0].id,
      rewardUsd: "19.00",
      ratePercent: "5.0000",
      createdAt: daysAgo(9),
    },
    {
      referrerUserId: demo.id,
      referredUserId: crowd[1].id,
      rewardUsd: "9.50",
      ratePercent: "5.0000",
      createdAt: daysAgo(7),
    },
    {
      referrerUserId: demo.id,
      referredUserId: crowd[2].id,
      rewardUsd: "19.00",
      ratePercent: "5.0000",
      createdAt: daysAgo(5),
    },
  ]);

  /* -------------------------------------------------------- LEGION RACE */
  console.log("Seeding Legion Race...");

  const [race] = await db
    .insert(events)
    .values({
      slug: "legion-race",
      name: "Legion Race",
      subtitle: "Back your legion. Every purchase counts.",
      resetMinutes: 17,
      timerExpiresAt: new Date(now + 16 * 60 * 1000 + 12 * 1000),
      hardDeadline: daysFromNow(11),
      isActive: true,
    })
    .returning();

  const legionRows = await db
    .insert(legions)
    .values([
      {
        eventId: race.id,
        slug: "the-forge",
        name: "THE FORGE",
        colorHex: "#E0483C",
        icon: "hammer",
        multiplier: "1.0000",
        votes: "31380.00",
        paidScoreUsd: "533460.00",
        sortOrder: 0,
      },
      {
        eventId: race.id,
        slug: "the-bulwark",
        name: "THE BULWARK",
        colorHex: "#2E6BE6",
        icon: "shield",
        multiplier: "1.0000",
        votes: "22049.00",
        paidScoreUsd: "374833.00",
        sortOrder: 1,
      },
      {
        eventId: race.id,
        slug: "the-cipher",
        name: "THE CIPHER",
        colorHex: "#8B4FE0",
        icon: "key",
        multiplier: "1.1700",
        multiplierLabel: "Favour x1.17",
        votes: "15248.12",
        paidScoreUsd: "259218.04",
        sortOrder: 2,
      },
    ])
    .returning();

  await db.insert(legionMemberships).values({
    userId: demo.id,
    eventId: race.id,
    legionId: legionRows[2].id,
  });

  const purchaseValues = [];
  for (let i = 0; i < 48; i++) {
    const legion = pick(legionRows);
    const pack = pick(packRows.slice(0, 3));
    const paid = Number(pack.priceUsd);
    const mult = Number(legion.multiplier);
    purchaseValues.push({
      eventId: race.id,
      legionId: legion.id,
      userId: pick(crowd).id,
      packId: pack.id,
      paidUsd: paid.toFixed(2),
      eventScore: (paid * mult).toFixed(2),
      phaseLabel: "The Battle",
      multiplierApplied: mult.toFixed(4),
      createdAt: new Date(now - Math.floor(rand() * 2 * DAY)),
    });
  }
  await db.insert(eventPurchases).values(purchaseValues);

  /* -------------------------------------------------------------- MEDIA */
  console.log("Seeding media and FAQ...");

  await db.insert(mediaItems).values([
    {
      title: "Inside the Terrafold field trials",
      summary:
        "We spent three days on the trial plots watching the measurement hardware run against a working harvest.",
      kind: "media",
      projectId: bySlug["terrafold"].id,
      publishedAt: daysAgo(2),
      sortOrder: 0,
    },
    {
      title: "How the collective purchase price actually moves",
      summary:
        "A short walkthrough of the milestone ladder, and why the price improves for everyone in the pool rather than only for late joiners.",
      kind: "media",
      projectId: vertex.id,
      publishedAt: daysAgo(4),
      sortOrder: 1,
    },
    {
      title: "Helix Health clears its first regulatory review",
      summary:
        "The intake pathway has been accepted, which moves two of the six projects into clinical validation.",
      kind: "news",
      projectId: bySlug["helix"].id,
      publishedAt: daysAgo(6),
      sortOrder: 2,
    },
    {
      title: "Palmline ships its fourth title this quarter",
      summary:
        "Four apps live, roughly one launch a week, and a hard spend cap on each one.",
      kind: "news",
      projectId: bySlug["palmline"].id,
      publishedAt: daysAgo(9),
      sortOrder: 3,
    },
    {
      title: "A walkthrough of the staking plans",
      summary:
        "Lock periods, rates and what happens if you exit early, explained end to end.",
      kind: "media",
      projectId: vertex.id,
      publishedAt: daysAgo(12),
      sortOrder: 4,
    },
    {
      title: "ArenaCo's first season in review",
      summary:
        "Squad ownership, tournament results, and what the second season changes.",
      kind: "media",
      projectId: bySlug["arenaco"].id,
      publishedAt: daysAgo(15),
      sortOrder: 5,
    },
    {
      title: "Cadence opens its marketplace to new artists",
      summary:
        "Applications are open, with per-track analytics for anyone holding a card.",
      kind: "news",
      projectId: bySlug["cadence"].id,
      publishedAt: daysAgo(18),
      sortOrder: 6,
    },
    {
      title: "What the settlement layer actually settles",
      summary:
        "Fees, staking and governance weight, and how they tie the projects together.",
      kind: "media",
      projectId: vertex.id,
      publishedAt: daysAgo(21),
      sortOrder: 7,
    },
    {
      title: "Terrafold signs its first processing partner",
      summary:
        "Local processing capacity moves the carbon workflow closer to audit readiness.",
      kind: "news",
      projectId: bySlug["terrafold"].id,
      publishedAt: daysAgo(26),
      sortOrder: 8,
    },
    {
      title: "Behind the build: one week inside the studio",
      summary:
        "How the teams decide what to keep building and what to stop.",
      kind: "media",
      projectId: bySlug["palmline"].id,
      publishedAt: daysAgo(30),
      sortOrder: 9,
    },
    {
      title: "The Legion Race is now live",
      summary:
        "Join a legion, and every pack you buy adds to its total. The higher your legion finishes, the bigger the multiplier.",
      kind: "news",
      projectId: vertex.id,
      publishedAt: daysAgo(1),
      sortOrder: 10,
    },
    {
      title: "Helix Health: what regulatory readiness means",
      summary:
        "A clinician on each team reviews the medical claims before anything ships.",
      kind: "media",
      projectId: bySlug["helix"].id,
      publishedAt: daysAgo(34),
      sortOrder: 11,
    },
  ]);

  await db.insert(faqItems).values([
    {
      scope: "global",
      question: "What is VRTX in this round?",
      answer:
        "VRTX is the utility token used across every project on BoostyFi. In this round you are buying an allocation of it at the round's current price, which is shared by everyone in the pool.",
      sortOrder: 0,
    },
    {
      scope: "global",
      question: "How does the collective price work?",
      answer:
        "The round has a price ladder tied to milestones. As the total raised crosses each milestone, the price per token steps down for every participant in the round, not only for people who join afterwards.",
      sortOrder: 1,
    },
    {
      scope: "global",
      question: "Does the lowest price apply automatically?",
      answer:
        "Only if the round reaches its full target before it closes. The opening price is $0.030 per VRTX. The lowest price of $0.019 is conditional on the round reaching 20 million USD, and it is not guaranteed.",
      sortOrder: 2,
    },
    {
      scope: "global",
      question: "Are all the projects already launched?",
      answer:
        "No. Each project page shows its current stage, which may be concept, in development, demo, MVP, or live. Read the stage label on a project before taking a position in it.",
      sortOrder: 3,
    },
    {
      scope: "global",
      question: "What happens when a round closes?",
      answer:
        "Allocations are finalised at the price reached by the round, and the tokens appear in your portfolio. You can then stake them or hold them.",
      sortOrder: 4,
    },
  ]);

  /* --------------------------------------------------------------- CHAT */
  const [thread] = await db
    .insert(chatThreads)
    .values({ userId: demo.id, title: "Getting started" })
    .returning();

  await db.insert(chatMessages).values([
    {
      threadId: thread.id,
      role: "user",
      content: "What is the Summit Pack?",
      createdAt: daysAgo(2),
    },
    {
      threadId: thread.id,
      role: "assistant",
      content:
        "The Summit Pack is the current collective purchase round for VRTX. Everyone in the round pays the same price per token, and that price steps down as the pool crosses its milestones. It is currently at $0.024 per VRTX, with $13.42M raised against a $20M target.",
      createdAt: daysAgo(2),
    },
  ]);

  console.log("");
  console.log("Seed complete.");
  console.log(`  ${projectRows.length} projects`);
  console.log(`  ${userRows.length} users`);
  console.log(`  ${contributionValues.length} contributions`);
  console.log(`  ${purchaseValues.length} legion purchases`);
  console.log("");
  console.log("  Demo login:  demo@boostyfi.test  /  demo12345");
  console.log("");

  process.exit(0);
}

main().catch((err) => {
  console.error("Seed failed:");
  console.error(err);
  process.exit(1);
});
