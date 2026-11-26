/**
 * Seed script.  Run with:  npm run db:seed
 *
 * Content mirrors the reference site for the client demo; see src/lib/brand.ts for the rename point.
 * It ERASES the database first, so it refuses to run on a database that
 * has real (non-test) users unless SEED_ALLOW_WIPE=1 is set.
 *
 * SEED_CONTENT_ONLY=1 (npm run db:seed:prod) seeds projects, rounds, packs,
 * staking plans, the Legion Race, media and FAQ, then removes every demo
 * user and everything they own: no fake accounts, purchases or balances.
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
  "hermesvault", "burakdemir", "lorenzobay", "d9pk2x", "chrisalden",
  "atlasreed", "northwind", "silkroute", "emberline", "quartzbay",
  "halcyon77", "vireo", "solenne", "kestrelx", "mirabel",
  "orenvale", "pacific9", "lumenco", "basalt", "cindermoor",
  "driftwood", "verity22", "northgate", "aurelio", "sablewood",
  "tideglass", "fernhollow", "copperfin", "junipera", "wrenhaven",
];

const CONTENT_ONLY = process.env.SEED_CONTENT_ONLY === "1";

async function main() {
  const real = await db.execute<{ n: number }>(sql`
    SELECT count(*)::int AS n FROM "user" WHERE email IS NULL OR (email NOT LIKE '%@atomquantumvault.test' AND email NOT LIKE '%@boostyfi.test')
  `).catch(() => [{ n: 0 }]);
  const realUsers = Number((real as unknown as Array<{ n: number }>)[0]?.n ?? 0);
  if (realUsers > 0 && process.env.SEED_ALLOW_WIPE !== "1") {
    console.error(`Refusing to seed: this database has ${realUsers} real user account(s) and seeding erases everything.`);
    console.error("If you really mean to wipe it, run again with SEED_ALLOW_WIPE=1.");
    process.exit(1);
  }

  console.log("Clearing existing data...");
  await db.execute(sql`
    TRUNCATE TABLE
      admin_action, payment_order,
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
        slug: "atqm",
        name: "ATQM",
        symbol: "ATQM",
        tagline: "ATQM for a post-quantum ecosystem",
        summary:
          "ATQM is the utility token of the post-quantum Atom Quantum blockchain, used to pay network fees and take part in the network.",
        sector: "Infrastructure",
        status: "live",
        themeKey: "flagship",
        isFlagship: true,
        isTradable: false,
        navOrder: 0,
        totalSupply: "2000000000",
      },
      {
        slug: "med",
        name: "ATQM MED",
        symbol: "MED",
        tagline: "AI in healthcare",
        summary:
          "ATQM MedTech helps medical technology teams prepare products for international markets.",
        sector: "Medical technology",
        status: "in_development",
        themeKey: "med",
        navOrder: 1,
        saleCompleted: true,
        totalSupply: "800000000",
      },
      {
        slug: "agtech",
        name: "ATQM AGTECH",
        symbol: "AGTECH",
        tagline: "Technology for the Next Generation of Agriculture",
        summary:
          "A vertically integrated ecosystem combining agricultural hardware, carbon infrastructure, industrial hemp, and proprietary R&D.",
        sector: "Agricultural technology",
        status: "mvp",
        themeKey: "agtech",
        navOrder: 2,
        saleCompleted: true,
        totalSupply: "1200000000",
      },
      {
        slug: "mobile",
        name: "ATQM MOBILE",
        symbol: "MOBILE",
        tagline: "Mobile apps for everyday tasks",
        summary:
          "The team develops and tests consumer apps. Explore the portfolio below.",
        sector: "Consumer mobile",
        status: "live",
        themeKey: "mobile",
        navOrder: 3,
        saleCompleted: true,
        totalSupply: "500000000",
      },
      {
        slug: "jggl",
        name: "JGGL",
        symbol: "JGGL",
        tagline: "The era of AI artists has already begun",
        summary: "Explore JGGL and learn how to access $JGGL through the ATQM ecosystem.",
        sector: "Music",
        status: "live",
        themeKey: "jggl",
        navOrder: 4,
        isTradable: true,
        saleCompleted: true,
        totalSupply: "1000000000",
        marketPriceUsd: "1.2840",
        priceChange24h: "4.6000",
      },
      {
        slug: "atleta",
        name: "ATLA",
        symbol: "ATLA",
        tagline: "Built for Champions. Powered by ATLA.",
        summary: "ATLA is the native token of the Atleta Network and the utility token of the Blockchain Sports platform.",
        sector: "Sports",
        status: "live",
        themeKey: "sports",
        navOrder: 5,
        isTradable: true,
        saleCompleted: true,
        totalSupply: "3000000000",
        marketPriceUsd: "61.4200",
        priceChange24h: "-8.3000",
      },
      {
        slug: "arteki",
        name: "ARTEKI",
        symbol: "TEKI",
        tagline: "Arteki develops animated films with AI-assisted production tools.",
        summary: "Explore Arteki's animated films and production plans.",
        sector: "Film",
        status: "live",
        themeKey: "studio",
        navOrder: 6,
        saleCompleted: true,
        totalSupply: "1000000000",
      },
      {
        slug: "imba",
        name: "IMBA",
        symbol: "IMBA",
        tagline: "Find First. Own First. Be IMBA.",
        summary: "Discover tracks and explore their Digital Cards on IMBA.",
        sector: "Music",
        status: "live",
        themeKey: "imba",
        navOrder: 7,
        saleCompleted: true,
        totalSupply: "1000000000",
      },
    ])
    .returning();

  const bySlug = Object.fromEntries(projectRows.map((p) => [p.slug, p]));
  const atqm = bySlug["atqm"];

  /* ------------------------------------------------------ PROJECT PAGES */
  console.log("Seeding project sections...");

  await db.insert(projectSections).values([
    {
      projectId: atqm.id,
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
      projectId: atqm.id,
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
      projectId: bySlug["agtech"].id,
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
      projectId: atqm.id,
      slug: "expo-pack",
      name: "The EXPO Pack",
      description:
        "Join a pack with other buyers. The price per token falls as the pack fills, and everyone in it settles at the same price - so bringing someone in makes your own entry cheaper.",
      status: "extended",
      startPriceUsd: "0.15000000",
      nextPriceUsd: "0.09700000",
      floorPriceUsd: "0.09700000",
      targetRaisedUsd: "25000000.00",
      minimumEntryUsd: "1000.00",
      totalRaisedUsd: "23560000.00",
      holderCount: 0,
      tokensSold: "0",
      opensAt: daysAgo(45),
      closesAt: daysFromNow(11),
    })
    .returning();

  await db.insert(roundTiers).values([
    { roundId: flagshipRound.id, thresholdUsd: "0.00", pricePerTokenUsd: "0.15000000", label: "Starting price", sortOrder: 0 },
    { roundId: flagshipRound.id, thresholdUsd: "25000000.00", pricePerTokenUsd: "0.09700000", label: "Collective price", sortOrder: 1 },
  ]);

  /* -------------------------------------------------------------- PACKS */
  console.log("Seeding packs...");

  const packRows = await db
    .insert(packs)
    .values([
      { projectId: atqm.id, slug: "the-voice", name: "THE VOICE", tierLabel: null, priceUsd: "17.00", tokenAmount: "100", sortOrder: 0 },
      { projectId: atqm.id, slug: "ark-seat", name: "ARK SEAT", tierLabel: "Legionary", priceUsd: "170.00", tokenAmount: "1250", sortOrder: 1 },
      { projectId: atqm.id, slug: "the-deck", name: "THE DECK", tierLabel: "Centurion", priceUsd: "1700.00", tokenAmount: "15600", sortOrder: 2 },
      { projectId: atqm.id, slug: "captains-table", name: "CAPTAIN'S TABLE", tierLabel: "Commander", priceUsd: "17000.00", tokenAmount: "195000", sortOrder: 3 },
      { projectId: atqm.id, slug: "the-state-throne", name: "THE STATE THRONE", tierLabel: "Imperator", priceUsd: "170000.00", tokenAmount: "2400000", sortOrder: 4 },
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
        email: "demo@atomquantumvault.test",
        passwordHash: demoPassword,
        handle: "demoinvestor",
        referralCode: "AQV-DEMO",
        emailVerified: daysAgo(30),
      },
      ...HANDLES.map((h, i) => ({
        name: h,
        email: `${h}@atomquantumvault.test`,
        handle: h,
        referralCode: `AQV-${h.slice(0, 4).toUpperCase()}${i}`,
        emailVerified: daysAgo(20 + i),
      })),
    ])
    .returning();

  const demo = userRows[0];
  const crowd = userRows.slice(1);

  await db.insert(wallets).values(
    userRows.map((u) => ({
      userId: u.id,
      availableUsd: u.id === demo.id ? "15000.00" : "0.00",
    })),
  );

  /* ------------------------------------------------- CONTRIBUTIONS/FEED */
  console.log("Seeding contributions...");

  const contributionValues = [];
  for (let i = 0; i < 60; i++) {
    const u = pick(crowd.slice(5));
    const amount = pick([1000, 1000, 1700, 2500, 5000, 17000]);
    const price = 0.15;
    contributionValues.push({
      userId: u.id,
      roundId: flagshipRound.id,
      projectId: atqm.id,
      amountUsd: amount.toFixed(2),
      pricePerTokenUsd: price.toFixed(8),
      tokenAmount: (amount / price).toFixed(8),
      status: "confirmed" as const,
      externalRef: `seed_${i}`,
      createdAt: new Date(now - Math.floor(rand() * 14 * DAY)),
      confirmedAt: new Date(now - Math.floor(rand() * 14 * DAY)),
    });
  }

  // The five largest positions, shown on the public leaderboard.
  [1211786, 404252, 290094, 277254, 250278].forEach((amount, i) => {
    contributionValues.push({
      userId: crowd[i].id,
      roundId: flagshipRound.id,
      projectId: atqm.id,
      amountUsd: amount.toFixed(2),
      pricePerTokenUsd: "0.15000000",
      tokenAmount: (amount / 0.15).toFixed(8),
      status: "confirmed" as const,
      externalRef: `seed_top_${i}`,
      createdAt: daysAgo(20 - i),
      confirmedAt: daysAgo(20 - i),
    });
  });

  // The demo user's own position
  contributionValues.push({
    userId: demo.id,
    roundId: flagshipRound.id,
    projectId: atqm.id,
    amountUsd: "5000.00",
    pricePerTokenUsd: "0.15000000",
    tokenAmount: "33333.33333333",
    status: "confirmed" as const,
    externalRef: "seed_demo",
    createdAt: daysAgo(12),
    confirmedAt: daysAgo(12),
  });

  await db.insert(contributions).values(contributionValues);

  await db
    .update(rounds)
    .set({ holderCount: 18359, tokensSold: "157066666.67" })
    .where(sql`${rounds.id} = ${flagshipRound.id}`);

  /* ----------------------------------------------------------- HOLDINGS */
  console.log("Seeding holdings...");

  await db.insert(holdings).values([
    {
      userId: demo.id,
      projectId: atqm.id,
      balance: "33333.33333333",
      lockedBalance: "25000.00000000",
      averageCostUsd: "0.15000000",
    },
    {
      userId: demo.id,
      projectId: bySlug["atleta"].id,
      balance: "42.50000000",
      averageCostUsd: "58.10000000",
    },
    {
      userId: demo.id,
      projectId: bySlug["jggl"].id,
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
      projectId: atqm.id,
      amountUsd: "5000.00",
      tokenAmount: "33333.33333333",
      description: "The EXPO Pack - collective purchase",
      createdAt: daysAgo(12),
    },
    {
      userId: demo.id,
      kind: "stake_lock",
      projectId: atqm.id,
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
        projectId: atqm.id,
        name: "Flexible",
        lockDays: 30,
        aprPercent: "6.5000",
        minimumTokens: "100",
        earlyExitPenaltyPercent: "0",
        sortOrder: 0,
      },
      {
        projectId: atqm.id,
        name: "Standard",
        lockDays: 90,
        aprPercent: "12.0000",
        minimumTokens: "1000",
        earlyExitPenaltyPercent: "2.5000",
        sortOrder: 1,
      },
      {
        projectId: atqm.id,
        name: "Committed",
        lockDays: 180,
        aprPercent: "18.5000",
        minimumTokens: "5000",
        earlyExitPenaltyPercent: "5.0000",
        sortOrder: 2,
      },
      {
        projectId: atqm.id,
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
    projectId: atqm.id,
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
      subtitle: "Support your legion. Every purchase counts.",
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
        slug: "the-sword",
        name: "THE SWORD",
        colorHex: "#E0483C",
        icon: "sword",
        multiplier: "1.0000",
        votes: "31380.00",
        paidScoreUsd: "533460.00",
        sortOrder: 0,
      },
      {
        eventId: race.id,
        slug: "the-shield",
        name: "THE SHIELD",
        colorHex: "#2E6BE6",
        icon: "shield",
        multiplier: "1.0000",
        votes: "22049.00",
        paidScoreUsd: "374833.00",
        sortOrder: 1,
      },
      {
        eventId: race.id,
        slug: "the-key",
        name: "THE KEY",
        colorHex: "#8B4FE0",
        icon: "key",
        multiplier: "1.1700",
        multiplierLabel: "Grace ×1.17",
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
      title: 'The Legion Race is now live',
      summary: "Join a Legion, a team based on your U.S. state. Every event pack you buy adds to your Legion's total. When the event ends, the ATQM from your packs is multiplied. The higher your Legion finishes, the bigger the multiplier.",
      kind: "news",
      projectId: bySlug["atqm"].id,
      publishedAt: daysAgo(1),
      sortOrder: 0,
    },
    {
      title: 'JGGL hits the streets of Tokyo',
      summary: 'To put JGGL in the spotlight in Japan, we brought the brand to Tokyo with a drift promo. A bold way to get noticed in the country where drifting began.',
      kind: "media",
      projectId: bySlug["jggl"].id,
      publishedAt: daysAgo(4),
      sortOrder: 1,
    },
    {
      title: 'What is ATOM?',
      summary: 'A short introduction to the ATOM ecosystem and the projects being built inside it.',
      kind: "media",
      projectId: bySlug["atqm"].id,
      publishedAt: daysAgo(5),
      sortOrder: 2,
    },
    {
      title: 'Crypto multipliers for ATQM',
      summary: 'How multipliers work for ATQM holders, explained step by step.',
      kind: "news",
      projectId: bySlug["atqm"].id,
      publishedAt: daysAgo(6),
      sortOrder: 3,
    },
    {
      title: 'iXo helps you solve real-life problems',
      summary: 'iXo is the personal AI inside the ATOM ecosystem. Here is how it handles everyday tasks.',
      kind: "media",
      projectId: bySlug["atqm"].id,
      publishedAt: daysAgo(7),
      sortOrder: 4,
    },
    {
      title: 'ATOM Golf Day',
      summary: 'Partners and community members met for a day on the course.',
      kind: "media",
      projectId: bySlug["atqm"].id,
      publishedAt: daysAgo(7),
      sortOrder: 5,
    },
    {
      title: 'Have you solved your problem yet?',
      summary: 'Start with one question. iXo takes it from there.',
      kind: "media",
      projectId: bySlug["atqm"].id,
      publishedAt: daysAgo(8),
      sortOrder: 6,
    },
    {
      title: 'JGGL — True Stories | Episode 20',
      summary: 'The artists behind JGGL, in their own words.',
      kind: "media",
      projectId: bySlug["jggl"].id,
      publishedAt: daysAgo(9),
      sortOrder: 7,
    },
    {
      title: 'Minsk Experience',
      summary: 'Guests of ATOM GLOBAL AI EXPO on their first days in Minsk.',
      kind: "media",
      projectId: bySlug["atqm"].id,
      publishedAt: daysAgo(9),
      sortOrder: 8,
    },
    {
      title: 'What surprised our guests about Belarus?',
      summary: 'Impressions of Belarus from the guests of ATOM GLOBAL AI EXPO.',
      kind: "media",
      projectId: bySlug["atqm"].id,
      publishedAt: daysAgo(11),
      sortOrder: 9,
    },
    {
      title: 'How would you describe the scale of ATOM GLOBAL AI EXPO?',
      summary: 'Impressions of Expo from the people who were there.',
      kind: "media",
      projectId: bySlug["atqm"].id,
      publishedAt: daysAgo(11),
      sortOrder: 10,
    },
    {
      title: 'The moment we introduced Green Valley',
      summary: 'Green Valley starts here: the presentation of the planned AI/IT cluster.',
      kind: "media",
      projectId: bySlug["atqm"].id,
      publishedAt: daysAgo(12),
      sortOrder: 11,
    },
    {
      title: "Dre London's first time in Minsk!",
      summary: 'An interview with Dre London at ATOM GLOBAL AI EXPO.',
      kind: "media",
      projectId: bySlug["atqm"].id,
      publishedAt: daysAgo(12),
      sortOrder: 12,
    },
    {
      title: 'Day 3 at ATOM GLOBAL AI EXPO',
      summary: 'Highlights from the third day of the Expo.',
      kind: "media",
      projectId: bySlug["atqm"].id,
      publishedAt: daysAgo(13),
      sortOrder: 13,
    },
    {
      title: "ATOM's biggest partners, together for the first time",
      summary: "The ATOM Roundtable brought the ecosystem's partners into one room.",
      kind: "media",
      projectId: bySlug["atqm"].id,
      publishedAt: daysAgo(13),
      sortOrder: 14,
    },
  ]);

  await db.insert(faqItems).values([
    { scope: "global", question: 'What is ATQM in this round?', answer: 'ATQM is the utility token of the post-quantum Atom Quantum blockchain. In this round you join a collective purchase of ATQM through the EXPO Pack, and everyone in the pack settles at the same price per token.', sortOrder: 0 },
    { scope: "global", question: 'What does snapshot mean?', answer: "A snapshot is the record of every participant's position at the moment the round closes. Allocations are calculated from it.", sortOrder: 1 },
    { scope: "global", question: 'Does the $0.097 price apply now?', answer: 'It is conditional on the collective reaching 25 million USDT and the round rules being met. The starting price is 0.150 USDT. The lower price of 0.097 USDT is not guaranteed before those conditions are confirmed.', sortOrder: 2 },
    { scope: "global", question: 'Are all the products already launched?', answer: 'No. Each product page shows its current stage. Read the stage label on a product before taking a position in it.', sortOrder: 3 },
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
      content: "What is the EXPO Pack?",
      createdAt: daysAgo(2),
    },
    {
      threadId: thread.id,
      role: "assistant",
      content:
        "The EXPO Pack is the current collective purchase of ATQM. Everyone in the pack settles at the same price per token. It starts at 0.150 USDT and falls to 0.097 USDT if the collective reaches 25 million USDT.",
      createdAt: daysAgo(2),
    },
  ]);

  if (CONTENT_ONLY) {
    // Remove every demo account and all that hangs off it (wallets, holdings,
    // contributions, stakes, referrals, Legion purchases, chats).
    await db.execute(sql`DELETE FROM "user"`);
    await db.execute(sql`TRUNCATE TABLE admin_action, payment_order`);
    console.log("");
    console.log("Content seed complete: no users, no purchases. Round totals and Legion scores keep their display values.");
    console.log("Admin: go to /admin and sign in with ADMIN_EMAIL / ADMIN_PASSWORD.");
    process.exit(0);
  }

  console.log("");
  console.log("Seed complete.");
  console.log(`  ${projectRows.length} projects`);
  console.log(`  ${userRows.length} users`);
  console.log(`  ${contributionValues.length} contributions`);
  console.log(`  ${purchaseValues.length} legion purchases`);
  console.log("");
  console.log("  Demo login:  demo@atomquantumvault.test  /  demo12345");
  console.log("  Admin: go to /admin and sign in with ADMIN_EMAIL / ADMIN_PASSWORD from .env.local");
  console.log("");

  process.exit(0);
}

main().catch((err) => {
  console.error("Seed failed:");
  console.error(err);
  process.exit(1);
});
