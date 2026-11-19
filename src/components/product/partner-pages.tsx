"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bot, Check, ChevronLeft, ChevronRight, Crown, Flame, Gem, ShoppingBasket, Star, Users, VolumeX, Zap } from "lucide-react";

import { RefImage } from "@/components/ref-image";
import { Reveal } from "@/components/motion/reveal";
import { CountUp } from "@/components/motion/count-up";
import { MediaCarousel, PGUTTER, type MediaCard } from "@/components/product/kit";
import {
  FeatureFilm,
  GrowthPanel,
  H3,
  MarketChart,
  PartnerCommunity,
  PartnerRoadmap,
  PartnerSaleRow,
  PartnerTitleBar,
  PSECTION,
  StatRow,
  TokenUtility,
  Tokenomics,
  Y,
} from "@/components/product/partner-kit";
import type { AssetKey } from "@/content/assets";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const ALL = ["telegram", "instagram", "facebook", "x", "discord", "web"] as const;
const media = (prefix: string, items: Array<[string, string]>): MediaCard[] =>
  items.map(([date, title], i) => ({ date, title, image: `${prefix}-media-${i}` as AssetKey }));

/* ================================================================== */
/* JGGL                                                               */
/* ================================================================== */

export function JgglPage() {
  return (
    <div className="pb-4">
      <PartnerTitleBar slug="jggl" name="JGGL" gradient="linear-gradient(135deg,#ff7a1f,#ff3d17)" socials={[...ALL]} intro="Explore JGGL and learn how to access $JGGL through the ATQM ecosystem." />
      <PartnerSaleRow symbol="JGGL" />
      <FeatureFilm
        image="jggl-feature"
        title={
          <>
            The era of AI artists
            <br />
            has already begun
          </>
        }
        subtitle="Create music and discover AI artists on JGGL."
        person="Andi Akwa"
        role="Co-founder and CEO of JGGL"
      />

      <GrowthPanel
        title="Download updates"
        label="Downloads"
        total={233269}
        unit="downloads"
        change="0.23%"
        chartFirst
        rows={[
          ["Nov 9", 533, "0.23%"],
          ["Nov 8", 625, "0.27%"],
          ["Nov 7", 617, "0.27%"],
          ["Nov 6", 566, "0.25%"],
          ["Nov 5", 588, "0.26%"],
        ]}
      />
      <GrowthPanel
        title="User updates"
        label="Users"
        total={40216}
        unit="users"
        change="0.30%"
        note="User data is shown starting July 26, when in-app analytics was introduced. Data from June 28 through July 26 cannot be displayed."
        rows={[
          ["Nov 9", 122, "0.30%"],
          ["Nov 8", 137, "0.34%"],
          ["Nov 7", 154, "0.39%"],
          ["Nov 6", 127, "0.32%"],
          ["Nov 5", 134, "0.34%"],
        ]}
      />

      <section className={PSECTION}>
        <Reveal>
          <h2 className={H3}>Live Product. Live Growth.</h2>
        </Reveal>
        <div className="mt-6">
          <StatRow
            items={[
              ["Invested in JGGL", <CountUp key="a" to={20} prefix="$" suffix="M+" />],
              ["Users discovered JGGL", <CountUp key="b" to={11} suffix="M+" />],
              ["Users registered and generated a track", <CountUp key="c" to={110} suffix="K+" />],
              ["Active users in JGGL", <CountUp key="d" to={46} suffix="K+" />],
            ]}
          />
        </div>
        <div className="mt-1.5 grid gap-1.5 lg:grid-cols-2">
          <Reveal className="relative min-h-[460px] overflow-hidden rounded-lg">
            <RefImage k="jggl-results" tone="dark" className="absolute inset-0" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-24">
              <p className="text-[clamp(22px,1.6vw,30px)] leading-[1.2] text-white">
                We&apos;ve already achieved
                <br />
                tremendous results
              </p>
              <a href="#" className="mt-5 inline-flex h-10 items-center rounded-md border border-white/15 bg-white/5 px-5 text-[14px] text-white backdrop-blur">
                JGGL ecosystem deck
              </a>
            </div>
          </Reveal>
          <div className="grid gap-1.5">
            <MosaicTile image="jggl-social" title={<>The social network<br />of your life’s soundtracks</>} />
            <MosaicTile image="jggl-headed" title="Where are we headed?" />
          </div>
        </div>
      </section>

      <PartnerRoadmap
        counter="2 / 5"
        phases={[
          { when: "Q2–Q3 2024", status: "Done", items: ["Kickoff", "Proprietary AI R&D", "App baseline assembled", "Promo plan"] },
          { when: "Q4 2024 – Q1 2025", status: "Done", items: ["App baseline ready", "Closed tests", "Marketplace concept & specs", "Promo campaign live"] },
          { when: "Q2–Q3 2025", status: "In progress", items: ["New AI artists onboarded", "Distribution expanded", "Marketplace v0.8 → v0.9 (pre-release)"] },
          { when: "Q4 2025 – Q1 2026", status: "Next", items: ["JGGL Marketplace v1.0 public launch", "Product tracks kickoff", "IMBA Music formalized as AI-artist growth hub", "AI roadmap"] },
          { when: "Q2–Q3 2026", status: "Planned", items: ["Regional expansion", "IMBA Music scale-up", "Buddy & Arena public versions", "AI roadmap: v2.0 major", "Vesting start", "Early buyers (purchased before 19 January 2026)", "Buyers from 19 January 2026 onward — cliff ends 23 July 2026"] },
        ]}
      />

      <TokenUtility
        title="JGGL Token"
        slug="jggl"
        cta="View token strategy"
        items={[
          { icon: <ShoppingBasket className="size-3.5" />, title: "Marketplace", body: "Lend or sell artists and assets. Promote to earn more" },
          { icon: <Star className="size-3.5 fill-current" />, title: "Subscriptions", body: "Unlock premium tools for digital creation with $JGGL" },
          { icon: <Users className="size-3.5" />, title: "Governance", body: "Vote on artists and labels. Shape the future with $JGGL" },
          { icon: <Zap className="size-3.5" />, title: "AI Computation", body: "Pay-per-call model. Use $JGGL as digital gas to access premium AI models" },
          { icon: <Bot className="size-3.5" />, title: "Model Marketplace", body: "Train and publish your LoRA models. Earn $JGGL every time they're used" },
          { icon: <Gem className="size-3.5" />, title: "Creator Rewards", body: "70% of each transaction goes to creators. Powering AI-native monetization" },
        ]}
      />

      <Artists />

      <MarketChart symbol="JGGL" price={1.462} change={-14} low={1.35} high={1.7} />
      <Tokenomics
        slug="jggl"
        gradient="linear-gradient(135deg,#ff7a1f,#ff3d17)"
        title="1B $JGGL"
        total="1,000,000,000"
        bars={[
          [36.0, "Contributors and Foundation"],
          [27.4, "Purchasers and advisors"],
          [20.0, "Community Growth Fund"],
          [10.0, "DEX and CEX Liquidity"],
          [6.6, "LP Incentives"],
        ]}
      />
      <PartnerCommunity socials={["instagram", "facebook", "x", "discord"]} />
      <MediaCarousel
        items={media("jggl", [
          ["Aug 24, 2026", "JGGL — True Stories | Episode 9"],
          ["Aug 20, 2026", "JGGL — True Stories | Episode 8"],
          ["Aug 11, 2026", "JGGL — True Stories | Episode 7"],
          ["Aug 11, 2026", "THE JGGL MOVIE — FIRST TRAILER"],
        ])}
      />
    </div>
  );
}

function MosaicTile({ image, title }: { image: AssetKey; title: React.ReactNode }) {
  return (
    <Reveal className="relative min-h-[227px] overflow-hidden rounded-lg">
      <RefImage k={image} tone="dark" className="absolute inset-0" />
      <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-16 text-[clamp(22px,1.6vw,30px)] leading-[1.2] text-white">{title}</p>
    </Reveal>
  );
}

function Artists() {
  const list = ["Ylla (Ireland)", "Polaris (UK)", "Kayla (Los Angeles, USA)", "Aliya (Kazakhstan)", "Jasper Yen (India)"];
  const [page, setPage] = useState(0);
  return (
    <section className="mt-[clamp(60px,7vw,130px)]">
      <Reveal className={PGUTTER}>
        <h2 className={H3}>Meet Our Artists</h2>
      </Reveal>
      <div className="mt-6 overflow-hidden px-[clamp(4px,0.3vw,6px)]">
        <motion.div className="flex gap-1.5" animate={{ x: `-${page * 20}%` }} transition={{ duration: 0.6, ease: EASE }}>
          {list.map((a, i) => (
            <div key={a} className="w-[calc(20%-5px)] min-w-[200px] shrink-0 rounded-lg bg-white p-0.5">
              <RefImage k={`jggl-artist-${i}` as AssetKey} tone="dark" className="aspect-[0.82] rounded-md" />
              <p className="px-3 py-4 text-[clamp(12px,0.75vw,14px)] text-[#252629]">{a}</p>
            </div>
          ))}
        </motion.div>
      </div>
      <div className="mt-4 flex justify-center gap-1.5">
        {[0, 1].map((p) => (
          <button key={p} type="button" onClick={() => setPage(p)} aria-label={`Page ${p + 1}`} className={cn("h-1.5 rounded-full transition-all", page === p ? "w-4 bg-[#f4cf03]" : "w-1.5 bg-[#c4c6cb]")} />
        ))}
      </div>
    </section>
  );
}

/* ================================================================== */
/* ATLA                                                               */
/* ================================================================== */

export function AtletaPage() {
  return (
    <div className="pb-4">
      <PartnerTitleBar slug="atleta" name="ATLA" gradient="linear-gradient(135deg,#5866ff,#2231d3)" socials={[...ALL]} intro="Built for Champions. Powered by ATLA." />
      <PartnerSaleRow symbol="ATLA" explore="Explore Atleta" />

      <section className={PSECTION}>
        <Reveal className="grid items-end gap-6 md:grid-cols-2">
          <h2 className={H3}>Why ATLA?</h2>
          <p className="text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">ATLA is the native token of the Atleta Network and the utility token of the Blockchain Sports platform.</p>
        </Reveal>
        <div className="mt-10 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
          {["Trade digital footballers in Arena", "Participate in tournaments and events", "Stake and earn rewards", "Atleta Network DeFi"].map((t, i) => (
            <Reveal key={t} delay={i * 0.05} className="group flex min-h-[290px] flex-col overflow-hidden rounded-lg bg-white p-4">
              <RefImage k={`atleta-why-${i}` as AssetKey} tone="light" className="-mx-4 -mt-4 mb-4 flex-1 bg-white transition-transform duration-700 group-hover:scale-105" />
              <p className="text-[clamp(15px,0.95vw,18px)] leading-[1.3] text-[#252629]">{t}</p>
              <a href="#" className="mt-4 flex h-10 items-center justify-center gap-1 rounded-md bg-[#f6f7f9] text-[clamp(12px,0.75vw,14px)] text-[#252629]">
                Read more <ChevronRight className="size-3.5" />
              </a>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-1.5 grid items-center gap-6 rounded-lg bg-white p-1.5 md:grid-cols-[232px_1fr]">
          <RefImage k="atleta-own-assets" tone="light" className="aspect-[1.28] rounded-md" />
          <div className="p-4">
            <p className="text-[clamp(22px,1.6vw,30px)] text-[#252629]">Own your assets</p>
            <p className="mt-3 max-w-[620px] text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">
              All transactions with digital footballers are conducted exclusively with ATLA tokens. Thanks to the decentralized model, every player can truly own their assets.
            </p>
          </div>
        </Reveal>
      </section>

      <section className={PSECTION}>
        <Reveal className="grid items-end gap-6 md:grid-cols-2">
          <h2 className={H3}>
            Blockchain Sports —
            <br />
            <span className={Y}>the new league</span> of digital football
          </h2>
          <p className="text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">Build a squad of digital footballers and compete in Blockchain Sports Arena.</p>
        </Reveal>
        <div className="mt-10 grid gap-1.5 md:grid-cols-3">
          {[
            ["Choose Your Players", "Browse the Arena and pick the footballers you believe in. Each one is a unique digital ID you can own."],
            ["Build Your Squad", "Purchase players and clubs with your $ATLA tokens and create a winning lineup. Your choices decide your potential rewards."],
            ["Compete & Earn", "Join tournaments and climb the leaderboards. When your players win — you get rewarded."],
          ].map(([t, b], i) => (
            <Reveal key={t} delay={i * 0.06} className="flex min-h-[172px] flex-col rounded-lg bg-white p-4">
              <span className="self-start rounded-full bg-[#f6f7f9] px-3 py-1.5 text-[clamp(12px,0.75vw,14px)] text-[#252629]">Step {i + 1}</span>
              <p className="mt-auto text-[clamp(15px,0.95vw,18px)] text-[#252629]">{t}</p>
              <p className="mt-1.5 text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">{b}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mt-[clamp(60px,7vw,130px)] px-[clamp(4px,0.3vw,6px)]">
        <Reveal className="relative overflow-hidden rounded-lg bg-[#1f1f21]">
          <RefImage k="atleta-arena" tone="dark" className="aspect-[2.25] w-full" video />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-7">
            <p className="max-w-[640px] text-[clamp(20px,1.6vw,30px)] leading-[1.25] text-white">Interact with your favorite clubs and support them with direct donations through the platform</p>
            <a href="#" className="inline-flex h-10 items-center rounded-md border border-white/10 bg-white/5 px-4 text-[14px] text-white">
              Explore ARENA
            </a>
          </div>
        </Reveal>
      </section>

      <MarketChart symbol="ATLA" price={73.816} change={-12} low={68} high={84} accentWords={["$ATLA is", "already trading", "on the open market"]} />
      <Tokenomics
        slug="atleta"
        gradient="linear-gradient(135deg,#5866ff,#2231d3)"
        title="3B $ATLA"
        total="3,000,000,000"
        bars={[
          [29.79, "Purchasers and advisors"],
          [21.38, "Community Growth Fund"],
          [19.53, "Contributors and Foundation"],
          [17.0, "LP Incentives"],
          [12.3, "DEX and CEX Liquidity"],
        ]}
      />
      <PartnerRoadmap
        counter="3 / 3"
        phases={[
          { when: "Q2–Q3 2024", status: "Done", items: ["Digital Athletes Marketplace Launch", "Atleta Airdrop campaign", "Atleta Portfolio Manager Launch", "Staking Program for Vesting Tokens"] },
          { when: "Q4 2024 – Q1 2025", status: "Done", items: ["iAI Agents Launch", "Validators Node Program Launch", "Listing of $ATLA on Tier-1 exchanges (Gate, KuCoin)", "Launch of the Mainnet for data storage layer"] },
          { when: "Q2–Q3 2025", status: "Done", items: ["Full decentralization of governance", "Cross-chain bridge implementation", "Mobile app launch for iOS and Android", "Partnership announcements with major sports leagues"] },
        ]}
      />
      <PartnerCommunity socials={["instagram", "facebook", "x", "discord"]} />
      <MediaCarousel
        items={media("atleta", [
          ["Aug 3, 2026", "Six months on: Arena has a new home — and a working global…"],
          ["Jul 20, 2026", "How the ATOM Ecosystem Works"],
          ["Jul 20, 2026", "Blockchain Sports Arena — update"],
          ["Jun 25, 2026", "The Future of Football is Being Built Right Now"],
        ])}
      />
    </div>
  );
}

/* ================================================================== */
/* ARTEKI                                                             */
/* ================================================================== */

const HEROES = [
  ["Remy", "They say he knows more than he lets on. Behind that gentle smile and calm gaze hides something he prefers to keep silent about. Those who stayed near him long enough noticed: sometimes he stares right through people — as if he sees what others cannot."],
  ["The Dragon", "Ancient and patient, it has watched the marsh for longer than anyone remembers."],
  ["Elder", "Keeper of the old stories, and the first to notice when the veil begins to thin."],
  ["Mia", "Curious and brave, she follows every clue the attic gives her."],
  ["The Spirit", "Neither friend nor foe — yet."],
  ["Leo", "Remy’s closest friend, quick to laugh and quicker to act."],
  ["Sam", "The youngest of the group, who sees what grown-ups have forgotten."],
] as const;

export function ArtekiPage() {
  const [hero, setHero] = useState(0);
  const [reveal, setReveal] = useState(false);
  return (
    <div className="pb-4">
      <PartnerTitleBar slug="arteki" name="ARTEKI" gradient="linear-gradient(135deg,#6fd8ff,#36bdf0)" socials={["telegram", "instagram", "facebook", "web"]} intro="Explore Arteki’s animated films and production plans." />
      <PartnerSaleRow symbol="TEKI" explore="Explore Arteki" />

      <section className={cn("mt-[clamp(50px,5vw,96px)] text-center", PGUTTER)}>
        <Reveal>
          <h2 className="text-[clamp(22px,1.9vw,36px)] text-[#7b7e85]">Arteki develops animated films with AI-assisted production tools.</h2>
          <p className="mt-3 text-[clamp(12px,0.75vw,14px)] text-[#252629]">Explore the films and their previous participation offers.</p>
        </Reveal>
      </section>

      <section className={cn("mt-10", PGUTTER)}>
        <Reveal className="flex items-end justify-between">
          <h2 className={H3}>Marsh Legends</h2>
          <span className="text-[clamp(14px,1vw,19px)] text-[#7b7e85]">(Fantasy / Adventure, 2026)</span>
        </Reveal>
      </section>
      <section className="mt-4 px-[clamp(4px,0.3vw,6px)]">
        <Reveal className="relative overflow-hidden rounded-lg bg-black">
          <RefImage k="arteki-film" tone="dark" className="aspect-[1.78] w-full" video label="Marsh Legends trailer" />
          <span className="absolute right-5 bottom-5 flex size-10 items-center justify-center rounded-full bg-white">
            <VolumeX className="size-4" />
          </span>
        </Reveal>
      </section>
      <section className={cn("mt-1.5 space-y-1.5", PGUTTER)}>
        <Reveal className="flex items-center justify-between rounded-lg bg-white px-4 py-7">
          <span className="rounded-full bg-[#f6f7f9] px-3 py-1.5 text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">Coming soon</span>
          <span className="text-[clamp(14px,1vw,19px)] text-[#7b7e85]">Ages 3+ / Fantasy / 1h 30m</span>
        </Reveal>
        <Reveal className="rounded-lg bg-white px-[clamp(20px,9vw,170px)] py-10 text-center">
          <motion.div
            onViewportEnter={() => setReveal(true)}
            viewport={{ once: true, margin: "-120px" }}
            className="space-y-5 text-[clamp(14px,0.95vw,18px)] leading-[1.6]"
          >
            {[
              "Marsh Legends is a planned fantasy universe spanning six animated features and an anthology series.",
              "The first four films follow heroes from different eras as they face mythical creatures and create powerful artifacts.",
              "In the series, children discover these stories in an attic. Those children become the central characters of the final two films, when ancient evil emerges in the modern world.",
            ].map((p, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0.12, filter: "blur(5px)" }}
                animate={reveal ? { opacity: 1, filter: "blur(0px)" } : undefined}
                transition={{ duration: 1.1, delay: i * 0.35, ease: EASE }}
                className="text-[#252629]"
              >
                {p}
              </motion.p>
            ))}
          </motion.div>
        </Reveal>
      </section>

      <section className={PSECTION}>
        <StatRow
          items={[
            ["AI-Assisted Production Speed", <CountUp key="a" to={3.5} decimals={1} suffix="x" />],
            ["Render Cost Reduction", <CountUp key="b" to={60} suffix="%" />],
            ["Pre-Launch Audience Reach", <CountUp key="c" to={12} suffix="M" />],
            ["Distribution Territories", <CountUp key="d" to={40} />],
          ]}
        />
      </section>

      <section className={PSECTION}>
        <Reveal>
          <h2 className={H3}>An animated universe built with AI. Scaled for global audiences</h2>
        </Reveal>
        <Reveal className="mt-6 rounded-lg bg-white p-4">
          <div className="flex justify-between text-[clamp(12px,0.75vw,14px)]">
            <span className="text-[#7b7e85]">Animation market context</span>
            <span className="text-[clamp(14px,1vw,19px)] text-[#252629]">Total: $225B</span>
          </div>
          <div className="mt-4 grid h-[330px] grid-cols-3 items-end gap-1.5">
            {[
              ["$1.8B", "Box Office Receipts: Toy Story", 100],
              ["$1.8B", "Box Office: Ice Age", 85],
              ["$0.91B", "Box Office Receipts: The Lion King", 50],
            ].map(([v, l, h], i) => (
              <motion.div
                key={l as string}
                className="flex flex-col justify-between rounded-md bg-[#f6f7f9] bg-[radial-gradient(#e3e5e8_0.8px,transparent_0.8px)] [background-size:6px_6px] p-4"
                initial={{ height: "20%" }}
                whileInView={{ height: `${h}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: i * 0.1, ease: EASE }}
              >
                <span className="text-[clamp(20px,1.5vw,28px)] text-[#252629]">{v as string}</span>
                <span className="text-[clamp(12px,0.75vw,14px)] text-[#252629]">{l as string}</span>
              </motion.div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className={PSECTION}>
        <Reveal>
          <h2 className={H3}>Heroes</h2>
        </Reveal>
        <Reveal className="mt-6 grid gap-6 rounded-lg bg-white p-1.5 lg:grid-cols-2">
          <div className="relative min-w-0 rounded-md bg-[#f6f7f9] p-4 pb-3 sm:p-6 sm:pb-3">
            <AnimatePresence mode="wait">
              <motion.div key={hero} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.35 }}>
                <RefImage k={`arteki-hero-${hero}` as AssetKey} tone="light" className="mx-auto aspect-[0.8] w-[60%] bg-transparent" imgClassName="object-contain" label={HEROES[hero][0]} />
              </motion.div>
            </AnimatePresence>
            <button type="button" onClick={() => setHero((h) => (h + HEROES.length - 1) % HEROES.length)} aria-label="Previous hero" className="absolute top-1/2 left-4 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white">
              <ChevronLeft className="size-4" />
            </button>
            <button type="button" onClick={() => setHero((h) => (h + 1) % HEROES.length)} aria-label="Next hero" className="absolute top-1/2 right-4 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white">
              <ChevronRight className="size-4" />
            </button>
            <div className="mt-3 flex gap-1 overflow-x-auto pb-1 sm:justify-center">
              {HEROES.map((h, i) => (
                <button key={h[0]} type="button" onClick={() => setHero(i)} aria-label={h[0]} className={cn("size-12 shrink-0 overflow-hidden rounded-md transition-colors sm:size-14", hero === i ? "bg-[#f4cf03]" : "bg-white")}>
                  <RefImage k={`arteki-hero-${i}` as AssetKey} tone="light" className="size-full bg-transparent" imgClassName="object-contain" />
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col p-4">
            <AnimatePresence mode="wait">
              <motion.div key={hero} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex h-full flex-col">
                <p className="text-[clamp(24px,1.6vw,30px)] text-[#252629]">{HEROES[hero][0]}</p>
                <p className="mt-auto text-[clamp(12px,0.75vw,14px)] leading-[1.5] text-[#7b7e85]">{HEROES[hero][1]}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </Reveal>
      </section>

      <section className={PSECTION}>
        <Reveal className="grid items-end gap-6 md:grid-cols-2">
          <h2 className={H3}>Arteki film projects</h2>
          <p className="text-right text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">Explore the films and their previous participation offers.</p>
        </Reveal>
        <div className="mt-10 space-y-1.5">
          <Banner image="arteki-banner-marsh" title="Marsh Legends" sub="The veil between worlds is breaking" />
          {[
            ["Starter", "$580", ["100 TPC included", "100 TPC per $1,000"]],
            ["Basic", "$2,900", ["540 TPC included", "108 TPC per $1,000 (+8%)"]],
            ["Advanced", "$5,799", ["1,120 TPC included", "112 TPC per $1,000 (+12%)"]],
          ].map(([name, price, feats], i) => (
            <Reveal key={name as string} delay={i * 0.05} className="flex flex-wrap items-center gap-4 rounded-lg bg-white p-1">
              <RefImage k="arteki-pack" tone="light" className="size-[100px] rounded-md" imgClassName="object-contain" />
              <div className="flex-1">
                <p className="text-[clamp(22px,1.6vw,30px)] text-[#252629]">
                  {name as string} <span className={Y}>{price as string}</span>
                </p>
                <p className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-[clamp(12px,0.75vw,13px)] text-[#252629]">
                  {[...(feats as string[]), "Ownership interest", "Digital ID certificate"].map((f) => (
                    <span key={f} className="flex items-center gap-1.5">
                      <Check className="size-3.5 text-[#f4cf03]" /> {f}
                    </span>
                  ))}
                </p>
              </div>
              <ClosedPill className="mr-4" />
            </Reveal>
          ))}
          <Banner image="arteki-banner-teki" title="$Teki Token" sub="Your key to the Arteki universe" dark />
        </div>
      </section>

      <PartnerCommunity socials={["instagram", "facebook"]} />
      <MediaCarousel
        items={media("arteki", [
          ["Aug 11, 2026", "Arteki’s new office is ready, and the team have moved in"],
          ["Jul 30, 2026", "The House Spirits trailer is live"],
          ["Jul 20, 2026", "How the ATOM Ecosystem Works"],
          ["Jun 24, 2026", "Brad & Brock | Inside Arteki — The Tech Behind The Animation"],
        ])}
      />
    </div>
  );
}

function Banner({ image, title, sub, dark }: { image: AssetKey; title: string; sub: string; dark?: boolean }) {
  return (
    <Reveal className={cn("relative flex min-h-[92px] items-center justify-between overflow-hidden rounded-lg px-6 py-4", dark ? "bg-[#14151a]" : "bg-[#2a2e33]")}>
      <RefImage k={image} tone="dark" className="absolute inset-0 opacity-80" />
      <div className="relative">
        <p className="text-[clamp(22px,1.6vw,30px)] text-white">{title}</p>
        <p className="mt-1 text-[clamp(12px,0.75vw,14px)] text-white/70">{sub}</p>
      </div>
      <ClosedPill className="relative" />
    </Reveal>
  );
}

function ClosedPill({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex h-10 items-center gap-2 rounded-md bg-[#f6f7f9] px-5 text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]", className)}>
      Closed <ShoppingBasket className="size-4 fill-[#7b7e85]" />
    </span>
  );
}

/* ================================================================== */
/* IMBA                                                               */
/* ================================================================== */

export function ImbaPage() {
  return (
    <div className="pb-4">
      <PartnerTitleBar slug="imba" name="IMBA" gradient="linear-gradient(135deg,#ff4f86,#d9174f)" socials={[...ALL]} intro="Find First. Own First. Be IMBA." />
      <PartnerSaleRow symbol="IMBA" explore="Explore IMBA" />
      <FeatureFilm
        image="imba-feature"
        tone="red"
        title={
          <>
            The next hit is already
            <br />
            playing. You just don’t know
            <br />
            it yet.
          </>
        }
        subtitle="Discover tracks and explore their Digital Cards on IMBA."
        person="Andi Akwa"
        role="Co-founder and CEO of IMBA"
      />

      <section className={PSECTION}>
        <Reveal>
          <h2 className={H3}>The market for the music that moves you next.</h2>
        </Reveal>
        <div className="mt-6 grid gap-1.5 lg:grid-cols-[2fr_1fr_1fr]">
          {[
            ["Fans buy in. Tracks light up.", "Every Digital Card is settled in $IMBA. Each new fan who joins the platform locks demand into the token at the moment of purchase."],
            ["Artists rise. Cards climb.", "As a track gains streams, its Card accrues $IMBA rewards for the people who found it first."],
            ["Supply stays fixed.", "Buybacks from platform revenue are burned, so growth works against a fixed 700M supply."],
          ].map(([t, b], i) => (
            <Reveal key={t} delay={i * 0.08} className="flex flex-col overflow-hidden rounded-lg bg-white">
              <div className={cn("p-5", i > 0 && "opacity-20 transition-opacity duration-500 hover:opacity-100")}>
                <p className="text-[clamp(15px,0.95vw,18px)] text-[#252629]">{t}</p>
                <p className="mt-2 text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">{b}</p>
              </div>
              <div className="relative mt-auto">
                <RefImage k={`imba-market-${i}` as AssetKey} tone={i === 0 ? "red" : "dark"} className={cn("aspect-[1.17]", i > 0 && "grayscale")} />
                {i === 0 && <span className="absolute top-[18%] left-1/2 -translate-x-1/2 text-[clamp(50px,4.6vw,88px)] font-thin text-white/90">01</span>}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <PartnerRoadmap
        counter="2 / 3"
        phases={[
          { when: "Q1 2026", status: "Done", items: ["IMBA Tokenomics finalized — 700M fixed supply, ERC-20 on Ethereum L1", "Whitepaper v1.0 published", "Smart contract audits with two independent firms", "Foundational Council assembled (5-of-7 multisig)", "Streaming oracle architecture locked"] },
          { when: "Q2 2026", status: "Done", items: ["IMBA Token TGE executed on Ethereum mainnet", "Track Registry, Track Card NFT, Round and Rewards Claim contracts deployed", "IMBA Music Platform MVP live (track browse, artist pages, wallet connect, dashboard)", "First anchor cohort of artists onboarded under per-artist digital contracts"] },
          { when: "Q3 2026", status: "Soon", items: ["Second anchor cohort of artists onboarded", "Public artist application flow opens (still curated by IMBA)", "Per-track analytics for Card holders in the dashboard", "Streaming Oracle Charter v2 with multi-source aggregation rules"] },
        ]}
      />
      <TokenUtility
        title="IMBA Token"
        slug="imba"
        items={[
          { title: "How IMBA is used", body: "Digital Cards are paid for in IMBA. The token is also used for governance." },
          { title: "Governance", body: "Vote on platform parameters. Voting power scales with stake amount and remaining lock duration." },
          { icon: <Flame className="size-3.5" />, title: "Buyback & Burn", body: "Treasury programmatically buys $IMBA on the open market and burns it. Fixed 700M supply, deflationary by design." },
          { title: "Streaming Rewards", body: "Each Card accrues $IMBA continuously, based on the streams of its track. Claimable after a one-year lock." },
          { title: "Marketplace (Phase 3)", body: "Trade Cards after their Round sells out. Secondary-market fees settled in $IMBA." },
          { icon: <Crown className="size-3.5" />, title: "Priority Access", body: "Stake $IMBA for early seats in upcoming Rounds and exclusive drops. Tier scales with lock duration." },
        ]}
      />
      <Tokenomics
        slug="imba"
        gradient="linear-gradient(135deg,#ff4f86,#d9174f)"
        title="700 million IMBA"
        bars={[
          [42.4, "Purchasers and advisors"],
          [30.0, "Contributors and Foundation"],
          [15.4, "Community Growth Fund"],
          [8.0, "DEX and CEX liquidity"],
          [4.2, "LP Incentives"],
        ]}
      />
      <PartnerCommunity socials={["instagram", "facebook", "x", "discord"]} />
      <MediaCarousel
        items={media("imba", [
          ["Jul 20, 2026", "How the ATOM Ecosystem Works"],
          ["Jul 2, 2026", "IMBA Music | The Full Story — Podcast from Minsk"],
          ["Jun 1, 2026", "Joe Lynn Turner. In our studio."],
          ["Jun 1, 2026", "The music industry was never built for you. IMBA was."],
        ])}
      />
    </div>
  );
}

export { Link };
