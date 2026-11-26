"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ChevronDown, Code2, Coins, Lightbulb, Megaphone } from "lucide-react";

import { RefImage } from "@/components/ref-image";
import { Reveal } from "@/components/motion/reveal";
import { Accent, ExploreTile, H2, Heading, IntroRow, MediaCarousel, PGUTTER, ProductHero, SaleCompletedRow, type MediaCard } from "@/components/product/kit";
import { CommunityGrid, NoteStrip } from "@/components/product/blocks";
import { cn } from "@/lib/utils";

const SECTION = cn("mt-[clamp(60px,7vw,130px)]", PGUTTER);
const EASE = [0.22, 1, 0.36, 1] as const;
const MAGENTA = "#e8359a";

export function MobilePage({ media }: { media: MediaCard[] }) {
  return (
    <div className="pb-4">
      <ProductHero image="hero-mobile" tone="red" logoSlug="atqm" logo="logo-atqm" name="ATQM MOBILE" status="Purchases are closed" socials={[]} />
      <IntroRow lead="Mobile apps for everyday tasks" aside={<>The team develops and tests consumer apps.<br />Explore the portfolio below.</>} />
      <SaleCompletedRow
        accent={MAGENTA}
        accentFg="#fff"
        symbol="MOBILE"
        exploreTitle="Explore ATQM MOBILE"
        migrate={false}
        saleText="The ATQM MOBILE token sale is now closed and the fundraising round has been successfully completed."
        wash="radial-gradient(60% 90% at 0% 0%, #fde1ef 0%, #fff 70%)"
      />

      <Stages />

      {/* Apps */}
      <section className={SECTION}>
        <Heading
          title={<Accent>Apps</Accent>}
          lead="Four everyday apps, already in people’s hands. Figures shown are illustrative - real, current numbers are shared on the call and in the one-page overview."
        />
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          {(
            [
              ["mobile-toontoon", "ToonToon"],
              ["mobile-atomus", "Atomus"],
              ["mobile-vertoon", "Vertoon"],
              ["mobile-orbit-pc", "Orbit PC"],
            ] as const
          ).map(([k, name]) => (
            <Reveal key={name} className="group relative aspect-[1.05] overflow-hidden rounded-lg bg-gradient-to-b from-white via-[#fbe3f0] to-[#f4b7d6]">
              <RefImage k={k} tone="light" className="absolute inset-0 bg-transparent" imgClassName="object-contain object-bottom" />
              <span className="absolute top-[2.5%] left-1/2 flex -translate-x-1/2 gap-1.5">
                <span className="h-0.5 w-7 rounded-full bg-[var(--pa)]" />
                <span className="h-0.5 w-7 rounded-full bg-[#eceef1]" />
              </span>
              <Link href="#" className="absolute top-[2.5%] right-[2.5%] inline-flex h-10 items-center gap-2 rounded-md bg-[#f6f7f9]/90 px-3 text-[clamp(12px,0.75vw,14px)] text-[#252629]">
                Explore <ArrowUpRight className="size-3.5" />
              </Link>
              <span className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/35 to-transparent" />
              <span className="absolute bottom-[4%] left-[3.5%] flex items-center gap-3 text-[clamp(20px,1.6vw,30px)] text-white">
                <span className="size-8 rounded-md bg-white" />
                {name}
              </span>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-2 flex items-center gap-4 rounded-xl bg-[#f8e6f0] px-4 py-4">
          <span className="flex size-8 items-center justify-center rounded-md bg-white text-[var(--pa)]">🔥</span>
          <div>
            <p className="text-[clamp(15px,0.95vw,18px)] text-[#252629] uppercase">
              And <Accent>~50</Accent> more apps coming in the next 12 months
            </p>
            <p className="mt-1 text-[clamp(12px,0.7vw,13px)] text-[#252629]">one new launch roughly every week - these spots are waiting</p>
          </div>
        </Reveal>
      </section>

      {/* How an app gets made */}
      <section className={SECTION}>
        <Reveal className="rounded-xl bg-white p-6">
          <h2 className={cn(H2, "text-[var(--pa)]")}>How an app gets made here</h2>
          <p className="mt-3 text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">Four steps, run the same way every time — and the number that decides each one.</p>
        </Reveal>
        <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [Lightbulb, "Research", "50 tries a year", "We only build where money already flows — a real need with paying users, not a category we wish existed."],
            [Code2, "Development", "2 weeks to the stores", "Today’s AI tooling does the heavy lifting, and our people make every decision along the way."],
            [Megaphone, "Marketing", "$4,000 cap on every app", "If an app has not paid for itself by month two, the spending stops — no exceptions, no favourites."],
            [Coins, "Money", "Revenue model", "Revenue from advertising and subscriptions funds further development."],
          ].map(([Icon, k, t, b], i) => {
            const I = Icon as typeof Lightbulb;
            return (
              <div key={k as string}>
                <motion.div
                  className="h-2 origin-left rounded-sm bg-[repeating-linear-gradient(-55deg,#c4c6cb_0_4px,#dfe1e4_4px_8px)]"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: i * 0.15, ease: EASE }}
                />
                <Reveal delay={i * 0.08} className="mt-2 flex min-h-[280px] flex-col rounded-xl bg-white p-4">
                  <span className="flex size-8 items-center justify-center rounded-md bg-[#f6f7f9]">
                    <I className="size-4 text-[#252629]" />
                  </span>
                  <p className="mt-auto text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">{k as string}</p>
                  <p className="mt-2 text-[clamp(15px,0.95vw,18px)] text-[#252629]">{t as string}</p>
                  <p className="mt-2 text-[clamp(12px,0.7vw,13px)] leading-[1.45] text-[#7b7e85]">{b as string}</p>
                </Reveal>
              </div>
            );
          })}
        </div>
      </section>

      {/* Markets */}
      <section className={SECTION}>
        <Reveal className="rounded-xl bg-white p-1.5">
          <div className="grid gap-6 p-5 md:grid-cols-[1.6fr_1fr]">
            <h2 className={H2}>Examples from the mobile app and gaming markets</h2>
            <p className="text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">
              Everyday apps are one of the largest consumer markets in the world — bigger than movies, music and books combined. Four companies already make billions doing exactly this, publicly, with audited numbers.
            </p>
          </div>
          <div className="grid items-end gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["$1.8B", "AppLovin", 300, false],
              ["$0.98B", "Playtika", 272, true],
              ["$1B+", "Scopely", 244, false],
              ["$0.50B", "Bending Spoons", 216, true],
            ].map(([v, n, h, dark], i) => (
              <motion.div
                key={n as string}
                initial={{ height: 120, opacity: 0 }}
                whileInView={{ height: h as number, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, delay: i * 0.1, ease: EASE }}
                className="flex flex-col rounded-md bg-[#f6f7f9] p-4"
              >
                <div className="flex items-start justify-between">
                  <p className="text-[clamp(20px,1.5vw,28px)] text-[#252629]">{v as string}</p>
                  <span className="flex size-10 items-center justify-center rounded-md bg-[var(--pa)] text-white" style={{ background: MAGENTA }}>
                    <ArrowUpRight className="size-4" />
                  </span>
                </div>
                <p className="mt-auto flex items-center gap-3 text-[clamp(15px,0.95vw,18px)] text-[#252629]">
                  <span className={cn("size-8 rounded-md", dark ? "bg-[#252629]" : "bg-white")} />
                  {n as string}
                </p>
              </motion.div>
            ))}
          </div>
        </Reveal>
        <div className="mt-2 grid gap-2 md:grid-cols-2">
          <Reveal className="rounded-xl bg-white p-4">
            <p className="flex items-center gap-3 text-[clamp(15px,0.95vw,18px)] text-[#252629]">
              <span className="flex size-8 items-center justify-center rounded-md border border-[#eceef1] text-[9px] leading-[0.9] font-black">toon<br />toon</span>
              This portfolio
            </p>
            <p className="mt-6 text-[clamp(22px,1.5vw,28px)]" style={{ color: MAGENTA }}>2 apps</p>
            <p className="mt-1 text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">ToonToon, Vertoon, Atomus and Orbit PC, with roughly one new launch every week for the next year.</p>
          </Reveal>
          <Reveal delay={0.05} className="rounded-xl bg-white p-4">
            <p className="flex items-center gap-3 text-[clamp(15px,0.95vw,18px)] text-[#252629]">
              <span className="size-8 rounded-md border border-[#eceef1]" />
              Our target
            </p>
            <p className="mt-6 text-[clamp(22px,1.5vw,28px)]" style={{ color: MAGENTA }}>$42M</p>
            <p className="mt-1 text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">Next to a $567B market that is 0.02% — we do not need to beat anyone, just take an honest slice.</p>
          </Reveal>
        </div>
        <Reveal className="mt-2 rounded-xl bg-white px-5 py-5 text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">
          Sources: company filings and press reports, 2024–2026. Not affiliated — they are the scale this factory is built to reach. Targets are goals, not guarantees.
        </Reveal>
      </section>

      <Scenarios />

      {/* Pipeline */}
      <section className={SECTION}>
        <Reveal className="flex min-h-[280px] flex-col rounded-xl bg-white p-7">
          <h2 className="text-[clamp(24px,1.6vw,30px)] text-[#252629]">Explore the app pipeline</h2>
          <p className="mt-2 text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">
            The team is developing and testing further apps.
            <br />
            Browse the current portfolio below.
          </p>
          <Link href="#" className="mt-auto inline-flex h-10 w-[167px] items-center justify-center rounded-md text-[14px] text-white" style={{ background: MAGENTA }}>
            See the apps
          </Link>
        </Reveal>
      </section>

      <CommunityGrid caption="Join the Atom Quantum Vault community" />
      <MediaCarousel items={media} />
    </div>
  );
}

const STAGES = [
  ["01 - Idea", "Every app starts from a real, paying need. We check the market and the competition before a line of code is written."],
  ["02 - Build", "A focused first version ships to the stores in about two weeks, with AI tooling doing the heavy lifting."],
  ["03 - Test", "A small capped budget goes into ads and the numbers start reporting daily. Install cost, retention, revenue per user — all of it visible."],
  ["04 - Live", "Apps that pay for themselves keep their budget and get further development. The rest are stopped."],
];

function Stages() {
  const [open, setOpen] = useState(2);
  return (
    <section className={SECTION}>
      <Heading
        title={
          <>
            <Accent>From idea to the app</Accent>
            <br />
            <Accent>stores,</Accent> stage by stage
          </>
        }
        lead="Four stages, run in the same order on every app. Nothing here is a special case — this is the ordinary way through."
      />
      <div className="mt-6 grid gap-2 lg:grid-cols-2">
        <Reveal className="self-start overflow-hidden rounded-xl bg-white">
          {STAGES.map(([t, b], i) => {
            const isOpen = open === i;
            return (
              <div key={t} className={cn("border-b", isOpen ? "border-[var(--pa)]" : "border-[#eceef1] last:border-b-0")}>
                <button type="button" onClick={() => setOpen(i)} className="flex w-full items-center justify-between px-4 py-5 text-left">
                  <span className={cn("text-[clamp(15px,0.95vw,18px)]", isOpen ? "text-[#252629]" : "text-[#7b7e85]")}>{t}</span>
                  <ChevronDown className={cn("size-4 transition-transform", isOpen && "rotate-180")} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.p
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: EASE }}
                      className="overflow-hidden px-4 pb-5 text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]"
                    >
                      {b}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </Reveal>
        <Reveal delay={0.06} className="relative min-h-[320px] overflow-hidden rounded-xl bg-[#111]">
          <RefImage k="mobile-stage-phone" tone="dark" className="absolute inset-0" imgClassName="object-contain" label={STAGES[open][0]} />
        </Reveal>
      </div>
    </section>
  );
}

function Scenarios() {
  const [placed, setPlaced] = useState<"1m" | "100k">("1m");
  const k = placed === "1m" ? 1 : 0.1;
  const fmt = (v: number) => (v >= 1 ? `$${v.toFixed(2)}M` : `$${Math.round(v * 1000)}K`);
  const W = 1000;
  const H = 220;
  const atom = Array.from({ length: 37 }, (_, i) => 1 + Math.pow(i / 36, 1.7) * 2.0);
  const cons = Array.from({ length: 37 }, (_, i) => 1 + Math.pow(i / 36, 1.5) * 0.85);
  const toPath = (arr: number[]) => arr.map((v, i) => `${i ? "L" : "M"}${40 + (i / 36) * (W - 40)} ${H - ((v - 0.9) / 2.2) * H}`).join(" ");

  return (
    <section className={SECTION}>
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className={H2}>Illustrative three-year scenarios</h2>
          <p className="mt-3 text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">The same money, three years, side by side.</p>
        </div>
        <div className="relative flex rounded-lg bg-white p-1 text-[clamp(12px,0.75vw,14px)]">
          {(["1m", "100k"] as const).map((v) => (
            <button key={v} type="button" onClick={() => setPlaced(v)} className="relative z-10 rounded-md px-5 py-2 text-[#252629]">
              {placed === v && <motion.span layoutId="scenario" className="absolute inset-0 -z-10 rounded-md bg-[#eceef1]" />}
              {v === "1m" ? "$1M placed" : "$100k placed"}
            </button>
          ))}
        </div>
      </Reveal>
      <Reveal className="mt-6 rounded-xl bg-white p-4">
        <div className="flex flex-wrap justify-between gap-3 text-[clamp(12px,0.75vw,14px)]">
          <span className="text-[#b5b8bd]">Month 15</span>
          <span className="flex gap-5 text-[#252629]">
            <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full" style={{ background: MAGENTA }} />ATOM Mobile {fmt(1.37 * k)}</span>
            <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-[#1e7a3c]" />Conservative case {fmt(1.08 * k)}</span>
          </span>
        </div>
        <svg viewBox={`0 0 ${W} ${H + 30}`} className="mt-4 w-full overflow-visible" aria-hidden>
          <defs>
            <linearGradient id="sc-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={MAGENTA} stopOpacity=".2" />
              <stop offset="1" stopColor={MAGENTA} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[1, 2, 3].map((m) => (
            <text key={m} x="0" y={H - ((m - 0.9) / 2.2) * H + 4} fontSize="11" fill="#b5b8bd">
              ${m * (placed === "1m" ? 1 : 0.1)}M
            </text>
          ))}
          <path d={`${toPath(atom)} L${W} ${H} L40 ${H} Z`} fill="url(#sc-fill)" />
          <motion.path key={placed + "a"} d={toPath(atom)} stroke={MAGENTA} strokeWidth="1.5" fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, ease: EASE }} />
          <motion.path key={placed + "c"} d={toPath(cons)} stroke="#1e7a3c" strokeWidth="1.5" fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, ease: EASE }} />
          <line x1={40 + (15 / 36) * (W - 40)} x2={40 + (15 / 36) * (W - 40)} y1="0" y2={H} stroke="#eceef1" />
          {["Today", "Year 1", "Year 2", "Year 3"].map((t, i) => (
            <text key={t} x={60 + i * 300} y={H + 26} fontSize="11" fill="#b5b8bd">
              {t}
            </text>
          ))}
        </svg>
      </Reveal>
      <div className="mt-2 grid gap-2 md:grid-cols-2">
        <Reveal className="rounded-xl bg-white p-4">
          <p className="flex items-center gap-1.5 text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]"><span className="size-1.5 rounded-full" style={{ background: MAGENTA }} />ATOM Mobile</p>
          <p className="mt-3 text-[clamp(22px,1.5vw,28px)]" style={{ color: MAGENTA }}>{fmt(2.9 * k)}</p>
          <p className="mt-1 max-w-[260px] text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">Payouts go straight back into launching new apps</p>
          <Link href="#contact" className="mt-4 flex h-10 items-center justify-center rounded-md text-[14px] text-white" style={{ background: MAGENTA }}>
            Book a call
          </Link>
        </Reveal>
        <Reveal delay={0.05} className="flex flex-col rounded-xl bg-white p-4">
          <p className="flex items-center gap-1.5 text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]"><span className="size-1.5 rounded-full bg-[#1e7a3c]" />Conservative case</p>
          <p className="mt-auto text-[clamp(22px,1.5vw,28px)] text-[#252629]">{fmt(1.43 * k)}</p>
          <p className="mt-1 text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">The same plan with payouts cut to a third</p>
        </Reveal>
      </div>
      <NoteStrip className="mt-2">Modeled from the portfolio’s own numbers with payouts reinvested — a goal, not a guarantee. Real, current numbers are shared on the call.</NoteStrip>
    </section>
  );
}

export { ExploreTile };
