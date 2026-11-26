import {
  pgTable,
  text,
  timestamp,
  integer,
  boolean,
  numeric,
  primaryKey,
  pgEnum,
  index,
  uniqueIndex,
  jsonb,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import type { AdapterAccountType } from "next-auth/adapters";

/* ============================================================
   ENUMS
   ============================================================ */

export const projectStatusEnum = pgEnum("project_status", [
  "concept",
  "in_development",
  "demo",
  "mvp",
  "live",
  "closed",
]);

export const roundStatusEnum = pgEnum("round_status", [
  "upcoming",
  "open",
  "extended",
  "final_window",
  "completed",
  "cancelled",
]);

export const contributionStatusEnum = pgEnum("contribution_status", [
  "pending",
  "confirmed",
  "failed",
  "refunded",
]);

export const stakeStatusEnum = pgEnum("stake_status", [
  "active",
  "unlocking",
  "withdrawn",
  "cancelled",
]);

export const ledgerKindEnum = pgEnum("ledger_kind", [
  "deposit",
  "withdrawal",
  "purchase",
  "stake_lock",
  "stake_unlock",
  "stake_reward",
  "referral_reward",
  "adjustment",
]);

/* ============================================================
   AUTH  (Auth.js / Drizzle adapter shape)
   ============================================================ */

export const users = pgTable("user", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"),

  // Credentials login. Null for OAuth-only accounts.
  passwordHash: text("password_hash"),

  // Public handle, shown masked in buyer feeds e.g. "and***601"
  handle: text("handle").unique(),

  referralCode: text("referral_code").unique(),
  referredByUserId: text("referred_by_user_id"),

  marketingOptIn: boolean("marketing_opt_in").default(false).notNull(),
  locale: text("locale").default("en").notNull(),
  // Set by an admin to block sign-in and all account actions.
  disabledAt: timestamp("disabled_at", { withTimezone: true }),

  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const accounts = pgTable(
  "account",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (t) => [primaryKey({ columns: [t.provider, t.providerAccountId] })],
);

export const sessions = pgTable("session", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verificationToken",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.identifier, t.token] })],
);

/* ============================================================
   CATALOG: projects and their tokens
   ============================================================ */

export const projects = pgTable(
  "project",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    symbol: text("symbol").notNull(),
    tagline: text("tagline"),
    summary: text("summary"),
    sector: text("sector"),

    status: projectStatusEnum("status").default("concept").notNull(),

    // Maps to a .theme-* class in globals.css
    themeKey: text("theme_key").default("flagship").notNull(),

    logoUrl: text("logo_url"),
    heroImageUrl: text("hero_image_url"),

    isFlagship: boolean("is_flagship").default(false).notNull(),
    isTradable: boolean("is_tradable").default(false).notNull(),
    saleCompleted: boolean("sale_completed").default(false).notNull(),

    totalSupply: numeric("total_supply", { precision: 38, scale: 8 }),
    marketPriceUsd: numeric("market_price_usd", { precision: 20, scale: 8 }),
    priceChange24h: numeric("price_change_24h", { precision: 10, scale: 4 }),

    navOrder: integer("nav_order").default(0).notNull(),

    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("project_slug_idx").on(t.slug)],
);

// Long-form content blocks on a project page (roadmap, allocation, FAQ...)
export const projectSections = pgTable("project_section", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(), // roadmap | allocation | pillars | faq | stats
  heading: text("heading"),
  body: text("body"),
  data: jsonb("data").$type<Record<string, unknown>>(),
  sortOrder: integer("sort_order").default(0).notNull(),
});

/* ============================================================
   PACKS + GROUP PURCHASE ROUNDS
   ============================================================ */

export const packs = pgTable(
  "pack",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),

    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    description: text("description"),
    imageUrl: text("image_url"),

    // Fixed-price tier packs (THE VOICE $17 ... THE STATE THRONE $170,000)
    priceUsd: numeric("price_usd", { precision: 20, scale: 2 }),
    tokenAmount: numeric("token_amount", { precision: 38, scale: 8 }),
    tierLabel: text("tier_label"), // Legionary | Centurion | Commander
    sortOrder: integer("sort_order").default(0).notNull(),

    isActive: boolean("is_active").default(true).notNull(),
  },
  (t) => [index("pack_project_idx").on(t.projectId)],
);

export const rounds = pgTable(
  "round",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),

    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    description: text("description"),
    imageUrl: text("image_url"),

    status: roundStatusEnum("status").default("open").notNull(),

    // Collective-purchase economics
    startPriceUsd: numeric("start_price_usd", { precision: 20, scale: 8 }).notNull(),
    nextPriceUsd: numeric("next_price_usd", { precision: 20, scale: 8 }),
    // Conditional floor unlocked when targetRaisedUsd is reached
    floorPriceUsd: numeric("floor_price_usd", { precision: 20, scale: 8 }),
    targetRaisedUsd: numeric("target_raised_usd", { precision: 20, scale: 2 }).notNull(),
    minimumEntryUsd: numeric("minimum_entry_usd", { precision: 20, scale: 2 })
      .default("10")
      .notNull(),

    // Denormalised running totals, recomputed on each confirmed contribution
    totalRaisedUsd: numeric("total_raised_usd", { precision: 20, scale: 2 })
      .default("0")
      .notNull(),
    holderCount: integer("holder_count").default(0).notNull(),
    tokensSold: numeric("tokens_sold", { precision: 38, scale: 8 })
      .default("0")
      .notNull(),

    opensAt: timestamp("opens_at", { withTimezone: true }),
    closesAt: timestamp("closes_at", { withTimezone: true }).notNull(),

    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("round_project_idx").on(t.projectId), index("round_status_idx").on(t.status)],
);

// Milestone price ladder: price steps down (or up) as the pool fills
export const roundTiers = pgTable(
  "round_tier",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    roundId: text("round_id")
      .notNull()
      .references(() => rounds.id, { onDelete: "cascade" }),
    thresholdUsd: numeric("threshold_usd", { precision: 20, scale: 2 }).notNull(),
    pricePerTokenUsd: numeric("price_per_token_usd", { precision: 20, scale: 8 }).notNull(),
    label: text("label"),
    sortOrder: integer("sort_order").default(0).notNull(),
  },
  (t) => [index("round_tier_round_idx").on(t.roundId)],
);

export const contributions = pgTable(
  "contribution",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    roundId: text("round_id").references(() => rounds.id, { onDelete: "set null" }),
    packId: text("pack_id").references(() => packs.id, { onDelete: "set null" }),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),

    amountUsd: numeric("amount_usd", { precision: 20, scale: 2 }).notNull(),
    pricePerTokenUsd: numeric("price_per_token_usd", { precision: 20, scale: 8 }).notNull(),
    tokenAmount: numeric("token_amount", { precision: 38, scale: 8 }).notNull(),

    status: contributionStatusEnum("status").default("pending").notNull(),

    // Set by the settlement adapter (mock today, PSP/chain later)
    externalRef: text("external_ref"),

    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
  },
  (t) => [
    index("contribution_user_idx").on(t.userId),
    index("contribution_round_idx").on(t.roundId),
    index("contribution_created_idx").on(t.createdAt),
  ],
);

/* ============================================================
   PORTFOLIO + LEDGER
   ============================================================ */

export const holdings = pgTable(
  "holding",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),

    balance: numeric("balance", { precision: 38, scale: 8 }).default("0").notNull(),
    lockedBalance: numeric("locked_balance", { precision: 38, scale: 8 })
      .default("0")
      .notNull(),
    averageCostUsd: numeric("average_cost_usd", { precision: 20, scale: 8 })
      .default("0")
      .notNull(),

    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [uniqueIndex("holding_user_project_idx").on(t.userId, t.projectId)],
);

// Cash balance in the platform's settlement currency (USDT-equivalent)
export const wallets = pgTable("wallet", {
  userId: text("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  availableUsd: numeric("available_usd", { precision: 20, scale: 2 })
    .default("0")
    .notNull(),
  pendingUsd: numeric("pending_usd", { precision: 20, scale: 2 })
    .default("0")
    .notNull(),
  // Claimed referral rewards; spendable only on purchases.
  rewardsUsd: numeric("rewards_usd", { precision: 20, scale: 2 })
    .default("0")
    .notNull(),
  externalAddress: text("external_address"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

// Append-only audit trail. Every balance change writes a row here.
export const ledgerEntries = pgTable(
  "ledger_entry",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: ledgerKindEnum("kind").notNull(),
    projectId: text("project_id").references(() => projects.id, { onDelete: "set null" }),

    amountUsd: numeric("amount_usd", { precision: 20, scale: 2 }),
    tokenAmount: numeric("token_amount", { precision: 38, scale: 8 }),

    description: text("description"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),

    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("ledger_user_idx").on(t.userId),
    index("ledger_created_idx").on(t.createdAt),
  ],
);

/* ============================================================
   STAKING
   ============================================================ */

export const stakingPlans = pgTable("staking_plan", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  lockDays: integer("lock_days").notNull(),
  // Annual percentage rate, e.g. 12.5000 = 12.5%
  aprPercent: numeric("apr_percent", { precision: 10, scale: 4 }).notNull(),
  minimumTokens: numeric("minimum_tokens", { precision: 38, scale: 8 })
    .default("0")
    .notNull(),
  earlyExitPenaltyPercent: numeric("early_exit_penalty_percent", {
    precision: 10,
    scale: 4,
  })
    .default("0")
    .notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const stakes = pgTable(
  "stake",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    planId: text("plan_id")
      .notNull()
      .references(() => stakingPlans.id, { onDelete: "restrict" }),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),

    principal: numeric("principal", { precision: 38, scale: 8 }).notNull(),
    aprPercent: numeric("apr_percent", { precision: 10, scale: 4 }).notNull(),
    accruedReward: numeric("accrued_reward", { precision: 38, scale: 8 })
      .default("0")
      .notNull(),

    status: stakeStatusEnum("status").default("active").notNull(),

    startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
    unlocksAt: timestamp("unlocks_at", { withTimezone: true }).notNull(),
    withdrawnAt: timestamp("withdrawn_at", { withTimezone: true }),
    lastAccruedAt: timestamp("last_accrued_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("stake_user_idx").on(t.userId), index("stake_status_idx").on(t.status)],
);

/* ============================================================
   REFERRALS
   ============================================================ */

export const referralRewards = pgTable(
  "referral_reward",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    referrerUserId: text("referrer_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    referredUserId: text("referred_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    contributionId: text("contribution_id").references(() => contributions.id, {
      onDelete: "set null",
    }),
    rewardUsd: numeric("reward_usd", { precision: 20, scale: 2 }).notNull(),
    ratePercent: numeric("rate_percent", { precision: 10, scale: 4 }).notNull(),
    claimedAt: timestamp("claimed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("referral_referrer_idx").on(t.referrerUserId)],
);

/* ============================================================
   LEGION RACE  (faction competition event)
   ============================================================ */

export const events = pgTable("event", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  subtitle: text("subtitle"),
  rulesUrl: text("rules_url"),
  isActive: boolean("is_active").default(true).notNull(),

  // Rolling timer: any qualifying purchase resets it
  resetMinutes: integer("reset_minutes").default(17).notNull(),
  timerExpiresAt: timestamp("timer_expires_at", { withTimezone: true }),
  hardDeadline: timestamp("hard_deadline", { withTimezone: true }).notNull(),

  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const legions = pgTable(
  "legion",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    eventId: text("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    colorHex: text("color_hex").notNull(),
    icon: text("icon"),

    // Score multiplier, e.g. 1.17 shown as "Grace x1.17"
    multiplier: numeric("multiplier", { precision: 10, scale: 4 })
      .default("1")
      .notNull(),
    multiplierLabel: text("multiplier_label"),

    votes: numeric("votes", { precision: 20, scale: 2 }).default("0").notNull(),
    paidScoreUsd: numeric("paid_score_usd", { precision: 20, scale: 2 })
      .default("0")
      .notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
  },
  (t) => [uniqueIndex("legion_event_slug_idx").on(t.eventId, t.slug)],
);

export const legionMemberships = pgTable(
  "legion_membership",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    eventId: text("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    legionId: text("legion_id")
      .notNull()
      .references(() => legions.id, { onDelete: "cascade" }),
    joinedAt: timestamp("joined_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.eventId] })],
);

export const eventPurchases = pgTable(
  "event_purchase",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    eventId: text("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    legionId: text("legion_id")
      .notNull()
      .references(() => legions.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    packId: text("pack_id").references(() => packs.id, { onDelete: "set null" }),
    contributionId: text("contribution_id").references(() => contributions.id, {
      onDelete: "set null",
    }),

    paidUsd: numeric("paid_usd", { precision: 20, scale: 2 }).notNull(),
    eventScore: numeric("event_score", { precision: 20, scale: 2 }).notNull(),
    phaseLabel: text("phase_label"),
    multiplierApplied: numeric("multiplier_applied", { precision: 10, scale: 4 })
      .default("1")
      .notNull(),

    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("event_purchase_event_idx").on(t.eventId),
    index("event_purchase_created_idx").on(t.createdAt),
  ],
);

/* ============================================================
   CONTENT: media + FAQ
   ============================================================ */

export const mediaItems = pgTable("media_item", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  projectId: text("project_id").references(() => projects.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  summary: text("summary"),
  /** "news" or "media" - drives the tab filter on /media */
  kind: text("kind").$type<"news" | "media">().default("media").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  videoUrl: text("video_url"),
  publishedAt: timestamp("published_at", { withTimezone: true }).defaultNow().notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
});

export const faqItems = pgTable("faq_item", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  projectId: text("project_id").references(() => projects.id, { onDelete: "cascade" }),
  scope: text("scope").default("global").notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sortOrder: integer("sort_order").default(0).notNull(),
});

/* ============================================================
   AI ASSISTANT
   ============================================================ */

export const chatThreads = pgTable("chat_thread", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const chatMessages = pgTable(
  "chat_message",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    threadId: text("thread_id")
      .notNull()
      .references(() => chatThreads.id, { onDelete: "cascade" }),
    role: text("role").$type<"user" | "assistant">().notNull(),
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("chat_message_thread_idx").on(t.threadId)],
);

/* ============================================================
   RELATIONS
   ============================================================ */

export const usersRelations = relations(users, ({ many, one }) => ({
  holdings: many(holdings),
  contributions: many(contributions),
  stakes: many(stakes),
  wallet: one(wallets, { fields: [users.id], references: [wallets.userId] }),
}));

export const projectsRelations = relations(projects, ({ many }) => ({
  rounds: many(rounds),
  packs: many(packs),
  sections: many(projectSections),
  stakingPlans: many(stakingPlans),
}));

export const roundsRelations = relations(rounds, ({ one, many }) => ({
  project: one(projects, {
    fields: [rounds.projectId],
    references: [projects.id],
  }),
  tiers: many(roundTiers),
  contributions: many(contributions),
}));

export const packsRelations = relations(packs, ({ one }) => ({
  project: one(projects, { fields: [packs.projectId], references: [projects.id] }),
}));

export const contributionsRelations = relations(contributions, ({ one }) => ({
  user: one(users, { fields: [contributions.userId], references: [users.id] }),
  round: one(rounds, { fields: [contributions.roundId], references: [rounds.id] }),
  project: one(projects, {
    fields: [contributions.projectId],
    references: [projects.id],
  }),
}));

export const holdingsRelations = relations(holdings, ({ one }) => ({
  user: one(users, { fields: [holdings.userId], references: [users.id] }),
  project: one(projects, { fields: [holdings.projectId], references: [projects.id] }),
}));

export const stakesRelations = relations(stakes, ({ one }) => ({
  user: one(users, { fields: [stakes.userId], references: [users.id] }),
  plan: one(stakingPlans, { fields: [stakes.planId], references: [stakingPlans.id] }),
  project: one(projects, { fields: [stakes.projectId], references: [projects.id] }),
}));

export const legionsRelations = relations(legions, ({ one, many }) => ({
  event: one(events, { fields: [legions.eventId], references: [events.id] }),
  purchases: many(eventPurchases),
}));

export const eventsRelations = relations(events, ({ many }) => ({
  legions: many(legions),
  purchases: many(eventPurchases),
}));

export const eventPurchasesRelations = relations(eventPurchases, ({ one }) => ({
  event: one(events, { fields: [eventPurchases.eventId], references: [events.id] }),
  legion: one(legions, { fields: [eventPurchases.legionId], references: [legions.id] }),
  user: one(users, { fields: [eventPurchases.userId], references: [users.id] }),
  pack: one(packs, { fields: [eventPurchases.packId], references: [packs.id] }),
}));

export const chatThreadsRelations = relations(chatThreads, ({ one, many }) => ({
  user: one(users, { fields: [chatThreads.userId], references: [users.id] }),
  messages: many(chatMessages),
}));

/* ============================================================
   PAYMENT ORDERS
   Created when a buyer reaches the payment step. A payment provider
   webhook (live) or an admin (manual) confirms it, which records the
   purchase exactly once.
   ============================================================ */

export const paymentOrderStatusEnum = pgEnum("payment_order_status", [
  "pending",
  "paid",
  "cancelled",
  "expired",
]);

export const paymentOrders = pgTable(
  "payment_order",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    reference: text("reference").notNull().unique(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    roundId: text("round_id")
      .notNull()
      .references(() => rounds.id, { onDelete: "cascade" }),
    amountUsd: numeric("amount_usd", { precision: 20, scale: 2 }).notNull(),
    method: text("method").notNull(),
    currency: text("currency").notNull(),
    network: text("network").notNull(),
    payAmount: numeric("pay_amount", { precision: 38, scale: 8 }).notNull(),
    depositAddress: text("deposit_address").notNull(),
    status: paymentOrderStatusEnum("status").default("pending").notNull(),
    contributionId: text("contribution_id").references(() => contributions.id, { onDelete: "set null" }),
    txHash: text("tx_hash"),
    // "admin" when confirmed in /admin; later a provider name for webhooks.
    confirmedBy: text("confirmed_by"),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  },
  (t) => [index("payment_order_user_idx").on(t.userId), index("payment_order_status_idx").on(t.status)],
);

/* ============================================================
   ADMIN AUDIT
   Every admin action is recorded with who did it and why.
   ============================================================ */

export const adminActions = pgTable(
  "admin_action",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    // "admin" for the env-configured admin, "system" for automatic events.
    actor: text("actor").notNull().default("admin"),
    action: text("action").notNull(),
    targetUserId: text("target_user_id").references(() => users.id, { onDelete: "set null" }),
    amountUsd: numeric("amount_usd", { precision: 20, scale: 2 }),
    reason: text("reason"),
    details: jsonb("details").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("admin_action_created_idx").on(t.createdAt)],
);

export { sql };

/**
 * Receiving wallet addresses shown to buyers, managed in /admin/wallets.
 * One row per currency + network. A disabled row is never offered.
 */
export const payAddresses = pgTable(
  "pay_address",
  {
    currency: text("currency").notNull(),
    network: text("network").notNull(),
    address: text("address").notNull(),
    enabled: boolean("enabled").notNull().default(true),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.currency, t.network] })],
);

/* ============================================================
   EMAIL CODES
   One-time 6-digit codes sent by email (verify email, reset password).
   Only a hash of the code is stored; attempts are capped.
   ============================================================ */

export const emailCodes = pgTable(
  "email_code",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    purpose: text("purpose").notNull(), // "verify" | "reset"
    email: text("email").notNull(),
    codeHash: text("code_hash").notNull(),
    attempts: integer("attempts").default(0).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("email_code_lookup_idx").on(t.email, t.purpose)],
);
