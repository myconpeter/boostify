"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Play, X } from "lucide-react";

import { RefImage } from "@/components/ref-image";
import { TokenIcon } from "@/components/token-icon";
import { Reveal } from "@/components/motion/reveal";
import { assetSrc, type AssetKey } from "@/content/assets";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Page gutter used by every section on the reference. */
export const GUTTER = "px-[clamp(16px,2.7vw,52px)]";
const H2 = "text-[clamp(34px,4vw,56px)] leading-[1.08] tracking-[-0.01em] text-[#252629]";
const LEAD = "text-[clamp(15px,1.2vw,17px)] leading-[1.45] text-[#7b7e85]";

export function Gold({ children }: { children: React.ReactNode }) {
  return <span className="text-[var(--pa-text)]">{children}</span>;
}

/* ------------------------------------------------------------------ */
/* Hero                                                               */
/* ------------------------------------------------------------------ */

export function Hero() {
  const reduce = useReducedMotion();
  return (
    <section className={cn("relative overflow-hidden pb-14", GUTTER)}>
      <div className="relative min-h-[clamp(420px,43vw,640px)]">
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.96, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.1, ease: EASE }}
          className="pointer-events-none absolute top-[6%] right-[-1%] w-[min(1020px,74%)] max-md:relative max-md:top-0 max-md:mt-6 max-md:w-full"
        >
          <motion.div
            animate={reduce ? undefined : { y: [0, -10, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          >
            <RefImage
              k="hero-island"
              alt="The ATOM ecosystem island"
              priority
              tone="light"
              label="Ecosystem island render"
              className="aspect-[1.95] rounded-[50%] bg-transparent"
              imgClassName="object-contain"
            />
          </motion.div>
        </motion.div>

        <div className="relative z-10 max-md:absolute max-md:top-0">
          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
            className="text-[clamp(44px,4.6vw,88px)] leading-[1.04] tracking-[-0.015em] text-[#252629]"
          >
            ATQM for a
            <br />
            <Gold>post-quantum</Gold>
            <br />
            <Gold>ecosystem</Gold>
          </motion.h1>
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.12, ease: EASE }}
            className="mt-5 max-w-[640px] text-[clamp(15px,1.25vw,24px)] leading-[1.38] text-[#252629]"
          >
            ATQM is designed for transactions on Atom Quantum,
            <br className="max-sm:hidden" /> a network being built around post-quantum cryptography.
          </motion.p>
        </div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.22, ease: EASE }}
          className="relative z-10 mt-10 md:absolute md:bottom-[9%] md:left-0 md:mt-0"
        >
          <Link
            href="/atqm"
            className="btn-brand inline-flex h-[clamp(50px,3.9vw,75px)] w-[clamp(260px,23vw,443px)] items-center justify-center gap-4 rounded-lg text-[clamp(17px,1.3vw,25px)]"
          >
            Explore ATQM
            <ArrowUpRight className="size-[1.1em]" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Section heading with a right-hand lead paragraph                   */
/* ------------------------------------------------------------------ */

export function SectionHead({
  eyebrow,
  title,
  lead,
  action,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <Reveal className={cn("grid items-end gap-6 px-[clamp(0px,2.3vw,32px)] md:grid-cols-[auto_1fr]", className)}>
      <div>
        {eyebrow && <p className="mb-2 text-[16px] text-[#7b7e85]">{eyebrow}</p>}
        <h2 className={H2}>{title}</h2>
      </div>
      <div className="md:pl-10">
        {lead && <p className={cn(LEAD, "max-w-[600px]")}>{lead}</p>}
        {action}
      </div>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/* Expo videos                                                        */
/* ------------------------------------------------------------------ */

export type VideoCard = { key: AssetKey; title: string; overlay: string; overlaySub?: string };

export const EXPO_VIDEOS: VideoCard[] = [
  { key: "video-belarus", title: "What surprised our guests about Belarus?", overlay: "IMPRESSION", overlaySub: "OF BELARUS" },
  { key: "video-expo", title: "How would you describe the scale of ATOM GLOBAL AI EXPO?", overlay: "IMPRESSION", overlaySub: "OF EXPO" },
  { key: "video-green-valley", title: "The moment we introduced Green Valley", overlay: "GREEN VALLEY", overlaySub: "STARTS HERE" },
  { key: "video-dre-london", title: "Dre London’s first time in Minsk!", overlay: "DRE LONDON", overlaySub: "INTERVIEW" },
  { key: "video-day-3", title: "Day 3 at ATOM GLOBAL AI EXPO", overlay: "DAY 3", overlaySub: "ATOM GLOBAL AI EXPO" },
  { key: "video-roundtable", title: "ATOM’s biggest partners, together for the first time", overlay: "THE ATOM", overlaySub: "ROUNDTABLE" },
];

export function ExpoVideos() {
  const [open, setOpen] = useState<VideoCard | null>(null);
  return (
    <section className={cn("pt-[clamp(64px,10vw,180px)]", GUTTER)}>
      <SectionHead
        eyebrow="ATOM Global AI Expo / 16–18.10"
        title={
          <>
            ATOM projects at <Gold>Expo</Gold>
          </>
        }
        lead="The event brought the community together around ATOM projects. Watch highlights from Expo."
      />
      <div className="mt-10 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {EXPO_VIDEOS.map((v, i) => (
          <motion.button
            key={v.key}
            type="button"
            onClick={() => setOpen(v)}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease: EASE }}
            className="group relative aspect-[1.13] overflow-hidden rounded-lg text-left text-white"
          >
            <RefImage k={v.key} tone="dark" className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.04]" imgClassName="grayscale" />
            {!hasAsset(v.key) && <PosterTitle top={v.overlay} sub={v.overlaySub} />}
            <span className="absolute top-6 left-6 text-[14px]">Video</span>
            <span className="absolute inset-0 flex items-center justify-center">
              <Play className="size-5 fill-white transition-transform duration-300 group-hover:scale-125" />
            </span>
            <span className="absolute inset-x-6 bottom-6 text-[clamp(17px,1.45vw,21px)] leading-[1.4] [text-shadow:0_1px_8px_rgb(0_0_0/.5)]">
              {v.title}
            </span>
          </motion.button>
        ))}
      </div>
      <VideoDialog item={open} onClose={() => setOpen(null)} />
    </section>
  );
}

function hasAsset(k: AssetKey) {
  return Boolean(assetSrc(k));
}

function PosterTitle({ top, sub }: { top: string; sub?: string }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[9%] text-center">
      <p className="bg-gradient-to-b from-white to-white/55 bg-clip-text text-[clamp(34px,4.2vw,64px)] leading-none font-black tracking-tight whitespace-nowrap text-transparent">
        {top}
      </p>
      {sub && <p className="mt-1 text-[clamp(16px,2vw,30px)] italic tracking-wide text-white/90">{sub}</p>}
    </div>
  );
}

function VideoDialog({ item, onClose }: { item: VideoCard | null; onClose: () => void }) {
  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.94, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl overflow-hidden rounded-xl bg-black"
          >
            <RefImage k={item.key} tone="dark" className="aspect-video" video />
            <div className="flex items-center justify-between gap-4 p-5 text-white">
              <p className="text-[18px]">{item.title}</p>
              <button type="button" onClick={onClose} aria-label="Close" className="flex size-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
                <X className="size-5" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Ecosystem map                                                      */
/* ------------------------------------------------------------------ */

type MapNode = {
  id: string;
  label: string;
  /** Box in a 1323 x 627 canvas. */
  x: number;
  y: number;
  w: number;
  h: number;
  href: string;
  kind: "token" | "tile" | "center" | "side";
  image?: AssetKey;
  gradient?: string;
  slug?: string;
  title?: string;
};

const MAP_NODES: MapNode[] = [
  { id: "jggl", label: "JGGL", x: 379, y: 55, w: 110, h: 132, href: "/jggl", kind: "token", slug: "jggl", gradient: "linear-gradient(135deg,#ff7a1f,#ff3d17)" },
  { id: "arteki", label: "ARTEKI", x: 513, y: 55, w: 110, h: 132, href: "/arteki", kind: "token", slug: "arteki", gradient: "linear-gradient(135deg,#6fd8ff,#36bdf0)" },
  { id: "atleta", label: "ATLETA", x: 647, y: 55, w: 110, h: 132, href: "/atleta", kind: "token", slug: "atleta", gradient: "linear-gradient(135deg,#5866ff,#2231d3)" },
  { id: "imba", label: "IMBA", x: 781, y: 55, w: 110, h: 132, href: "/imba", kind: "token", slug: "imba", gradient: "linear-gradient(135deg,#ff4f86,#d9174f)" },
  { id: "ixo", label: "iXo", x: 232, y: 226, w: 110, h: 137, href: "/atqm", kind: "side", title: "ATQM", image: "logo-ixo" },
  { id: "atqm", label: "ATQM", x: 535, y: 237, w: 210, h: 135, href: "/atqm", kind: "center", image: "ecosystem-atqm" },
  { id: "cognisphere", label: "Cognisphere", x: 979, y: 141, w: 111, h: 138, href: "/expo", kind: "side", title: "Cognisphere" },
  { id: "green-valley", label: "Green Valley", x: 979, y: 330, w: 111, h: 138, href: "/expo", kind: "side", title: "GREEN VALLEY", image: "ecosystem-green-valley" },
  { id: "med", label: "ATQM MED", x: 355, y: 432, w: 161, h: 137, href: "/med", kind: "tile", title: "MED", image: "ecosystem-med" },
  { id: "agtech", label: "ATQM AGTECH", x: 555, y: 435, w: 161, h: 137, href: "/agtech", kind: "tile", title: "AGTECH", image: "ecosystem-agtech" },
  { id: "mobile", label: "ATQM MOBILE", x: 755, y: 430, w: 161, h: 137, href: "/mobile", kind: "tile", title: "MOBILE", image: "ecosystem-mobile" },
];

// Yellow connectors from the centre card, in canvas coordinates.
const MAP_LINES = [
  "M640 237 C 640 205, 434 215, 434 187",
  "M590 237 V 187",
  "M703 237 V 187",
  "M745 305 C 836 305, 836 215, 836 187",
  "M535 305 H 342",
  "M745 305 C 880 305, 880 268, 979 266",
  "M745 305 C 880 305, 880 345, 979 343",
  "M535 330 C 435 330, 435 400, 435 432",
  "M640 372 V 435",
  "M745 330 C 835 330, 835 400, 835 430",
];

export function EcosystemMap() {
  return (
    <section className={cn("pt-[clamp(64px,8vw,140px)]", GUTTER)}>
      <Reveal className="grid items-end gap-6 px-[clamp(0px,2.3vw,32px)] md:grid-cols-[minmax(0,620px)_1fr]">
        <div>
          <p className="mb-2 text-[16px] tracking-wide text-[#7b7e85]">ATOM ECOSYSTEM</p>
          <h2 className={H2}>
            ATOM brings together projects in AI, medicine, agricultural technology and digital products.
          </h2>
        </div>
        <div className="md:pl-6">
          <Link href="/expo" className="btn-brand inline-flex h-[54px] items-center rounded-lg px-9 text-[17px]">
            View the EXPO Pack
          </Link>
        </div>
      </Reveal>

      <Reveal className="mt-10 overflow-x-auto rounded-xl bg-[#1f1f21]">
        <EcosystemCanvas className="min-w-[860px]" />
      </Reveal>
    </section>
  );
}

/** The node-and-connector map, reusable inside other dark cards. */
export function EcosystemCanvas({ className }: { className?: string }) {
  return (
    <div className={cn("relative mx-auto aspect-[1323/627]", className)}>
      <svg viewBox="0 0 1323 627" className="absolute inset-0 size-full" fill="none" aria-hidden>
        {MAP_LINES.map((d, i) => (
          <motion.path
            key={i}
            d={d}
            stroke="#f4cf03"
            strokeWidth="1.6"
            initial={{ pathLength: 0, opacity: 0 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, delay: 0.3 + i * 0.06, ease: EASE }}
            style={{ filter: "drop-shadow(0 0 3px rgb(244 207 3 / .55))" }}
          />
        ))}
      </svg>
      {MAP_NODES.map((n, i) => (
        <motion.div
          key={n.id}
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 + i * 0.05, ease: EASE }}
          className="absolute"
          style={{ left: `${(n.x / 1323) * 100}%`, top: `${(n.y / 627) * 100}%`, width: `${(n.w / 1323) * 100}%`, height: `${(n.h / 627) * 100}%` }}
        >
          <Link
            href={n.href}
            className="group flex size-full flex-col rounded-md border border-[#4a4226]/70 bg-[#252527] p-[6%] shadow-[0_0_18px_-6px_rgb(244_207_3/.35)] transition-[border-color,box-shadow] hover:border-[#f4cf03]/80 hover:shadow-[0_0_26px_-4px_rgb(244_207_3/.55)]"
          >
            <MapNodeBody node={n} />
          </Link>
        </motion.div>
      ))}
    </div>
  );
}

function MapNodeBody({ node: n }: { node: MapNode }) {
  if (n.kind === "token") {
    return (
      <>
        <span className="flex aspect-[1.3] w-full items-center justify-center rounded-sm" style={{ background: n.gradient }}>
          <TokenIcon slug={n.slug!} gradient="transparent" className="size-9 shadow-none" />
        </span>
        <span className="mt-auto text-center text-[7px] tracking-wide text-[#7b7e85]">{n.label}</span>
      </>
    );
  }
  if (n.kind === "center") {
    return (
      <>
        <RefImage k={n.image!} tone="warm" className="aspect-[2.6] w-full rounded-sm" label="ATQM" />
        <span className="mt-1.5 flex items-center justify-between text-[11px] text-[#c4c6cb]">
          ATQM
          <span className="flex -space-x-1">
            <span className="size-3.5 rounded-full border border-[#252527] bg-white" />
            <span className="size-3.5 rounded-full border border-[#252527] bg-[#ff5a1f]" />
            <span className="rounded-full bg-[#3a3a3c] px-1 text-[7px] leading-[14px] text-white">+3</span>
          </span>
        </span>
        <span className="mt-auto flex h-[14%] items-center justify-center rounded-[3px] bg-white text-[6px] text-[#252629]">
          Buy pack ›
        </span>
      </>
    );
  }
  if (n.kind === "tile") {
    return (
      <>
        <span className="relative block aspect-[2] w-full overflow-hidden rounded-sm">
          <RefImage k={n.image!} tone="dark" className="absolute inset-0" />
          {!hasAsset(n.image!) && (
            <span className="absolute inset-0 flex items-center justify-center text-[22px] font-black tracking-tight text-white/90">{n.title}</span>
          )}
        </span>
        <span className="mt-2 text-[7px] tracking-wide text-[#7b7e85]">{n.label}</span>
      </>
    );
  }
  // side cards: iXo / Cognisphere / Green Valley
  return (
    <>
      <span className="flex aspect-[1.4] w-full items-center justify-center overflow-hidden rounded-sm bg-[#111]">
        {n.id === "green-valley" ? (
          <span className="text-center font-serif text-[13px] leading-tight tracking-[0.12em] text-[#e9e2cc]">GREEN<br />VALLEY</span>
        ) : n.id === "ixo" ? (
          <span className="flex items-center gap-1 text-[12px] font-semibold tracking-[0.2em] text-white">
            ATQM <span className="rounded-full bg-[#f4cf03] px-1 text-[8px] text-[#252629]">iXo</span>
          </span>
        ) : (
          <span className="text-[9px] font-semibold text-white">◈ Cognisphere</span>
        )}
      </span>
      <span className="mt-2 flex items-center justify-between text-[6px] text-[#7b7e85]">
        {n.label}
        <span className="text-[5px] text-white/80">New</span>
      </span>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Green Valley / iXo / Cognisphere                                   */
/* ------------------------------------------------------------------ */

type Venture = {
  key: string;
  name: string;
  subtitle: string;
  body: string;
  chip: string;
  image: AssetKey;
  caption: string;
  cells: Array<{ pill?: string; title: string; body: string }>;
};

const VENTURES: Venture[] = [
  {
    key: "green-valley",
    name: "Green Valley",
    subtitle: "Technology gets a place of its own.",
    body: "Green Valley is a planned AI/IT cluster in Belarus, bringing workspaces, labs and people together. The land has been purchased and work on the project has begun; the visuals show the intended future.",
    chip: "Land purchased · work under way",
    image: "green-valley",
    caption: "Green Valley · Concept visualisation",
    cells: [
      { pill: "Value for people", title: "The right people, closer to your idea.", body: "Green Valley is planned as a place where technology teams can work alongside specialists and potential partners. Shared workspaces and labs are intended to make collaboration easier." },
      { pill: "Commercial potential", title: "Services for resident teams", body: "The planned business model combines shared workspaces and labs with services for resident teams. Joint technology projects could provide another source of demand. Its development will depend on attracting teams and opening facilities." },
      { title: "What we are building", body: "The planned cluster includes workspaces and labs, with shared places to meet. A digital service is envisaged to help teams find relevant specialists." },
      { title: "Where it began", body: "The project aims to shorten the path from meeting and exchanging knowledge to working together. Spaces and routes are designed around those encounters." },
      { title: "What sets it apart", body: "Physical space and digital discovery of specialists are designed as one experience. Shared spaces create reasons to meet; a service could help teams find the people a task needs." },
      { title: "Where it stands", body: "Land for Green Valley has been purchased, and work on the project has begun. The film and renders show the architectural vision, not completed buildings or operating facilities." },
    ],
  },
  {
    key: "ixo",
    name: "iXo",
    subtitle: "A personal AI for everyday problems.",
    body: "iXo is the personal AI assistant inside the ATOM ecosystem. You start with one question, and iXo helps take it from there, from planning to getting things done.",
    chip: "In development",
    image: "ixo",
    caption: "iXo · Product preview",
    cells: [
      { pill: "Value for people", title: "Start with one question.", body: "iXo is designed to turn a single request into a clear plan, so people spend less time searching and more time acting." },
      { pill: "Commercial potential", title: "Services around the assistant", body: "The planned model combines the assistant with paid services from ecosystem partners. Its development will depend on adoption and on partners joining the platform." },
      { title: "What we are building", body: "A conversational assistant connected to ATOM products, able to answer, recommend and complete tasks in one place." },
      { title: "Where it began", body: "iXo grew out of the idea that most real-life problems start with a simple question that deserves a useful answer." },
      { title: "What sets it apart", body: "iXo is built inside the ecosystem, so it can work with ATOM products directly instead of sending people elsewhere." },
      { title: "Where it stands", body: "iXo is in development. Videos and previews show the intended experience, not a finished product." },
    ],
  },
  {
    key: "cognisphere",
    name: "Cognisphere",
    subtitle: "Shared infrastructure for AI teams.",
    body: "Cognisphere is planned as the computing and research layer of the ATOM ecosystem, giving teams the resources they need to build and test AI products.",
    chip: "Concept stage",
    image: "cognisphere",
    caption: "Cognisphere · Concept visualisation",
    cells: [
      { pill: "Value for people", title: "Resources without the overhead.", body: "Cognisphere is intended to give teams access to computing and research capacity without building it themselves." },
      { pill: "Commercial potential", title: "Capacity for resident teams", body: "The planned model offers computing and research services to teams inside the ecosystem. Its development will depend on demand from those teams." },
      { title: "What we are building", body: "A shared layer of computing, data and research tools connected to Green Valley and other ATOM projects." },
      { title: "Where it began", body: "Teams across the ecosystem need the same resources. Cognisphere aims to provide them once, for everyone." },
      { title: "What sets it apart", body: "It is designed together with the physical cluster, so teams can move between the lab and the computing layer easily." },
      { title: "Where it stands", body: "Cognisphere is at concept stage. Visuals show the intended direction, not operating facilities." },
    ],
  },
];

export function Ventures() {
  const [active, setActive] = useState(VENTURES[0].key);
  const v = VENTURES.find((x) => x.key === active)!;

  return (
    <section className={cn("pt-[clamp(64px,8vw,140px)]", GUTTER)}>
      <SectionHead
        title={
          <>
            From personal AI to a place
            <br />
            <Gold>for technology teams</Gold>
          </>
        }
        lead="Explore the products and infrastructure being developed within ATOM. Each project’s current stage is shown below."
      />

      <Reveal className="mt-10 grid overflow-hidden rounded-xl bg-white lg:grid-cols-[350px_1fr]">
        <div className="flex flex-col">
          {VENTURES.map((x) => {
            const open = x.key === active;
            return (
              <div key={x.key} className="border-b border-[#eceef1]">
                <button type="button" onClick={() => setActive(x.key)} className="w-full px-6 pt-7 pb-6 text-left">
                  <span className={cn("block text-[clamp(28px,2.6vw,36px)] leading-tight transition-colors", open ? "text-[#252629]" : "text-[#7b7e85] hover:text-[#252629]")}>
                    {x.name}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-6">
                        <p className="text-[22px] leading-[1.35] text-[#252629]">{x.subtitle}</p>
                        <p className="mt-2 text-[16px] leading-[1.5] text-[#7b7e85]">{x.body}</p>
                        <span className="mt-4 inline-flex rounded-full bg-[#f6f7f9] px-3 py-2 text-[17px] text-[#252629]">{x.chip}</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={v.key}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col"
          >
            <div className="relative">
              <RefImage k={v.image} tone="dark" className="aspect-[2.08]" label={v.caption} />
              <Play className="absolute top-1/2 left-1/2 size-5 -translate-1/2 fill-white text-white" />
              <span className="absolute bottom-4 left-4 text-[16px] text-white [text-shadow:0_1px_6px_rgb(0_0_0/.6)]">{v.caption}</span>
            </div>
            <div className="grid flex-1 sm:grid-cols-2">
              {v.cells.map((c, i) => (
                <div key={i} className={cn("border-[#eceef1] px-6 py-6 max-sm:border-b sm:border-b", i % 2 === 0 && "sm:border-r")}>
                  {c.pill && <span className="mb-4 inline-flex rounded-full bg-[#fbefaa] px-3 py-2 text-[17px] leading-none text-[#252629]">{c.pill}</span>}
                  <p className="text-[22px] leading-tight text-[#252629]">{c.title}</p>
                  <p className="mt-4 text-[16px] leading-[1.5] text-[#7b7e85]">{c.body}</p>
                </div>
              ))}
            </div>
            <Link href="/expo" className="btn-brand flex h-[57px] items-center justify-center gap-3 text-[17px]">
              View the EXPO Pack <ArrowUpRight className="size-5" />
            </Link>
          </motion.div>
        </AnimatePresence>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* How it works                                                       */
/* ------------------------------------------------------------------ */

const STEPS = [
  { n: 1, title: "Create Your Account", body: "Register to unlock access to all platform features." },
  { n: 2, title: "Discover Projects", body: "Compare ecosystems, token utilities, and development roadmaps." },
  { n: 3, title: "Purchase Tokens", body: "Choose a project and complete your participation securely." },
  { n: 4, title: "Track Your Portfolio", body: "Monitor your holdings, staking, and platform activity." },
];

const ORBIT = [
  { slug: "arteki", x: 17, y: 26, g: "linear-gradient(135deg,#6fd8ff,#36bdf0)" },
  { slug: "imba", x: 67, y: 20, g: "linear-gradient(135deg,#ff4f86,#d9174f)" },
  { slug: "imba", x: 23, y: 37, g: "linear-gradient(135deg,#ff4f86,#d9174f)" },
  { slug: "jggl", x: 76, y: 36, g: "linear-gradient(135deg,#ff8a1f,#ff3d17)" },
  { slug: "atqm", x: 50, y: 43, g: "linear-gradient(180deg,#3a3b3f,#151618)" },
  { slug: "jggl", x: 6, y: 60, g: "linear-gradient(135deg,#ff8a1f,#ff3d17)" },
  { slug: "atleta", x: 89, y: 60, g: "linear-gradient(135deg,#5866ff,#2231d3)" },
];

export function HowItWorks() {
  const reduce = useReducedMotion();
  return (
    <section className={cn("pt-[clamp(64px,8vw,130px)]", GUTTER)}>
      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Reveal className="relative min-h-[460px] overflow-hidden rounded-xl bg-white">
          <h2 className={cn(H2, "px-8 pt-8")}>
            <span className="text-[#f4cf03]">How</span> it works
          </h2>
          <svg viewBox="0 0 654 630" preserveAspectRatio="none" className="absolute inset-0 size-full" fill="none" aria-hidden>
            {[230, 310, 400].map((r, i) => (
              <ellipse key={r} cx="327" cy={760 - i * 10} rx={r + 150} ry={r + 110} stroke="#eef0f2" strokeWidth="1.2" />
            ))}
          </svg>
          {ORBIT.map((o, i) => (
            <motion.span
              key={i}
              className="absolute"
              style={{ left: `${o.x}%`, top: `${o.y}%` }}
              initial={{ opacity: 0, scale: 0.6 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15 + i * 0.08, ease: EASE }}
            >
              <motion.span
                className="block"
                animate={reduce ? undefined : { y: [0, -6, 0] }}
                transition={{ duration: 4 + (i % 3), repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }}
              >
                <TokenIcon slug={o.slug} gradient={o.g} className="size-[56px] shadow-[0_8px_18px_-6px_rgb(0_0_0/.35)] ring-4 ring-white/70" />
              </motion.span>
            </motion.span>
          ))}
        </Reveal>

        <div className="grid gap-2 sm:grid-cols-2">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.07} className="flex min-h-[230px] flex-col rounded-xl bg-white p-6 lg:min-h-[310px]">
              <span className="text-[40px] leading-none text-[#252629]">{s.n}</span>
              <div className="mt-auto">
                <p className="text-[22px] text-[#252629]">{s.title}</p>
                <p className="mt-2 text-[17px] leading-[1.4] text-[#7b7e85]">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard preview carousel                                         */
/* ------------------------------------------------------------------ */

const DASH_SLIDES = [
  { title: "Overview", body: "Your key portfolio metrics at a glance. Track your assets, activity, and rewards from one place.", image: "dashboard-overview" as AssetKey },
  { title: "Tokens", body: "Every token you hold, with balances, prices and market value in one list.", image: "dashboard-tokens" as AssetKey },
  { title: "Collective", body: "Follow the collective purchases you have joined and how close each one is to its goal.", image: "dashboard-collective" as AssetKey },
  { title: "Staking", body: "See your staking positions, lock periods and accrued rewards.", image: "dashboard-staking" as AssetKey },
  { title: "Referrals", body: "Share your link, see who joined, and track the rewards you earn.", image: "dashboard-referrals" as AssetKey },
];

export function DashboardPreview() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const slide = DASH_SLIDES[i];
  const go = (d: number) => {
    setDir(d);
    setI((v) => (v + d + DASH_SLIDES.length) % DASH_SLIDES.length);
  };

  return (
    <section className={cn("pt-[clamp(64px,8vw,116px)]", GUTTER)}>
      <div className="grid gap-2 lg:grid-cols-[462px_1fr]">
        <Reveal className="flex flex-col rounded-xl bg-white p-10">
          <span className="inline-flex self-start rounded-full bg-[#f6f7f9] px-4 py-2 text-[17px] text-[#252629]">Your dashboard</span>
          <h2 className="mt-6 text-[clamp(32px,2.9vw,40px)] leading-[1.2] text-[#252629]">
            Take Control
            <br />
            of Your Portfolio
          </h2>
          <p className="mt-6 text-[17px] leading-[1.4] text-[#7b7e85]">
            Stay on top of your token holdings, staking positions, collective purchases, and portfolio activity with real-time insights in one place.
          </p>
          <Link href="/dashboard" className="btn-brand mt-12 inline-flex h-[54px] w-[233px] items-center justify-center rounded-lg text-[17px] lg:mt-auto">
            Check dashboard
          </Link>
        </Reveal>

        <Reveal delay={0.08} className="overflow-hidden rounded-xl bg-white p-10 pb-0">
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="text-[22px] text-[#252629]">
                <span className="tabular-nums">{i + 1}</span>
                <span className="text-[#c4c6cb]"> / {DASH_SLIDES.length}</span>
                <span className="ml-4">{slide.title}</span>
              </p>
              <p className="mt-4 max-w-[540px] text-[17px] leading-[1.4] text-[#7b7e85]">{slide.body}</p>
            </div>
            <div className="flex shrink-0 gap-3">
              <button type="button" onClick={() => go(-1)} aria-label="Previous" className="flex size-[54px] items-center justify-center rounded-lg bg-[#f6f7f9] text-[#c4c6cb] transition-colors hover:text-[#252629]">
                <ChevronLeft className="size-5" />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Next" className="flex size-[54px] items-center justify-center rounded-lg bg-[#f6f7f9] text-[#252629]">
                <ChevronRight className="size-5" />
              </button>
            </div>
          </div>

          <div className="relative mt-8 overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false} custom={dir}>
              <motion.div
                key={i}
                custom={dir}
                initial={{ x: dir * 80, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: dir * -80, opacity: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                {hasAsset(slide.image) ? (
                  <RefImage k={slide.image} tone="light" className="aspect-[1.55] rounded-t-lg border border-b-0 border-[#eceef1]" imgClassName="object-cover object-top" />
                ) : (
                  <MiniDashboard tab={slide.title} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** Live-rendered stand-in for the dashboard screenshot. */
function MiniDashboard({ tab }: { tab: string }) {
  const items = ["Overview", "Tokens", "My offers", "Collective", "Referrals", "Staking", "History", "Settings"];
  return (
    <div className="aspect-[1.55] overflow-hidden rounded-t-lg border border-b-0 border-[#eceef1] bg-[#f6f7f9] text-[#252629]">
      <div className="flex items-center justify-between border-b border-[#eceef1] bg-white px-5 py-3">
        <span className="font-wordmark text-[13px] font-[800]">BOOSTYFI</span>
        <span className="flex items-center gap-2 text-[9px]">
          <span className="rounded-full border border-[#eceef1] px-2 py-1">EN</span>
          <span className="rounded-full bg-[#252629] px-3 py-1 text-white">John</span>
        </span>
      </div>
      <div className="grid h-full grid-cols-[150px_1fr]">
        <div className="space-y-1 bg-white p-4 text-[10px]">
          {items.map((it) => (
            <div key={it} className={cn("flex items-center gap-2 rounded px-2 py-1.5", it === tab && "bg-[#fffbe5]")}>
              <span className={cn("size-3 rounded-full", it === tab ? "bg-[#f4cf03]" : "bg-[#e3e5e8]")} />
              {it}
            </div>
          ))}
        </div>
        <div className="space-y-2 p-4">
          <div className="grid grid-cols-[1fr_2.4fr] gap-2">
            <div className="rounded-md bg-white p-3">
              <p className="text-[18px]">$0K</p>
              <p className="mt-4 text-[7px] text-[#7b7e85]">Actual paid</p>
            </div>
            <div className="rounded-md bg-white p-3 text-[8px]">
              <p className="flex justify-between"><span>🏆 Insider</span><span className="text-[#7b7e85]">Check ›</span></p>
              <div className="mt-2 h-0.5 w-full bg-[#eceef1]"><div className="h-full w-1/4 bg-[#f4cf03]" /></div>
              <p className="mt-2 flex justify-between"><span>$0K</span><span>$200K</span></p>
            </div>
          </div>
          <div className="rounded-md bg-white p-3">
            <p className="text-[7px] text-[#7b7e85]">Total balance · Market value</p>
            <p className="mt-1 text-[14px]">$0K <span className="text-[9px] text-[#1fae5b]">▲12%</span></p>
            <svg viewBox="0 0 300 80" className="mt-2 h-24 w-full" preserveAspectRatio="none">
              <defs>
                <linearGradient id="dg" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#1fae5b" stopOpacity=".35" />
                  <stop offset="1" stopColor="#1fae5b" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0 75 L40 55 L90 45 L130 28 L190 30 L240 10 L300 18 V80 H0Z" fill="url(#dg)" />
              <path d="M0 75 L40 55 L90 45 L130 28 L190 30 L240 10 L300 18" stroke="#1fae5b" strokeWidth="1.5" fill="none" />
              <line x1="130" x2="130" y1="0" y2="80" stroke="#1fae5b" strokeWidth=".8" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* AI assistant band                                                  */
/* ------------------------------------------------------------------ */

export function AssistantBand() {
  const prompts = [
    { t: "Show me ATQM", x: "24%", y: "18%" },
    { t: "Help me buy ATQM pack", x: "28%", y: "43%" },
    { t: "What is BoostyFi?", x: "47%", y: "69%" },
  ];
  return (
    <section className={cn("pt-[clamp(64px,8vw,116px)]", GUTTER)}>
      <Reveal className="assistant-wash relative grid overflow-hidden rounded-xl lg:grid-cols-[1fr_1fr]">
        <div className="relative z-10 p-10">
          <span className="inline-flex rounded-full bg-[#f6f7f9] px-2 py-2 text-[17px] leading-none text-[#252629]">AI Assistant</span>
          <h2 className="mt-5 text-[clamp(30px,2.9vw,40px)] leading-tight text-[#252629]">
            Everything you need. <span className="text-[#f4cf03]">Just ask.</span>
          </h2>
          <p className="mt-4 max-w-[540px] text-[17px] leading-[1.4] text-[#7b7e85]">
            Your BoostyFi AI Assistant helps you understand products, discover opportunities, navigate the platform, and complete actions — directly from the chat.
          </p>
          <Link href="/assistant" className="btn-brand mt-10 inline-flex h-[54px] w-[233px] items-center justify-center gap-2.5 rounded-lg text-[17px]">
            Ask BoostyFi AI
            <span className="flex size-5 items-center justify-center rounded-full bg-[#252629]">
              <span className="block h-[2px] w-2 rounded bg-[#f4cf03] shadow-[0_3px_0_#f4cf03]" />
            </span>
          </Link>
        </div>
        <div className="relative min-h-[260px]">
          <svg viewBox="0 0 640 360" preserveAspectRatio="none" className="absolute inset-0 size-full" fill="none" aria-hidden>
            <path d="M40 40 C 70 80, 90 87, 160 87" stroke="#f4cf03" strokeOpacity=".55" />
            <path d="M310 87 H 330 C 380 87, 400 60, 430 40" stroke="#f4cf03" strokeOpacity=".55" />
            <path d="M510 40 C 540 80, 570 87, 640 87" stroke="#f4cf03" strokeOpacity=".4" />
            <path d="M400 178 H 640" stroke="#f4cf03" strokeOpacity=".55" />
            <path d="M150 320 C 180 280, 220 270, 300 270" stroke="#f4cf03" strokeOpacity=".4" />
            <path d="M500 320 C 530 280, 570 270, 640 270" stroke="#f4cf03" strokeOpacity=".4" />
          </svg>
          {prompts.map((p, i) => (
            <motion.span
              key={p.t}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 + i * 0.15, duration: 0.5, ease: EASE }}
              className="absolute"
              style={{ left: p.x, top: p.y }}
            >
              <Link href="/assistant" className="relative inline-flex rounded-md border border-[#f4cf03]/70 bg-white px-4 py-3 text-[15px] text-[#252629] shadow-[0_4px_14px_-6px_rgb(244_207_3/.6)] transition-transform hover:-translate-y-0.5">
                {p.t}
                <span className="absolute top-1/2 -right-[5px] size-2.5 -translate-y-1/2 rotate-45 bg-[#f4cf03]" />
                {i === 2 && <span className="absolute top-1/2 -left-[5px] size-2.5 -translate-y-1/2 rotate-45 bg-[#f4cf03]" />}
                {i === 0 && <span className="absolute top-1/2 -left-[5px] size-2.5 -translate-y-1/2 rotate-45 bg-[#f4cf03]" />}
              </Link>
            </motion.span>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                */
/* ------------------------------------------------------------------ */

export function Faq({
  items,
  title,
  managerTitle,
  defaultOpen = 2,
}: {
  items: Array<{ id: string; question: string; answer: string }>;
  title?: React.ReactNode;
  managerTitle?: React.ReactNode;
  defaultOpen?: number;
}) {
  const [open, setOpen] = useState<string | null>(items[defaultOpen]?.id ?? null);
  return (
    <section className={cn("pt-[clamp(64px,8vw,116px)]", GUTTER)}>
      <div className="grid gap-2 lg:grid-cols-[430px_1fr]">
        <Reveal className="card-brand-glow flex min-h-[420px] flex-col rounded-xl p-2">
          <h2 className="px-4 pt-4 text-[clamp(40px,4vw,56px)] leading-[1.12] text-[#252629]">
            {title ?? (
              <>
                We&apos;ve got
                <br />
                <span className="text-white">answers</span>
              </>
            )}
          </h2>
          <div className="mt-auto rounded-lg bg-white p-4">
            <div className="flex items-center gap-3">
              <span className="flex size-[62px] shrink-0 items-center justify-center rounded-lg bg-[#252629]">
                <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="#f4cf03" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
                  <rect x="3" y="13" width="4" height="6" rx="1.5" />
                  <rect x="17" y="13" width="4" height="6" rx="1.5" />
                </svg>
              </span>
              <div>
                <p className="text-[22px] text-[#252629]">
                  {managerTitle ?? (
                    <>
                      Need help? <Gold>Ask a manager</Gold>
                    </>
                  )}
                </p>
                <p className="text-[17px] text-[#252629]">Your personal manager</p>
              </div>
            </div>
            <Link href="#contact" onClick={openContact} className="btn-brand mt-4 flex h-[54px] items-center justify-center rounded-lg text-[17px]">
              Connect
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.06} className="overflow-hidden rounded-xl bg-white">
          {items.map((it) => {
            const isOpen = open === it.id;
            return (
              <div key={it.id} className={cn("border-b transition-colors", isOpen ? "border-[#f4cf03]" : "border-[#eceef1]", "last:border-b-0")}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : it.id)}
                  className={cn("flex w-full items-center justify-between gap-6 px-8 pt-9 text-left transition-[padding]", isOpen ? "pb-4" : "pb-9")}
                  aria-expanded={isOpen}
                >
                  <span className={cn("text-[22px] transition-colors", isOpen ? "text-[#252629]" : "text-[#7b7e85]")}>{it.question}</span>
                  <ChevronDown className={cn("size-5 shrink-0 text-[#252629] transition-transform duration-300", isOpen && "rotate-180")} strokeWidth={2.2} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <p className="px-8 pb-9 text-[17px] leading-[1.45] whitespace-pre-line text-[#7b7e85]">{it.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}

function openContact(e: React.MouseEvent) {
  e.preventDefault();
  window.dispatchEvent(new CustomEvent("open-contact"));
}

/* ------------------------------------------------------------------ */
/* Post-quantum closer                                                */
/* ------------------------------------------------------------------ */

export function QuantumCloser() {
  return (
    <section className={cn("pt-[clamp(80px,10vw,150px)] pb-[clamp(80px,10vw,160px)] text-center", GUTTER)}>
      <Reveal>
        <p className="text-[16px] tracking-wide text-[#7b7e85]">ATOM QUANTUM</p>
        <h2 className={cn(H2, "mt-5")}>
          Post-quantum protection
          <br />
          <Gold>for your digital assets</Gold>
        </h2>
        <p className={cn(LEAD, "mx-auto mt-6 max-w-[1280px]")}>
          Before a transfer can go through, Atom Quantum verifies a digital signature. The network uses signatures designed to resist forgery even by attackers using quantum computers.
        </p>
        <p className={cn(LEAD, "mt-4")}>ATQM is the network’s native token, designed to pay transaction fees.</p>
      </Reveal>
    </section>
  );
}
