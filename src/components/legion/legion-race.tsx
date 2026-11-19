"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, CalendarDays, Key, Shield, SlidersHorizontal, Swords, X } from "lucide-react";

import { RefImage } from "@/components/ref-image";
import { Reveal } from "@/components/motion/reveal";
import type { AssetKey } from "@/content/assets";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const GUTTER = "px-[clamp(12px,2.7vw,52px)]";

export type LegionView = {
  slug: string;
  name: string;
  color: string;
  multiplierLabel: string | null;
  votes: number;
  paid: number;
};
export type FeedRow = {
  id: string;
  handle: string;
  at: string;
  legion: string;
  legionSlug: string;
  color: string;
  pack: string;
  phase: string;
  paid: number;
  score: number;
  multiplier: number;
  mine: boolean;
};
export type PackView = { slug: string; name: string; tier: string | null; price: number; tokens: number };

const ICON: Record<string, typeof Swords> = { "the-sword": Swords, "the-shield": Shield, "the-key": Key };

export function LegionRace({
  legions,
  feed,
  packs,
  resetMinutes,
  hardDeadline,
  isAuthed,
}: {
  legions: LegionView[];
  feed: FeedRow[];
  packs: PackView[];
  resetMinutes: number;
  hardDeadline: string;
  isAuthed: boolean;
}) {
  const total = legions.reduce((s, l) => s + l.votes, 0) || 1;
  const [tab, setTab] = useState<"all" | "mine">("all");
  const [shown, setShown] = useState(20);
  const [rules, setRules] = useState(false);
  // Deep link from the hour-update popup: /legion-race?rules=1
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("rules")) setRules(true);
  }, []);
  const rows = (tab === "all" ? feed : feed.filter((f) => f.mine)).slice(0, shown);

  return (
    <div className={cn("pb-24", GUTTER)}>
      <Reveal className="flex items-start justify-between gap-4 pt-3">
        <div>
          <span className="rounded-full bg-[#fbefaa] px-2 py-1 text-[11px] text-[#252629]">The Battle</span>
          <h1 className="mt-3 text-[clamp(34px,3vw,56px)] text-[#252629]">Legion Race</h1>
          <p className="mt-2 text-[clamp(13px,0.85vw,16px)] text-[#7b7e85]">Support your legion. Every purchase counts.</p>
        </div>
        <button type="button" onClick={() => setRules(true)} className="btn-brand mt-6 h-10 rounded-md px-7 text-[14px] font-semibold">
          Rules
        </button>
      </Reveal>

      <Reveal className="mt-6 overflow-hidden rounded-xl bg-white">
        <div className="m-1.5 grid items-center gap-4 rounded-lg bg-[#fffbe5] px-4 py-5 md:grid-cols-[1fr_2fr]">
          <div>
            <p className="text-[11px] text-[#7b7e85]">Competition ends in</p>
            <RollingTimer minutes={resetMinutes} />
          </div>
          <p className="text-[clamp(12px,0.75vw,14px)] text-[#252629]">Any legion’s purchase resets this timer to {resetMinutes} minutes.</p>
        </div>
        <p className="flex items-center gap-2 border-b border-[#eceef1] px-4 py-3 text-[11px] text-[#7b7e85]">
          <CalendarDays className="size-3.5" /> Hard deadline <span className="text-[#252629]">{hardDeadline}</span>
        </p>
        <div className="flex items-center justify-between border-b border-[#eceef1] px-4 py-3 text-[clamp(12px,0.75vw,13px)] text-[#252629]">
          {isAuthed ? "You are in THE KEY" : "Sign in to join your legion"}
          {!isAuthed && (
            <Link href="/login" className="rounded-md border border-[#eceef1] px-3 py-2 text-[12px]">
              Sign in
            </Link>
          )}
        </div>
        {legions.map((l, i) => {
          const pct = (l.votes / total) * 100;
          const Icon = ICON[l.slug] ?? Shield;
          return (
            <div key={l.slug} className="border-b border-[#eceef1] px-4 py-4 last:border-b-0">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[clamp(12px,0.75vw,14px)] text-[#252629]">
                  <span className="flex size-6 items-center justify-center rounded" style={{ background: `${l.color}1a` }}>
                    <Icon className="size-3.5" style={{ color: l.color }} />
                  </span>
                  {l.name}
                  {l.multiplierLabel && (
                    <span className="rounded px-1.5 py-0.5 text-[9px]" style={{ background: `${l.color}1a`, color: l.color }}>
                      {l.multiplierLabel}
                    </span>
                  )}
                </span>
                <span className="flex items-center gap-2 text-[clamp(13px,0.85vw,15px)] text-[#252629] tabular-nums">
                  {l.votes.toLocaleString("en-US", { maximumFractionDigits: 2 })} votes
                  <Medal place={i + 1} />
                </span>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-[#eceef1]">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: l.color }}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${pct}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.2, delay: i * 0.12, ease: EASE }}
                />
              </div>
              <div className="mt-2 flex justify-between text-[10px] text-[#7b7e85]">
                <span>
                  Votes · purchases + silver
                  <br />
                  Paid score ${l.paid.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </span>
                <span>{pct.toFixed(1)}% of total</span>
              </div>
            </div>
          );
        })}
      </Reveal>

      <Reveal className="mt-7 grid overflow-hidden rounded-xl bg-[#1f2023] md:grid-cols-[1.45fr_1fr]">
        <div className="flex flex-col justify-center p-7">
          <p className="text-[10px] tracking-[0.14em] text-[#f4cf03] uppercase">Another way to support your legion</p>
          <p className="mt-4 text-[clamp(20px,1.5vw,28px)] text-white">Legend Silver Commitment</p>
          <p className="mt-3 text-[clamp(12px,0.75vw,14px)] text-white">Support your legion with a silver commitment.</p>
        </div>
        <div className="relative min-h-[220px]">
          <RefImage k="legion-key" tone="dark" className="absolute inset-0" label="Legend key" />
          <a href="#" aria-label="Silver commitment" className="absolute right-5 bottom-5 flex size-11 items-center justify-center rounded-full bg-[#f4cf03] transition-transform hover:scale-110">
            <ArrowUpRight className="size-4 text-[#252629]" />
          </a>
        </div>
      </Reveal>

      <section className="mt-9">
        <Reveal className="flex items-end justify-between">
          <h2 className="text-[clamp(22px,1.6vw,30px)] text-[#252629]">Choose your pack</h2>
          <p className="text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">Purchases from both phases count</p>
        </Reveal>
        <div className="mt-4 grid gap-1.5 sm:grid-cols-3 lg:grid-cols-5">
          {packs.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.05} className="group flex flex-col rounded-lg bg-white p-1.5">
              <div className="overflow-hidden rounded-md">
                <RefImage k={`pack-${p.slug}` as AssetKey} tone="warm" className="aspect-[1.64] transition-transform duration-700 group-hover:scale-105" />
              </div>
              <p className="mt-4 px-1.5 text-[clamp(12px,0.75vw,14px)] text-[#252629]">{p.name}</p>
              <p className="mt-1 px-1.5 text-[clamp(22px,1.5vw,28px)] text-[#252629]">${p.price.toLocaleString("en-US")}</p>
              <p className="mt-2 min-h-[18px] px-1.5 text-[clamp(11px,0.7vw,12px)] text-[#7b7e85]">{p.tier}</p>
              <div className="mx-1.5 mt-3 rounded-md bg-[#f6f7f9] px-2.5 py-3 text-[clamp(11px,0.7vw,12px)]">
                <p className="text-[#252629]">ATQM</p>
                <p className="mt-1 text-[#7b7e85]">{p.tokens}</p>
              </div>
              <Link href={isAuthed ? `/rounds/expo-pack/buy?amount=${p.price}` : "/login"} className="btn-brand mt-3 flex h-10 items-center justify-center gap-2 rounded-md text-[clamp(12px,0.75vw,14px)]">
                Buy for ${p.price.toLocaleString("en-US")} <ArrowUpRight className="size-3.5" />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mt-9">
        <Reveal>
          <h2 className="text-[clamp(22px,1.6vw,30px)] text-[#252629]">Score corrections</h2>
          <p className="mt-4 rounded-lg bg-white py-5 text-center text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">No corrections.</p>
        </Reveal>
      </section>

      <section className="mt-10">
        <Reveal>
          <h2 className="text-[clamp(22px,1.6vw,30px)] text-[#252629]">Purchase feed</h2>
        </Reveal>
        <div className="mt-4 flex items-center justify-between">
          <div className="flex gap-1.5">
            {(["all", "mine"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={cn("h-10 rounded-md px-5 text-[clamp(12px,0.75vw,14px)]", tab === t ? "btn-brand" : "bg-white text-[#252629]")}
              >
                {t === "all" ? "All purchases" : "My purchases"}
              </button>
            ))}
          </div>
          <button type="button" className="flex h-10 items-center gap-2 rounded-md border border-[#eceef1] bg-[#f6f7f9] px-3 text-[clamp(12px,0.75vw,14px)] text-[#252629]">
            <SlidersHorizontal className="size-4" /> Filters
          </button>
        </div>
        <div className="mt-1.5 overflow-x-auto rounded-lg bg-white">
          <div className="min-w-[720px]">
            <div className="grid grid-cols-[1.2fr_1fr_1.1fr_0.65fr_0.8fr] border-b border-[#eceef1] px-4 py-4 text-[11px] text-[#7b7e85]">
              <span>Participant / time</span>
              <span>Legion</span>
              <span>Pack / phase</span>
              <span>Paid</span>
              <span>Event score</span>
            </div>
            <AnimatePresence initial={false}>
              {rows.map((r) => {
                const Icon = ICON[r.legionSlug] ?? Shield;
                return (
                  <motion.div
                    key={r.id}
                    layout
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="grid grid-cols-[1.2fr_1fr_1.1fr_0.65fr_0.8fr] border-b border-l-2 border-[#eceef1] px-4 py-3 text-[clamp(12px,0.75vw,13px)]"
                    style={{ borderLeftColor: r.color }}
                  >
                    <span>
                      <span className="text-[#252629]">{r.handle}</span>
                      <br />
                      <span className="text-[11px] text-[#7b7e85]">{r.at}</span>
                    </span>
                    <span className="flex items-start gap-1.5" style={{ color: r.color }}>
                      <Icon className="mt-0.5 size-3.5" /> {r.legion}
                    </span>
                    <span>
                      <span className="text-[#252629]">{r.pack}</span>
                      <br />
                      <span className="text-[11px] text-[#7b7e85]">{r.phase}</span>
                    </span>
                    <span className="text-[#252629]">${r.paid.toLocaleString("en-US")}</span>
                    <span>
                      <span className="text-[#252629]">${r.score.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
                      {r.multiplier > 1 && (
                        <>
                          <br />
                          <span className="text-[11px] text-[#7b7e85]">Grace ×{r.multiplier.toFixed(2)}</span>
                        </>
                      )}
                    </span>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {rows.length === 0 && <p className="py-10 text-center text-[13px] text-[#7b7e85]">{tab === "mine" ? (isAuthed ? "You have no purchases in this event yet." : "Sign in to see your purchases.") : "No purchases yet."}</p>}
            {shown < (tab === "all" ? feed.length : feed.filter((f) => f.mine).length) && (
              <div className="flex justify-center py-5">
                <button type="button" onClick={() => setShown((s) => s + 20)} className="h-10 rounded-md border border-[#eceef1] px-4 text-[13px] text-[#252629]">
                  Load more
                </button>
              </div>
            )}
          </div>
        </div>
        <p className="mt-3 text-[11px] text-[#7b7e85]">Times shown in New York (EST, UTC−5).</p>
      </section>

      <RulesDialog open={rules} onClose={() => setRules(false)} minutes={resetMinutes} />
    </div>
  );
}

/** Demo stand-in for the shared server timer: counts down and restarts. */
function RollingTimer({ minutes }: { minutes: number }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const start = minutes * 60 - 288;
    setLeft(start);
    const id = setInterval(() => setLeft((v) => (v === null || v <= 0 ? minutes * 60 : v - 1)), 1000);
    return () => clearInterval(id);
  }, [minutes]);
  const v = left ?? 0;
  return (
    <p className="mt-1 text-[clamp(30px,2.2vw,42px)] text-[#8a6a00] tabular-nums" suppressHydrationWarning>
      {left === null ? "--:--" : `${String(Math.floor(v / 60)).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`}
    </p>
  );
}

function Medal({ place }: { place: number }) {
  const fill = place === 1 ? ["#f8d77a", "#c99a17"] : place === 2 ? ["#e6e8ec", "#9aa0aa"] : ["#e8b08a", "#a8622e"];
  return (
    <svg viewBox="0 0 24 26" className="size-6" aria-hidden>
      <path d="M6 18l-2 7 4-2 2 3 2-6zM18 18l2 7-4-2-2 3-2-6z" fill={fill[1]} opacity=".7" />
      <circle cx="12" cy="11" r="9" fill={fill[0]} stroke={fill[1]} strokeWidth="1.4" />
      <text x="12" y="14.5" textAnchor="middle" fontSize="9" fill={fill[1]} fontWeight="700">
        {place}
      </text>
    </svg>
  );
}

function RulesDialog({ open, onClose, minutes }: { open: boolean; onClose: () => void; minutes: number }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ y: 24, scale: 0.97 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-xl bg-white p-6"
          >
            <button type="button" onClick={onClose} aria-label="Close" className="absolute top-4 right-4">
              <X className="size-5" />
            </button>
            <p className="text-[22px] text-[#252629]">Legion Race rules</p>
            <ul className="mt-4 space-y-3 text-[14px] leading-[1.5] text-[#7b7e85]">
              <li>Join a Legion. Every event pack you buy adds to your Legion’s total.</li>
              <li>Any Legion’s purchase resets the competition timer to {minutes} minutes. The race ends when the timer runs out or at the hard deadline, whichever comes first.</li>
              <li>Votes count purchases plus silver commitments. A Legion’s Grace multiplier applies to its event score.</li>
              <li>When the event ends, the ATQM from your packs is multiplied. The higher your Legion finishes, the bigger the multiplier.</li>
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
