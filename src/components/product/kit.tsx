"use client";

import { externalProps, LINKS, socialHref } from "@/lib/brand";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronLeft, ChevronRight, Maximize2, Play, Send } from "lucide-react";

import { RefImage } from "@/components/ref-image";
import { TokenIcon } from "@/components/token-icon";
import { Reveal } from "@/components/motion/reveal";
import type { AssetKey } from "@/content/assets";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
export const PGUTTER = "px-[clamp(12px,2.7vw,52px)]";
export const H2 = "text-[clamp(32px,3.9vw,56px)] leading-[1.1] tracking-[-0.01em] text-[#252629]";

/** Accent-coloured text ("gold" on yellow pages, the product colour elsewhere). */
export function Accent({ children, color = "var(--pa-text)" }: { children: React.ReactNode; color?: string }) {
  return <span style={{ color }}>{children}</span>;
}

/* ------------------------------------------------------------------ */
/* Hero with the overlapping title bar                                */
/* ------------------------------------------------------------------ */

export type Social = "telegram" | "instagram" | "facebook" | "x" | "discord" | "web";

export function ProductHero({
  image,
  tone = "dark",
  logoSlug,
  logo,
  logoGradient,
  name,
  status,
  socials = ["telegram"],
  date,
}: {
  image: AssetKey;
  tone?: "dark" | "light" | "warm" | "green" | "blue" | "red";
  logoSlug: string;
  logo?: AssetKey;
  logoGradient?: string;
  name: string;
  status?: string;
  socials?: Social[];
  date?: string;
}) {
  const reduce = useReducedMotion();
  const compact = socials.length > 1;
  return (
    <section className="relative">
      <div className="relative h-[clamp(360px,41vw,800px)] overflow-hidden">
        <motion.div
          initial={reduce ? false : { scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.6, ease: EASE }}
          className="absolute inset-0"
        >
          <RefImage k={image} tone={tone} priority className="size-full" label={`${name} hero`} />
        </motion.div>
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/35 to-transparent" />
      </div>

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.25, ease: EASE }}
        className={cn("relative -mt-[clamp(70px,4.7vw,90px)] flex flex-wrap gap-1.5", PGUTTER)}
      >
        <div className="flex h-[clamp(70px,4.7vw,90px)] w-[clamp(80px,7.3vw,140px)] items-center justify-center rounded-tl-lg bg-white">
          <TokenIcon slug={logoSlug} logo={logo} gradient={logoGradient ?? "radial-gradient(circle at 40% 35%,#d9dade,#6d6f75 60%,#2a2b2f)"} className="size-[clamp(40px,3.4vw,64px)]" />
        </div>
        <div className="flex h-[clamp(70px,4.7vw,90px)] min-w-0 flex-1 flex-col items-start justify-center gap-1 bg-white px-4 sm:flex-row sm:items-center sm:justify-start sm:gap-4 sm:px-6">
          <h1 className="max-w-full truncate text-[clamp(24px,2.9vw,56px)] leading-tight text-[#252629]">{name}</h1>
          {date && <span className="text-[clamp(11px,0.8vw,15px)] whitespace-nowrap text-[#252629]">{date}</span>}
          {status && (
            <span className="shrink-0 rounded-full bg-[#f6f7f9] px-2 py-0.5 text-[clamp(11px,0.85vw,15px)] whitespace-nowrap text-[#252629] sm:ml-auto sm:px-3 sm:py-2">{status}</span>
          )}
        </div>
        {socials.map((s, i) => (
          <a
            key={s}
            href={socialHref(s)}
            {...externalProps(socialHref(s))}
            aria-label={s}
            className={cn(
              "flex h-[clamp(70px,4.7vw,90px)] items-center justify-center bg-white text-[#252629] transition-colors hover:bg-[#f6f7f9]",
              compact ? "w-[clamp(52px,3.6vw,70px)]" : "w-[clamp(70px,4.7vw,90px)]",
              i === socials.length - 1 && "rounded-tr-lg",
            )}
          >
            <SocialIcon kind={s} />
          </a>
        ))}
      </motion.div>
    </section>
  );
}

export function SocialIcon({ kind, className }: { kind: Social; className?: string }) {
  const c = cn("size-5", className);
  switch (kind) {
    case "telegram":
      return <Send className={cn(c, "fill-current")} />;
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" className={c} fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
        </svg>
      );
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" className={c} fill="currentColor">
          <path d="M14 8h3V4h-3c-2.8 0-4 1.8-4 4.5V11H7v4h3v7h4v-7h3l1-4h-4V8.8c0-.5.3-.8 1-.8Z" />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" className={c} fill="currentColor">
          <path d="M17.5 3h3l-7 8 8 10h-6.3l-5-6.4L4.6 21h-3l7.5-8.6L1.5 3h6.4l4.5 5.9L17.5 3Zm-1 16h1.7L7.6 4.8H5.8L16.5 19Z" />
        </svg>
      );
    case "discord":
      return (
        <svg viewBox="0 0 24 24" className={c} fill="currentColor">
          <path d="M19 5.5A16 16 0 0 0 15 4l-.5 1a14 14 0 0 0-5 0L9 4a16 16 0 0 0-4 1.5C2.5 9.3 1.8 13 2.1 16.6A16 16 0 0 0 7 19l1-1.6c-.6-.2-1.1-.5-1.6-.8l.4-.3a11 11 0 0 0 10.4 0l.4.3c-.5.3-1 .6-1.6.8L17 19a16 16 0 0 0 4.9-2.4c.4-4.2-.7-7.9-2.9-11.1ZM8.8 14.5c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm6.4 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className={c} fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" />
        </svg>
      );
  }
}

/* ------------------------------------------------------------------ */
/* Intro row                                                          */
/* ------------------------------------------------------------------ */

export function IntroRow({ lead, aside }: { lead: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className={cn("mt-2", PGUTTER)}>
      <Reveal className="grid gap-6 rounded-b-xl bg-white px-6 py-7 md:grid-cols-2">
        <p className="text-[clamp(17px,1.2vw,22px)] leading-[1.4] text-[#252629]">{lead}</p>
        {aside && <p className="text-[clamp(13px,0.85vw,16px)] leading-[1.45] text-[#7b7e85]">{aside}</p>}
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Section heading                                                    */
/* ------------------------------------------------------------------ */

export function Heading({
  title,
  lead,
  className,
  center,
}: {
  title: React.ReactNode;
  lead?: React.ReactNode;
  className?: string;
  center?: boolean;
}) {
  return (
    <Reveal
      className={cn(
        "grid items-end gap-6",
        center ? "text-center" : "md:grid-cols-[auto_minmax(0,560px)] md:justify-between",
        className,
      )}
    >
      <h2 className={H2}>{title}</h2>
      {lead && (
        <p className={cn("text-[clamp(13px,0.9vw,17px)] leading-[1.45] text-[#7b7e85]", center && "mx-auto max-w-[760px]")}>{lead}</p>
      )}
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/* "Token sale completed" + Explore + Migrate                         */
/* ------------------------------------------------------------------ */

export function SaleCompletedRow({
  accent,
  accentFg = "#252629",
  symbol,
  exploreTitle,
  migrate = true,
  saleText,
  wash,
}: {
  accent: string;
  accentFg?: string;
  symbol: string;
  exploreTitle: string;
  migrate?: boolean;
  saleText: string;
  wash?: string;
}) {
  return (
    <section className={cn("mt-2", PGUTTER)}>
      <div className={cn("grid gap-2", migrate ? "lg:grid-cols-[2fr_1fr_1fr]" : "lg:grid-cols-[1fr_1fr]")}>
        <Reveal className="overflow-hidden rounded-xl bg-white">
          <SaleCompletedCard accent={accent} accentFg={accentFg} text={saleText} wash={wash} />
        </Reveal>
        <Reveal delay={0.05} className="flex flex-col rounded-xl bg-white p-6">
          <p className="text-[clamp(15px,1vw,19px)] text-[#252629]">{exploreTitle}</p>
          <p className="mt-2 text-[clamp(12px,0.8vw,15px)] leading-[1.45] text-[#7b7e85]">
            The ATQM Pack is the current collective purchase on Atom Quantum Vault.
          </p>
          <Link
            href="/tokens/atqm"
            className="mt-auto inline-flex h-11 items-center justify-center gap-2 rounded-md text-[clamp(12px,0.8vw,15px)]"
            style={{ background: accent === "#f4cf03" ? "linear-gradient(180deg,#f4cf03 0%,#f4cf03 52%,#f7dc45 100%)" : accent, color: accentFg }}
          >
            View ATQM Pack <ChevronRight className="size-4" />
          </Link>
        </Reveal>
        {migrate && (
          <Reveal delay={0.1} className="flex flex-col rounded-xl bg-white p-6">
            <p className="text-[clamp(15px,1vw,19px)] text-[#252629]">Do you have ${symbol}?</p>
            <p className="mt-2 text-[clamp(12px,0.8vw,15px)] leading-[1.45] text-[#7b7e85]">
              If you already hold it, you can migrate your tokens to ATQM.
            </p>
            <Link href="/login" className="btn-ink mt-auto inline-flex h-11 items-center justify-center gap-2 rounded-md text-[clamp(12px,0.8vw,15px)]">
              Migrate <ChevronRight className="size-4" />
            </Link>
          </Reveal>
        )}
      </div>
    </section>
  );
}

function SaleCompletedCard({ accent, accentFg, text, wash }: { accent: string; accentFg: string; text: string; wash?: string }) {
  return (
    <div
      className="h-full p-6"
      style={{ background: wash ?? `linear-gradient(90deg, ${accent}33 0%, #ffffff 45%)` }}
    >
      <div className="flex items-center gap-4">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md" style={{ background: accent, color: accentFg }}>
          <Check className="size-4" strokeWidth={3} />
        </span>
        <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-[#eceef1]">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{ background: accent }}
            initial={{ width: 0 }}
            whileInView={{ width: "100%" }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: EASE }}
          />
        </div>
        <span className="text-[13px] text-[#252629]">100%</span>
      </div>
      <p className="mt-6 text-[clamp(22px,1.9vw,36px)] text-[#252629]">
        Token sale <span style={{ color: accent === "#f4cf03" ? "#c9a400" : accent }}>completed</span>
      </p>
      <p className="mt-2 text-[clamp(12px,0.8vw,15px)] leading-[1.45] text-[#7b7e85]">{text}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Media carousel                                                     */
/* ------------------------------------------------------------------ */

export type MediaCard = { title: string; date: string; image: AssetKey };

export function MediaCarousel({ items }: { items: MediaCard[] }) {
  const [start, setStart] = useState(0);
  const per = 4;
  const max = Math.max(0, items.length - per);
  const visible = items.slice(start, start + per);
  return (
    <section className={cn("mt-[clamp(60px,7vw,130px)]", PGUTTER)}>
      <div className="flex gap-2">
        <div className="flex flex-1 items-center rounded-xl bg-white px-6 py-6">
          <h2 className="text-[clamp(26px,2.1vw,40px)] text-[#252629]">Media</h2>
        </div>
        <button type="button" disabled={start === 0} onClick={() => setStart((s) => Math.max(0, s - 1))} aria-label="Previous" className="hidden w-[clamp(60px,4.2vw,80px)] items-center justify-center rounded-xl bg-white text-[#252629] disabled:text-[#c4c6cb] sm:flex">
          <ChevronLeft className="size-5" />
        </button>
        <button type="button" disabled={start >= max} onClick={() => setStart((s) => Math.min(max, s + 1))} aria-label="Next" className="hidden w-[clamp(60px,4.2vw,80px)] items-center justify-center rounded-xl bg-white text-[#252629] disabled:text-[#c4c6cb] sm:flex">
          <ChevronRight className="size-5" />
        </button>
        <Link
          href="/media"
          className="btn-brand flex w-[clamp(110px,6.6vw,128px)] items-center justify-center gap-1 rounded-xl text-[clamp(13px,0.8vw,15px)]"
        >
          See more <ChevronRight className="size-4" />
        </Link>
      </div>
      <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((m) => (
            <motion.div
              key={m.title}
              layout
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <Link href="/media" className="group block rounded-xl bg-white p-1">
                <div className="relative overflow-hidden rounded-lg">
                  <RefImage k={m.image} tone="dark" className="aspect-[0.8] transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute top-1/2 left-1/2 flex size-9 -translate-1/2 items-center justify-center rounded-full bg-black/40 backdrop-blur-sm">
                    <Play className="size-4 fill-white text-white" />
                  </span>
                </div>
                <div className="px-3 pt-5 pb-6">
                  <p className="text-[12px] text-[#7b7e85]">{m.date}</p>
                  <p className="mt-2 text-[clamp(14px,0.95vw,18px)] leading-snug text-[#252629]">{m.title}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Community                                                          */
/* ------------------------------------------------------------------ */

export function Community() {
  return (
    <section className={cn("mt-[clamp(60px,7vw,130px)]", PGUTTER)}>
      <div className="grid gap-2 md:grid-cols-2">
        <Reveal className="flex min-h-[clamp(240px,20vw,400px)] flex-col items-center justify-center rounded-xl bg-white p-8 text-center">
          <p className="flex items-center gap-3 text-[clamp(24px,1.9vw,36px)] text-[#252629]">
            Join our community
            <span className="flex -space-x-2">
              {["#8b6b52", "#5a4b3e", "#a0583a"].map((c) => (
                <span key={c} className="size-7 rounded-full border-2 border-white" style={{ background: `radial-gradient(circle at 40% 35%,#e5c4a6,${c})` }} />
              ))}
            </span>
          </p>
          <p className="mt-2 text-[clamp(12px,0.8vw,15px)] text-[#7b7e85]">Join the Atom Quantum Vault community</p>
        </Reveal>
        <Reveal delay={0.06}>
          <a href={LINKS.telegram} target="_blank" rel="noopener noreferrer" className="group relative flex min-h-[clamp(240px,20vw,400px)] flex-col items-center justify-end overflow-hidden rounded-xl bg-white p-8">
            <motion.span
              className="absolute top-[18%] left-1/2 -translate-x-1/2"
              whileHover={{ rotate: -8, scale: 1.06 }}
            >
              <Send className="size-[clamp(70px,6vw,120px)] fill-[#252629] text-[#252629] transition-transform duration-500 group-hover:translate-x-2 group-hover:-translate-y-2" />
            </motion.span>
            <span className="text-[clamp(13px,0.85vw,16px)] text-[#252629]">Telegram</span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Centered CTA                                                       */
/* ------------------------------------------------------------------ */

export function OpportunityCta({
  title,
  accentWord,
  body,
  cta = "View ATQM Pack",
  href = "/tokens/atqm",
  accentColor = "var(--pa-text)",
}: {
  title: string;
  accentWord: string;
  body: string;
  cta?: string;
  href?: string;
  accentColor?: string;
}) {
  return (
    <section className={cn("py-[clamp(60px,7vw,130px)] text-center", PGUTTER)}>
      <Reveal>
        <h2 className="text-[clamp(28px,3.6vw,72px)] leading-tight text-[#252629] uppercase">
          {title} <span style={{ color: accentColor }}>{accentWord}</span>
        </h2>
        <p className="mt-3 text-[clamp(13px,0.85vw,16px)] text-[#7b7e85]">{body}</p>
        <Link href={href} className="btn-ink mt-8 inline-flex h-[clamp(44px,3vw,58px)] items-center gap-2 rounded-lg px-7 text-[clamp(13px,0.85vw,16px)] text-[#f4cf03]">
          {cta}
          <svg viewBox="0 0 20 20" className="size-5" fill="#f4cf03" aria-hidden>
            <path d="M3 8h14l-1.5 9h-11L3 8Zm3-1 4-4 4 4" stroke="#f4cf03" strokeWidth="1.5" fill="none" />
            <rect x="3" y="8" width="14" height="9" rx="1.5" />
          </svg>
        </Link>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Explore tile (big image card with a label and an Explore button)   */
/* ------------------------------------------------------------------ */

export function ExploreTile({
  image,
  label,
  href,
  big,
  tone = "dark",
  className,
  buttonTop,
}: {
  image: AssetKey;
  label: string;
  href: string;
  big?: string;
  tone?: "dark" | "light" | "warm" | "green" | "blue" | "red";
  className?: string;
  buttonTop?: boolean;
}) {
  return (
    <Reveal className={className}>
      <Link href={href} className="group relative block size-full overflow-hidden rounded-lg">
        <RefImage k={image} tone={tone} className="absolute inset-0 transition-transform duration-[1200ms] ease-out group-hover:scale-[1.04]" />
        {big && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[clamp(70px,14vw,270px)] leading-none font-black tracking-tight text-white/95">
            {big}
          </span>
        )}
        <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
        <span className="absolute bottom-[4%] left-[2.3%] text-[clamp(16px,1.6vw,30px)] text-white">{label}</span>
        <span
          className={cn(
            "absolute right-[2.3%] inline-flex h-[clamp(32px,2.1vw,40px)] items-center gap-2 rounded-md bg-white px-3 text-[clamp(12px,0.75vw,14px)] text-[#252629] transition-transform group-hover:-translate-y-0.5",
            buttonTop ? "top-[4%]" : "bottom-[4%]",
          )}
        >
          Explore <Maximize2 className="size-3.5" />
        </span>
      </Link>
    </Reveal>
  );
}

export { TokenIcon };
