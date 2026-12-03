import { LINKS } from "@/lib/brand";
import Link from "next/link";
import {
  ArrowUpRight,
  MessagesSquare,
  Play,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Shared                                                             */
/* ------------------------------------------------------------------ */

export function Section({
  children,
  className,
  bleed = false,
}: {
  children: React.ReactNode;
  className?: string;
  bleed?: boolean;
}) {
  return (
    <section className={cn("px-4 sm:px-6", className)}>
      <div className={cn("mx-auto", bleed ? "max-w-none" : "max-w-[1400px]")}>
        {children}
      </div>
    </section>
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-3 text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
      {children}
    </p>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    concept: { label: "Concept", className: "bg-accent text-muted-foreground" },
    in_development: {
      label: "In development",
      className: "bg-warning/15 text-foreground",
    },
    demo: { label: "Demo", className: "bg-accent text-muted-foreground" },
    mvp: { label: "MVP in development", className: "bg-warning/15" },
    live: { label: "Live", className: "bg-positive/15" },
    closed: { label: "Closed", className: "bg-accent text-muted-foreground" },
  };
  const s = map[status] ?? map.concept;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium",
        s.className,
      )}
    >
      {s.label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                               */
/* ------------------------------------------------------------------ */

export function Hero({
  symbol,
  slug,
}: {
  symbol: string;
  slug: string;
}) {
  return (
    <Section className="pt-10 pb-6 sm:pt-16">
      <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <h1 className="text-[40px] leading-[1.04] font-semibold tracking-[-0.03em] sm:text-[56px] lg:text-[64px]">
            {symbol} for a
            <br />
            <span className="text-project">connected</span>
            <br />
            ecosystem
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted-foreground">
            One token settles fees, secures staking, and carries weight across
            every project on the platform. Built to hold the ecosystem
            together as it grows.
          </p>
          <Button
            asChild
            className="mt-7 h-11 rounded-full bg-project px-6 font-semibold text-project-foreground hover:bg-project/90"
          >
            <Link href={`/tokens/${slug}`}>
              Explore {symbol}
              <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </div>

        <HeroVisual />
      </div>
    </Section>
  );
}

/** Original isometric "district" illustration. All SVG, no assets. */
function HeroVisual() {
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-ink">
      <svg viewBox="0 0 400 300" className="size-full">
        <defs>
          <linearGradient id="hero-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="white" stopOpacity="0.1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#hero-sky)" />

        {/* ground plane */}
        <ellipse
          cx="200"
          cy="206"
          rx="165"
          ry="62"
          fill="white"
          fillOpacity="0.045"
        />
        <ellipse
          cx="200"
          cy="206"
          rx="165"
          ry="62"
          fill="none"
          stroke="white"
          strokeOpacity="0.12"
        />

        {/* blocks */}
        {[
          { x: 128, y: 170, w: 44, h: 30, d: 26 },
          { x: 180, y: 158, w: 52, h: 42, d: 30 },
          { x: 240, y: 176, w: 38, h: 24, d: 22 },
          { x: 150, y: 196, w: 34, h: 18, d: 18 },
          { x: 214, y: 200, w: 46, h: 16, d: 16 },
        ].map((b, i) => (
          <g key={i}>
            <path
              d={`M${b.x} ${b.y} l${b.w} -${b.d / 2} l${b.d} ${b.d / 2} l-${b.w} ${b.d / 2} Z`}
              fill="white"
              fillOpacity="0.14"
            />
            <path
              d={`M${b.x} ${b.y} l0 ${b.h} l${b.w} ${b.d / 2} l0 -${b.h} Z`}
              fill="white"
              fillOpacity="0.07"
            />
            <path
              d={`M${b.x + b.w} ${b.y + b.d / 2} l${b.d} -${b.d / 2} l0 ${b.h} l-${b.d} ${b.d / 2} Z`}
              fill="white"
              fillOpacity="0.04"
            />
          </g>
        ))}

        {/* accent beacon */}
        <circle cx="206" cy="142" r="9" className="fill-project" />
        <circle
          cx="206"
          cy="142"
          r="18"
          className="fill-project"
          opacity="0.22"
        />
        <line
          x1="206"
          y1="151"
          x2="206"
          y2="196"
          className="stroke-project"
          strokeOpacity="0.5"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Round banner                                                       */
/* ------------------------------------------------------------------ */

export function RoundBanner() {
  return (
    <Section className="py-6">
      <div className="rounded-2xl border border-hairline bg-surface-raised p-6 sm:p-8">
        <span className="inline-flex rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold text-brand-foreground">
          The round has been extended
        </span>
        <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_1.1fr] sm:items-end">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            The final window.
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            This is the last stretch of the round. Join the ecosystem, or add
            to the position you already hold, before it closes.
          </p>
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Media grid                                                         */
/* ------------------------------------------------------------------ */

export function MediaGrid({
  items,
}: {
  items: Array<{ id: string; title: string; publishedAt: Date }>;
}) {
  return (
    <Section className="py-14">
      <div className="mb-7 grid gap-3 sm:grid-cols-[1fr_1fr] sm:items-end">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-[40px]">
          Projects on <span className="text-project">film</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          Walkthroughs, field footage and interviews from across the
          ecosystem.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {items.map((item, i) => (
          <article
            key={item.id}
            className={cn(
              "group relative aspect-[16/10] overflow-hidden rounded-xl bg-ink",
              i === 0 && "lg:row-span-1",
            )}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
            <div
              className="absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(115deg, rgba(255,255,255,0.08) 0 2px, transparent 2px 9px)",
              }}
            />
            <span className="absolute top-3 left-3 rounded bg-black/50 px-1.5 py-0.5 text-[10px] font-medium text-white/90 backdrop-blur">
              Video
            </span>
            <span className="absolute top-1/2 left-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 backdrop-blur transition-transform group-hover:scale-110">
              <Play className="size-4 fill-white text-white" />
            </span>
            <h3 className="absolute right-3 bottom-3 left-3 text-[13px] leading-snug font-medium text-white">
              {item.title}
            </h3>
          </article>
        ))}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Ecosystem                                                          */
/* ------------------------------------------------------------------ */

export function EcosystemIntro({ roundSlug }: { roundSlug: string }) {
  return (
    <Section className="py-14">
      <Eyebrow>The ecosystem</Eyebrow>
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <h2 className="max-w-2xl text-3xl leading-[1.14] font-semibold tracking-tight sm:text-[42px]">
          One platform bringing together projects in health, agriculture,
          mobile software and sport.
        </h2>
        <div className="lg:pb-2">
          <Button
            asChild
            className="h-11 rounded-full bg-brand px-6 font-semibold text-brand-foreground hover:bg-brand/90"
          >
            <Link href={`/rounds/${roundSlug}`}>View the Summit Pack</Link>
          </Button>
        </div>
      </div>
    </Section>
  );
}

export function ProjectShowcase({
  projects,
}: {
  projects: Array<{
    id: string;
    slug: string;
    name: string;
    symbol: string;
    tagline: string | null;
    summary: string | null;
    sector: string | null;
    status: string;
    themeKey: string;
  }>;
}) {
  return (
    <Section className="py-14">
      <h2 className="mb-8 max-w-xl text-3xl font-semibold tracking-tight sm:text-[40px]">
        From a single idea to a working business
      </h2>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((p) => (
          <Link
            key={p.id}
            href={`/tokens/${p.slug}`}
            className={cn(
              `theme-${p.themeKey}`,
              "group flex flex-col overflow-hidden rounded-2xl border border-hairline bg-surface-raised transition-shadow hover:shadow-lg hover:shadow-black/5",
            )}
          >
            <div className="relative aspect-[16/9] overflow-hidden bg-ink">
              <div className="absolute inset-0 bg-project opacity-[0.16]" />
              <svg viewBox="0 0 320 180" className="absolute inset-0 size-full">
                <circle
                  cx="160"
                  cy="96"
                  r="52"
                  className="fill-project"
                  opacity="0.85"
                />
                <text
                  x="160"
                  y="106"
                  textAnchor="middle"
                  className="fill-project-foreground"
                  style={{ font: "700 26px system-ui" }}
                >
                  {p.symbol}
                </text>
              </svg>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <div className="mb-2 flex items-center gap-2">
                <StatusPill status={p.status} />
                <span className="text-[11px] text-muted-foreground">
                  {p.sector}
                </span>
              </div>
              <h3 className="text-lg font-semibold tracking-tight">{p.name}</h3>
              <p className="mt-1 text-sm font-medium">{p.tagline}</p>
              <p className="mt-2 line-clamp-3 flex-1 text-[13px] leading-relaxed text-muted-foreground">
                {p.summary}
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-project">
                Explore
                <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* How it works                                                       */
/* ------------------------------------------------------------------ */

const STEPS = [
  {
    n: "1",
    title: "Create your account",
    body: "Register in under a minute to unlock every part of the platform.",
    href: "/register",
  },
  {
    n: "2",
    title: "Discover projects",
    body: "Compare each project's stage, sector and roadmap before you commit.",
    href: "/tokens",
  },
  {
    n: "3",
    title: "Take a position",
    body: "Join a collective round or buy a fixed pack. The price is the same for everyone in the pool.",
    href: "/tokens",
  },
  {
    n: "4",
    title: "Track your portfolio",
    body: "Follow holdings, staking rewards and activity from one dashboard.",
    href: "/dashboard",
  },
];

export function HowItWorks() {
  return (
    <Section className="py-14">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.4fr]">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-[40px]">
            <span className="text-project">How</span> it works
          </h2>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Four steps from signing up to holding a position you can track.
          </p>
        </div>

        <div className="grid gap-px overflow-hidden rounded-2xl border border-hairline bg-hairline sm:grid-cols-2">
          {STEPS.map((s) => (
            <Link
              key={s.n}
              href={s.href}
              className="group flex min-h-[172px] flex-col bg-surface-raised p-6 transition-colors hover:bg-accent/50"
            >
              <span className="text-3xl font-semibold text-project">{s.n}</span>
              <h3 className="mt-auto text-base font-semibold">{s.title}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                {s.body}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* AI assistant                                                       */
/* ------------------------------------------------------------------ */

const PROMPTS = [
  "Show me VRTX",
  "Help me join the Summit Pack",
  "What is Atom Quantum Vault?",
];

export function AssistantBand() {
  return (
    <Section className="py-14">
      <div className="grid gap-8 rounded-3xl bg-brand p-8 text-brand-foreground sm:p-12 lg:grid-cols-[1fr_1fr] lg:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase opacity-70">
            <Sparkles className="size-3.5" />
            AI assistant
          </span>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-[42px]">
            Everything you need.
            <br />
            <span className="opacity-55">Just ask.</span>
          </h2>
          <p className="mt-4 max-w-sm text-sm leading-relaxed opacity-75">
            The assistant knows the catalog, your holdings and how every
            mechanic on the platform works. Ask it anything, or have it walk
            you through a purchase.
          </p>
          <Button
            asChild
            className="mt-7 h-11 rounded-full bg-ink px-6 font-semibold text-ink-foreground hover:bg-ink/90"
          >
            <Link href="/assistant">
              <MessagesSquare className="size-4" />
              Ask Atom Quantum Vault AI
            </Link>
          </Button>
        </div>

        <div className="flex flex-col gap-3">
          {PROMPTS.map((p, i) => (
            <div
              key={p}
              className={cn(
                "rounded-2xl bg-brand-foreground/8 px-5 py-3.5 text-sm font-medium backdrop-blur",
                i === 1 && "ml-auto w-[85%]",
                i === 2 && "w-[70%]",
              )}
            >
              {p}
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                */
/* ------------------------------------------------------------------ */

export function Faq({
  items,
}: {
  items: Array<{ id: string; question: string; answer: string }>;
}) {
  return (
    <Section className="py-14">
      <div className="grid gap-8 lg:grid-cols-[0.8fr_1.6fr]">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-[40px]">
            We&apos;ve got
            <br />
            <span className="text-muted-foreground">answers</span>
          </h2>

          <div className="mt-6 rounded-2xl border border-hairline bg-surface-raised p-5">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-project text-project-foreground">
                <MessagesSquare className="size-4" />
              </span>
              <div>
                <p className="text-sm font-semibold">Need help?</p>
                <p className="text-xs text-muted-foreground">
                  Talk to a person, not a script.
                </p>
              </div>
            </div>
            <Button
              asChild
              className="mt-4 h-10 w-full rounded-full bg-project font-semibold text-project-foreground hover:bg-project/90"
            >
              <a href={LINKS.telegram} target="_blank" rel="noopener noreferrer">Connect</a>
            </Button>
          </div>
        </div>

        <Accordion
          type="single"
          collapsible
          className="divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-surface-raised"
        >
          {items.map((f) => (
            <AccordionItem key={f.id} value={f.id} className="border-0 px-5">
              <AccordionTrigger className="py-5 text-left text-[15px] font-medium hover:no-underline">
                {f.question}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground">
                {f.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Closing band                                                       */
/* ------------------------------------------------------------------ */

export function SecurityBand() {
  return (
    <Section className="py-16">
      <div className="mx-auto max-w-3xl text-center">
        <Eyebrow>Custody and controls</Eyebrow>
        <h2 className="text-3xl font-semibold tracking-tight sm:text-[42px]">
          Clear records for
          <br />
          <span className="text-project">every position you hold</span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Every movement on the platform writes an immutable ledger entry you
          can inspect. Balances, rounds, staking and rewards all reconcile
          against the same record.
        </p>
        <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-hairline px-4 py-2 text-xs font-medium">
          <ShieldCheck className="size-3.5 text-positive" />
          Append-only audit trail
        </span>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------ */
/* Sticky buy bar                                                     */
/* ------------------------------------------------------------------ */

export function StickyBuyBar({
  roundName,
  roundSlug,
  symbol,
}: {
  roundName: string;
  roundSlug: string;
  symbol: string;
}) {
  return (
    <div className="sticky bottom-0 z-30 border-t border-hairline bg-brand">
      <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-3 sm:px-6">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-foreground/10 text-[10px] font-bold text-brand-foreground">
          {symbol.slice(0, 2)}
        </span>
        <p className="truncate text-sm font-semibold text-brand-foreground">
          Buy {roundName}
        </p>
        <Button
          asChild
          size="sm"
          className="ml-auto h-9 shrink-0 rounded-full bg-ink px-5 text-ink-foreground hover:bg-ink/90"
        >
          <Link href={`/rounds/${roundSlug}`}>Buy</Link>
        </Button>
      </div>
    </div>
  );
}
