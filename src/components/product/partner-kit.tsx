"use client";

import { externalProps, LINKS, socialHref } from "@/lib/brand";
import Link from "next/link";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Check, ChevronRight, Send, TrendingDown, TrendingUp } from "lucide-react";

import { RefImage } from "@/components/ref-image";
import { TokenIcon } from "@/components/token-icon";
import { Reveal } from "@/components/motion/reveal";
import { DotSphere } from "@/components/product/dot-sphere";
import { PGUTTER, SocialIcon, type Social } from "@/components/product/kit";
import type { AssetKey } from "@/content/assets";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
export const PSECTION = cn("mt-[clamp(60px,7vw,130px)]", PGUTTER);
export const H3 = "text-[clamp(24px,1.6vw,30px)] text-[#252629]";
export const Y = "text-[#f4cf03]";

/* ------------------------------------------------------------------ */
/* Title bar (no hero on partner pages)                               */
/* ------------------------------------------------------------------ */

export function PartnerTitleBar({
  slug,
  name,
  gradient,
  socials,
  intro,
}: {
  slug: string;
  name: string;
  gradient: string;
  socials: Social[];
  intro: string;
}) {
  return (
    <section className={cn("pt-[clamp(8px,1vw,20px)]", PGUTTER)}>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="flex flex-wrap gap-1.5"
      >
        <div className="flex size-[clamp(70px,4.7vw,90px)] items-center justify-center rounded-tl-lg" style={{ background: gradient }}>
          <TokenIcon slug={slug} gradient="transparent" className="size-[70%] shadow-none" />
        </div>
        <div className="flex h-[clamp(70px,4.7vw,90px)] min-w-0 flex-1 items-center gap-3 bg-white px-4 sm:gap-6 sm:px-6 lg:max-w-[360px]">
          <h1 className="text-[clamp(28px,2.2vw,42px)] text-[#252629]">{name}</h1>
          <span className="rounded-full bg-[#f6f7f9] px-2.5 py-1.5 text-[clamp(12px,0.75vw,14px)] whitespace-nowrap text-[#252629]">Purchases are closed</span>
        </div>
        <div className="grid h-14 basis-full gap-1.5 sm:h-[clamp(70px,4.7vw,90px)] sm:basis-auto sm:flex-1" style={{ gridTemplateColumns: `repeat(${socials.length}, minmax(0,1fr))` }}>
          {socials.map((s, i) => (
            <a key={s} href={socialHref(s)} {...externalProps(socialHref(s))} aria-label={s} className={cn("flex items-center justify-center bg-white text-[#252629] transition-colors hover:bg-[#fafbfc]", i === socials.length - 1 && "sm:rounded-tr-lg")}>
              <SocialIcon kind={s} />
            </a>
          ))}
        </div>
      </motion.div>
      <div className="mt-1.5 rounded-b-lg bg-white px-6 py-6 text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">{intro}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Sale completed + optional Explore + Migrate                        */
/* ------------------------------------------------------------------ */

export function PartnerSaleRow({ symbol, saleSymbol, explore }: { symbol: string; saleSymbol?: string; explore?: string }) {
  return (
    <section className={cn("mt-1.5", PGUTTER)}>
      <div className={cn("grid gap-1.5", explore ? "lg:grid-cols-[1.8fr_1fr_0.82fr]" : "lg:grid-cols-[3.4fr_1fr]")}>
        <Reveal className="rounded-lg bg-[radial-gradient(70%_100%_at_0%_0%,#fdf4c7_0%,#fff_70%)] p-6">
          <div className="flex items-center gap-3">
            <span className="flex size-8 items-center justify-center rounded-md bg-[#f4cf03]">
              <Check className="size-4 text-white" strokeWidth={3} />
            </span>
            <motion.span
              className="h-1.5 flex-1 origin-left rounded-full bg-[repeating-linear-gradient(-55deg,#f4cf03_0_5px,#e6c303_5px_10px)]"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.3, ease: EASE }}
            />
            <span className="text-[13px] text-[#252629]">100%</span>
          </div>
          <p className="mt-8 text-[clamp(22px,1.6vw,30px)] text-[#252629]">
            Token sale <span className={Y}>completed</span>
          </p>
          <p className="mt-2 text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">
            The {saleSymbol ?? symbol} token sale is now closed and the fundraising round has been successfully completed.
          </p>
        </Reveal>
        {explore && (
          <Reveal delay={0.05} className="flex flex-col rounded-lg bg-white p-6">
            <p className="text-[clamp(15px,0.95vw,18px)] text-[#252629]">{explore}</p>
            <p className="mt-2 text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">The ATQM Pack is the current collective purchase on Atom Quantum Vault.</p>
            <Link href="/tokens/atqm" className="btn-brand mt-auto inline-flex h-10 items-center justify-center gap-2 rounded-md text-[clamp(12px,0.75vw,14px)]">
              View ATQM Pack <ChevronRight className="size-4" />
            </Link>
          </Reveal>
        )}
        <Reveal delay={0.1} className="flex flex-col rounded-lg bg-white p-6">
          <p className="text-[clamp(15px,0.95vw,18px)] text-[#252629]">Do you have ${symbol}?</p>
          <p className="mt-2 text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">If you already hold it, you can migrate your tokens to ATQM.</p>
          <Link href="/login" className="btn-ink mt-auto inline-flex h-10 items-center justify-center gap-2 rounded-md text-[clamp(12px,0.75vw,14px)]">
            Migrate <ChevronRight className="size-4" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Feature film card with founder caption                             */
/* ------------------------------------------------------------------ */

export function FeatureFilm({ image, title, subtitle, person, role, tone = "dark" }: { image: AssetKey; title: React.ReactNode; subtitle: string; person: string; role: string; tone?: "dark" | "red" }) {
  return (
    <section className="mt-1.5 px-[clamp(4px,0.3vw,6px)]">
      <Reveal className="relative overflow-hidden rounded-lg bg-black">
        <RefImage k={image} tone={tone} className="aspect-[1.62] w-full" video label={person} />
        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 bg-black/55 px-7 py-6 backdrop-blur-[2px]">
          <div>
            <p className="text-[clamp(22px,1.9vw,36px)] leading-[1.2] text-white">{title}</p>
            <p className="mt-3 text-[clamp(12px,0.75vw,14px)] text-white/70">{subtitle}</p>
          </div>
          <div className="text-right">
            <p className="text-[clamp(15px,1vw,19px)] text-white">{person}</p>
            <p className="mt-1 text-[clamp(12px,0.75vw,14px)] text-white/70">{role}</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Growth chart + daily table                                         */
/* ------------------------------------------------------------------ */

type Range = "Week" | "Month" | "All time";

export function GrowthPanel({
  title,
  label,
  total,
  unit,
  change,
  rows,
  note,
  chartFirst,
}: {
  title: string;
  label: string;
  total: number;
  unit: string;
  change: string;
  rows: Array<[string, number, string]>;
  note?: string;
  chartFirst?: boolean;
}) {
  const [range, setRange] = useState<Range>("Month");
  const series = useMemo(() => {
    const n = range === "Week" ? 8 : range === "Month" ? 30 : 60;
    return Array.from({ length: n }, (_, i) => {
      const t = i / (n - 1);
      const bump = range === "All time" ? (t > 0.15 ? 0.25 : 0) : t > 0.22 ? 0.18 : 0;
      return 0.18 + t * 0.62 + bump * Math.min(1, (t - 0.15) * 6) + Math.sin(i * 1.7) * 0.01;
    });
  }, [range]);
  const gid = `g-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const path = series.map((v, i) => `${i ? "L" : "M"}${(i / (series.length - 1)) * 470} ${200 - v * 190}`).join(" ");

  const chart = (
    <Reveal className="flex flex-col overflow-hidden rounded-lg bg-white">
      <div className={cn("flex items-start gap-4 p-4", chartFirst ? "justify-between" : "justify-end")}>
        {chartFirst && <p className="max-w-[260px] text-[clamp(12px,0.75vw,14px)] leading-[1.4] text-[#7b7e85]">Apple App Store and Google Play statistics are reported with a 4–5 day delay.</p>}
        <div className="relative flex rounded-md bg-[#f6f7f9] p-0.5 text-[clamp(12px,0.75vw,14px)]">
          {(["Week", "Month", "All time"] as Range[]).map((r) => (
            <button key={r} type="button" onClick={() => setRange(r)} className="relative z-10 rounded px-3 py-1.5 text-[#7b7e85] data-[on=true]:text-[#252629]" data-on={range === r}>
              {range === r && <motion.span layoutId={`range-${gid}`} className="absolute inset-0 -z-10 rounded bg-[#e8eaed]" />}
              {r}
            </button>
          ))}
        </div>
      </div>
      <svg viewBox="0 0 470 210" className="mt-auto w-full" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#f4cf03" stopOpacity=".28" />
            <stop offset="1" stopColor="#f4cf03" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${path} L470 210 L0 210 Z`} fill={`url(#${gid})`} />
        <motion.path key={range} d={path} fill="none" stroke="#f4cf03" strokeWidth="1.6" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, ease: EASE }} />
      </svg>
      <div className="flex justify-between px-4 pt-2 pb-3 text-[11px] text-[#b5b8bd]">
        {["Oct 11", "Oct 15", "Oct 19", "Oct 23", "Oct 28", "Nov 1", "Nov 5", "Nov 9"].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
    </Reveal>
  );

  const table = (
    <Reveal delay={0.05} className="rounded-lg bg-white p-4">
      <p className="text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">{label}</p>
      <p className="mt-1 flex items-baseline gap-3 text-[clamp(22px,1.6vw,30px)] text-[#252629]">
        {total.toLocaleString("en-US")} {unit}
        <span className="text-[clamp(14px,0.95vw,18px)] text-[#1fae5b]">⌃ {change}</span>
      </p>
      <div className="mt-4 grid grid-cols-[1fr_auto_90px] px-2.5 text-[11px] tracking-wide text-[#b5b8bd] uppercase">
        <span>Date</span>
        <span className="pr-6">Downloads</span>
        <span>Daily change</span>
      </div>
      <div className="relative mt-1 max-h-[190px] space-y-1 overflow-hidden [mask-image:linear-gradient(to_bottom,#000_75%,transparent)]">
        {rows.map(([d, n, c]) => (
          <div key={d} className="grid grid-cols-[1fr_auto_90px] rounded-md bg-[#f6f7f9] px-2.5 py-2.5 text-[clamp(11px,0.7vw,13px)] text-[#252629]">
            <span>{d}</span>
            <span className="pr-6">+{n} {unit}</span>
            <span className="text-[#1fae5b]">↑ {c}</span>
          </div>
        ))}
      </div>
    </Reveal>
  );

  return (
    <section className={PSECTION}>
      <Reveal>
        <h2 className={H3}>{title}</h2>
      </Reveal>
      <div className="mt-6 grid gap-1.5 lg:grid-cols-2">
        {chartFirst ? (
          <>
            {chart}
            {table}
          </>
        ) : (
          <>
            {table}
            {chart}
          </>
        )}
      </div>
      {note && <p className="mt-3 max-w-[480px] text-[clamp(11px,0.7vw,12px)] text-[#b5b8bd]">{note}</p>}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Stat row                                                           */
/* ------------------------------------------------------------------ */

export function StatRow({ items }: { items: Array<[string, React.ReactNode]> }) {
  return (
    <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(([l, v], i) => (
        <Reveal key={l} delay={i * 0.05} className="flex min-h-[clamp(110px,6.3vw,120px)] flex-col rounded-lg bg-white p-4">
          <p className="text-[clamp(12px,0.75vw,14px)] leading-[1.35] text-[#7b7e85]">{l}</p>
          <p className="mt-auto text-[clamp(22px,1.5vw,28px)] text-[#252629] tabular-nums">{v}</p>
        </Reveal>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Roadmap with checked items                                         */
/* ------------------------------------------------------------------ */

export type Phase = { when: string; status: "Done" | "In progress" | "Next" | "Planned" | "Soon"; items: string[] };

export function PartnerRoadmap({ phases, counter }: { phases: Phase[]; counter: string }) {
  return (
    <section className={PSECTION}>
      <div className="grid gap-1.5 lg:grid-cols-2">
        <Reveal className="self-start overflow-hidden rounded-lg bg-white">
          <div className="flex border-b border-[#eceef1]">
            <h2 className="flex-1 px-6 py-6 text-[clamp(24px,1.6vw,30px)] text-[#252629]">Roadmap</h2>
            <span className="flex w-[70px] items-center justify-center border-l border-[#eceef1] text-[clamp(12px,0.75vw,14px)] text-[#b5b8bd]">{counter}</span>
          </div>
          <DotSphere className="aspect-[1.1] w-full" />
        </Reveal>
        <div className="flex flex-col gap-1.5">
          {phases.map((p, i) => {
            const lit = p.status === "Done" || p.status === "In progress" || p.status === "Soon";
            return (
              <Reveal key={p.when} delay={i * 0.05} className="overflow-hidden rounded-lg bg-white">
                <div className="flex border-b border-[#eceef1]">
                  <span className="flex-1 px-4 py-3 text-[clamp(15px,0.95vw,18px)] text-[#b5b8bd]">{p.when}</span>
                  <span
                    className={cn("flex w-[clamp(80px,5vw,96px)] items-center justify-center text-[clamp(12px,0.7vw,13px)]", lit ? "bg-[#fffbe5] text-[#e2bd00]" : "bg-[#eceef1] text-[#252629]")}
                  >
                    {p.status}
                  </span>
                </div>
                <ul className="space-y-2 px-4 py-4">
                  {p.items.map((it) => (
                    <li key={it} className={cn("flex items-start gap-2 text-[clamp(12px,0.75vw,14px)]", lit ? "text-[#252629]" : "text-[#7b7e85]")}>
                      <Check className={cn("mt-0.5 size-3.5 shrink-0", lit ? "text-[#f4cf03]" : "text-[#b5b8bd]")} />
                      {it}
                    </li>
                  ))}
                </ul>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Token utility grid with a dotted logo                              */
/* ------------------------------------------------------------------ */

export function TokenUtility({
  title,
  slug,
  items,
  cta,
}: {
  title: string;
  slug: string;
  items: Array<{ icon?: React.ReactNode; title: string; body: string }>;
  cta?: string;
}) {
  return (
    <section className={PSECTION}>
      <div className="grid gap-1.5 lg:grid-cols-2">
        <Reveal className="flex flex-col overflow-hidden rounded-lg bg-white">
          <h2 className="border-b border-[#eceef1] px-6 py-6 text-[clamp(24px,1.6vw,30px)] text-[#252629]">{title}</h2>
          <DottedGlyph slug={slug} />
        </Reveal>
        <div className="flex flex-col gap-1.5">
          <div className="grid flex-1 gap-1.5 sm:grid-cols-2">
            {items.map((it, i) => (
              <Reveal key={it.title} delay={i * 0.04} className="flex flex-col overflow-hidden rounded-lg bg-white">
                <span className="flex h-10 w-10 items-center justify-center border-r border-b border-[#eceef1]">{it.icon ?? <Check className="size-3.5" />}</span>
                <div className="px-4 pt-3 pb-5">
                  <p className="text-[clamp(15px,0.95vw,18px)] text-[#252629]">{it.title}</p>
                  <p className="mt-1.5 text-[clamp(12px,0.75vw,14px)] leading-[1.45] text-[#7b7e85]">{it.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
          {cta && (
            <Link href="#" className="btn-brand flex h-10 items-center justify-center rounded-md text-[14px]">
              {cta}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

/** The token's glyph rendered as a field of dots, which drift in on view. */
function DottedGlyph({ slug }: { slug: string }) {
  const id = `dots-${slug}`;
  return (
    <motion.div
      className="flex flex-1 items-center justify-center p-10"
      initial={{ opacity: 0, scale: 0.92 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1, ease: EASE }}
    >
      <svg viewBox="0 0 24 24" className="aspect-square w-[min(70%,380px)]" aria-hidden>
        <defs>
          <pattern id={id} width="0.42" height="0.42" patternUnits="userSpaceOnUse">
            <circle cx="0.21" cy="0.21" r="0.12" fill="#252629" />
          </pattern>
        </defs>
        <g fill={`url(#${id})`} stroke="none">
          {slug === "jggl" &&
            [4, 7, 10, 13, 16, 19].map((x, i) => <rect key={x} x={x - 1.2} y={[9, 5, 3, 6, 4, 2][i]} width="2.4" height={[12, 16, 18, 15, 17, 19][i]} rx="1.2" />)}
          {slug === "imba" && <path d="M1 8h6l2 5 3-5h3l-3 5h4l2-5h5l-3 8h-5l-1 3h-4l1-3h-3l-1 3H4l1-3H2z" />}
          {slug === "atleta" && <path d="M7 3h10v5h4v13h-6v-5H9v5H3V8h4zM9 9v4h6V9z" fillRule="evenodd" />}
          {slug === "arteki" && <path d="M7 21c1-7 2-12 5-16 1.5-2 4-1 3 1.5-1.2 3-4.5 6.5-6 8.5 3.5-2.5 7-3.5 8-1 1 2.3-3.5 3.5-5.5 3.5 2.5 1 3.5 3 5.5 3.5" stroke={`url(#${id})`} strokeWidth="2.6" fill="none" strokeLinecap="round" />}
        </g>
      </svg>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Market price chart                                                 */
/* ------------------------------------------------------------------ */

export function MarketChart({ symbol, price, change, low, high, accentWords }: { symbol: string; price: number; change: number; low: number; high: number; accentWords?: [string, string, string] }) {
  const [range, setRange] = useState<"week" | "month" | "year">("week");
  const points = useMemo(() => {
    const n = 150;
    const out: number[] = [];
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const trend = t < 0.4 ? high - (high - price) * (t / 0.4) * 1.05 : price + Math.sin(i * 0.7) * (high - low) * 0.03 + Math.cos(i * 0.31) * (high - low) * 0.025;
      out.push(trend);
    }
    return out;
  }, [price, high, low, range]);
  const span = high - low;
  const y = (v: number) => 10 + (1 - (v - low) / span) * 290;
  const ticks = Array.from({ length: 8 }, (_, i) => low + (span * i) / 7).reverse();
  const fmt = (v: number) => `$${v >= 10 ? v.toFixed(2) : v.toFixed(2)}`;
  const down = change < 0;

  return (
    <section className={PSECTION}>
      <Reveal className="flex flex-wrap items-center justify-between gap-4">
        <h2 className={cn(H3, "flex flex-wrap items-center gap-3")}>
          {accentWords ? (
            <>
              {accentWords[0]} <span className={Y}>{accentWords[1]}</span> {accentWords[2]}
            </>
          ) : (
            <>${symbol} is already trading on the open market</>
          )}
          <span className="rounded-full bg-[#dff7e6] px-2 py-1 text-[13px] text-[#1fae5b]">Live</span>
        </h2>
        <span className="flex h-10 w-[167px] items-center justify-center rounded-md bg-[#e8eaed] text-[14px] text-[#b5b8bd]">Buy ${symbol}</span>
      </Reveal>
      <Reveal className="mt-6 rounded-lg bg-white p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="flex items-baseline gap-3 text-[clamp(24px,1.6vw,30px)] text-[#252629]">
              ${price.toFixed(3)}
              <span className={cn("flex items-center text-[clamp(14px,0.95vw,18px)]", down ? "text-[#e5484d]" : "text-[#1fae5b]")}>
                {down ? <TrendingDown className="mr-1 size-4" /> : <TrendingUp className="mr-1 size-4" />}
                {Math.abs(change)}%
              </span>
            </p>
            <p className="mt-2 flex flex-wrap gap-x-3 text-[11px] text-[#b5b8bd]">
              {["O", "H", "L", "C"].map((k) => (
                <span key={k}>
                  {k} <span className="text-[#e2bd00]">${price.toFixed(4)}</span>
                </span>
              ))}
              <span className="text-[#e2bd00]">+0.00%</span>
              <span>
                Vol <span className="text-[#e2bd00]">0</span>
              </span>
            </p>
          </div>
          <div className="relative flex rounded-md bg-[#f6f7f9] p-0.5 text-[clamp(12px,0.75vw,14px)]">
            {(["week", "month", "year"] as const).map((r) => (
              <button key={r} type="button" onClick={() => setRange(r)} className="relative z-10 rounded px-3 py-1.5 text-[#7b7e85]">
                {range === r && <motion.span layoutId={`mk-${symbol}`} className="absolute inset-0 -z-10 rounded bg-[#e8eaed]" />}
                <span className={range === r ? "text-[#252629]" : ""}>{r}</span>
              </button>
            ))}
          </div>
        </div>
        <svg viewBox="0 0 1000 330" className="mt-4 w-full" aria-hidden>
          {ticks.map((t) => (
            <text key={t} x="0" y={y(t) + 3} fontSize="9" fill="#b5b8bd">
              {fmt(t)}
            </text>
          ))}
          <line x1="50" x2="1000" y1={y(price)} y2={y(price)} stroke="#f4cf03" strokeDasharray="2 3" strokeWidth="0.8" />
          <line x1="50" x2="1000" y1={y(low + span * 0.03)} y2={y(low + span * 0.03)} stroke="#f4cf03" strokeDasharray="2 2" strokeWidth="0.8" />
          <rect x="0" y={y(price) - 7} width="44" height="14" fill="#f4cf03" />
          <text x="3" y={y(price) + 3} fontSize="8.5" fill="#252629">
            ${price.toFixed(4)}
          </text>
          {points.map((v, i) => (
            <motion.line
              key={i}
              x1={60 + i * 6.2}
              x2={64 + i * 6.2}
              y1={y(v)}
              y2={y(v)}
              stroke="#e2bd00"
              strokeWidth="1"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.006 }}
            />
          ))}
          {["13", "14", "15", "16", "17", "18", "19"].map((d, i) => (
            <text key={d} x={130 + i * 126} y="326" fontSize="9" fill="#7b7e85" fontWeight="600">
              {d}
            </text>
          ))}
        </svg>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Tokenomics bars                                                    */
/* ------------------------------------------------------------------ */

export function Tokenomics({ slug, gradient, title, total, bars }: { slug: string; gradient: string; title: string; total?: string; bars: Array<[number, string]> }) {
  const max = Math.max(...bars.map((b) => b[0]));
  return (
    <section className={PSECTION}>
      <Reveal className="flex flex-wrap items-center justify-between gap-4">
        <h2 className={cn(H3, "flex items-center gap-3")}>
          <span className="flex h-7 w-10 items-center justify-center rounded-full" style={{ background: gradient }}>
            <TokenIcon slug={slug} gradient="transparent" className="size-5 shadow-none" />
          </span>
          {title}
        </h2>
        <div className="flex gap-1.5">
          <a href="#" className="btn-ink flex h-10 w-[167px] items-center justify-center rounded-md text-[14px]">Whitepaper</a>
          <a href="#" className="flex h-10 w-[171px] items-center justify-center rounded-md bg-[#e8eaed] text-[14px] text-[#252629]">Detailed Tokenomics</a>
        </div>
      </Reveal>
      <Reveal className="mt-1.5 rounded-lg bg-white p-4">
        <div className="flex justify-between text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">
          <span>{total ? "Token allocation" : ""}</span>
          <span className={total ? "text-[#252629]" : ""}>{total ? `Total: ${total}` : "Token allocation"}</span>
        </div>
        <div className="mt-4 grid h-[300px] grid-cols-5 items-end gap-1.5">
          {bars.map(([pct, label], i) => (
            <div key={label} className="flex h-full flex-col justify-end">
              <p className="text-[clamp(18px,1.5vw,28px)] text-[#252629]">{pct.toFixed(pct % 1 ? (String(pct).split(".")[1]?.length ?? 1) : 1)}%</p>
              <motion.div
                className="mt-1 flex items-end rounded-md bg-[#f6f7f9] p-4"
                initial={{ height: 20 }}
                whileInView={{ height: `${30 + (pct / max) * 60}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: i * 0.08, ease: EASE }}
              >
                <span className="text-[clamp(11px,0.75vw,14px)] leading-[1.3] text-[#7b7e85]">{label}</span>
              </motion.div>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Community with all socials                                         */
/* ------------------------------------------------------------------ */

export function PartnerCommunity({ socials }: { socials: Array<"instagram" | "facebook" | "x" | "discord"> }) {
  const label: Record<string, string> = { instagram: "Instagram", facebook: "Facebook", x: "X", discord: "Discord" };
  return (
    <section className={PSECTION}>
      <div className="grid gap-1.5 md:grid-cols-2">
        <Reveal className="flex min-h-[170px] flex-col items-center justify-center rounded-lg bg-white p-8 text-center">
          <p className="flex items-center gap-3 text-[clamp(22px,1.6vw,30px)] text-[#252629]">
            Join our community
            <span className="flex -space-x-2">
              {["#8b6b52", "#5a4b3e", "#a0583a"].map((c) => (
                <span key={c} className="size-7 rounded-full border-2 border-white" style={{ background: `radial-gradient(circle at 40% 35%,#e5c4a6,${c})` }} />
              ))}
            </span>
          </p>
          <p className="mt-2 text-[clamp(12px,0.75vw,14px)] text-[#7b7e85]">Join the Atom Quantum Vault community</p>
        </Reveal>
        <SocialBlock href={LINKS.telegram} icon={<Send className="size-4 fill-current" />} label="Telegram" />
      </div>
      <div className={cn("mt-1.5 grid gap-1.5", socials.length === 4 ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-2")}>
        {socials.map((s) => (
          <SocialBlock key={s} href={socialHref(s)} icon={<SocialIcon kind={s} className="size-4" />} label={label[s]} />
        ))}
      </div>
    </section>
  );
}

function SocialBlock({ icon, label, href }: { icon: React.ReactNode; label: string; href: string }) {
  return (
    <Reveal>
      <a href={href} {...externalProps(href)} className="group grid h-full grid-cols-[50px_1fr] grid-rows-[50px_1fr] gap-1.5">
        <span className="flex items-center justify-center text-[#252629]">{icon}</span>
        <span className="rounded-lg bg-white" />
        <span className="col-span-2 flex min-h-[110px] items-center justify-center rounded-lg bg-white text-[clamp(12px,0.75vw,14px)] text-[#252629] transition-colors group-hover:bg-[#fafbfc]">
          {label}
        </span>
      </a>
    </Reveal>
  );
}
