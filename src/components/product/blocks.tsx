"use client";

import { externalProps, socialHref } from "@/lib/brand";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Lock, Maximize2, Send } from "lucide-react";

import { RefImage } from "@/components/ref-image";
import { Reveal } from "@/components/motion/reveal";
import type { AssetKey } from "@/content/assets";
import { PGUTTER, SocialIcon } from "@/components/product/kit";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ */
/* Forecast area chart                                                */
/* ------------------------------------------------------------------ */

export function ForecastChart({
  label,
  value,
  caption,
  points,
  years,
  ticks,
  entryIndex = 1,
}: {
  label: string;
  value: string;
  caption: string;
  /** y values, one per x step */
  points: number[];
  years: string[];
  ticks: number[];
  entryIndex?: number;
}) {
  const W = 1000;
  const H = 200;
  const max = Math.max(...ticks) * 1.05;
  const xs = points.map((_, i) => 40 + (i / (points.length - 1)) * (W - 40));
  const ys = points.map((v) => H - (v / max) * H);
  const line = xs.map((x, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${ys[i].toFixed(1)}`).join(" ");
  const area = `${line} L${W} ${H} L40 ${H} Z`;

  return (
    <Reveal className="rounded-xl bg-white p-4">
      <div className="flex justify-between text-[clamp(12px,0.75vw,14px)] text-[#b5b8bd]">
        <span>{label}</span>
        <span>{caption}</span>
      </div>
      <p className="mt-6 text-[clamp(22px,1.5vw,28px)] text-[#252629]">{value}</p>
      <div className="relative mt-3">
        <svg viewBox={`0 0 ${W} ${H + 30}`} className="w-full overflow-visible" aria-hidden>
          <defs>
            <linearGradient id="fc-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--pa)" stopOpacity=".18" />
              <stop offset="1" stopColor="var(--pa)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((t) => (
            <text key={t} x="0" y={H - (t / max) * H + 4} fontSize="11" fill="#b5b8bd">
              {t}
            </text>
          ))}
          <motion.path d={area} fill="url(#fc-fill)" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, delay: 0.6 }} />
          <motion.path
            d={line}
            fill="none"
            stroke="var(--pa)"
            strokeWidth="1.6"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.6, ease: EASE }}
          />
          <line x1={xs[entryIndex]} x2={xs[entryIndex]} y1="0" y2={ys[entryIndex]} stroke="var(--pa)" strokeWidth="1.4" />
          <circle cx={xs[entryIndex]} cy={ys[entryIndex]} r="3.5" fill="#fff" stroke="var(--pa)" strokeWidth="1.4" />
          {years.map((y, i) => (
            <text key={y} x={40 + (i / (years.length - 1)) * (W - 70)} y={H + 26} fontSize="11" fill="#b5b8bd">
              {y}
            </text>
          ))}
        </svg>
        <span
          className="absolute -translate-x-1/2 rounded-md bg-[var(--pa)] px-2 py-1 text-[12px] whitespace-nowrap text-[var(--pa-fg)]"
          style={{ left: `${(xs[entryIndex] / W) * 100}%`, top: `${((ys[entryIndex] - 38) / (H + 30)) * 100}%` }}
        >
          Entry point
        </span>
      </div>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/* Agent terminal                                                     */
/* ------------------------------------------------------------------ */

export function Terminal({ title, lines }: { title: string; lines: Array<[string, string]> }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? lines.length : 0);

  useEffect(() => {
    if (!inView || reduce) return;
    let i = 0;
    const id = setInterval(() => {
      i += 1;
      setShown(i);
      if (i >= lines.length) clearInterval(id);
    }, 380);
    return () => clearInterval(id);
  }, [inView, reduce, lines.length]);

  return (
    <div ref={ref} className="h-full min-h-[300px] rounded-xl bg-[#1f1f21] p-4 font-mono text-[clamp(12px,0.9vw,17px)] text-[#e8e9ec]">
      <div className="flex items-center gap-2">
        <span className="size-2.5 rounded-full bg-[#ff5f57]" />
        <span className="size-2.5 rounded-full bg-[#febc2e]" />
        <span className="size-2.5 rounded-full bg-[#28c840]" />
        <span className="ml-5 tracking-wide text-[#9aa4d6]">{title}</span>
      </div>
      <div className="mt-5 space-y-2.5">
        {lines.slice(0, shown).map(([k, v]) => (
          <motion.p key={k} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="grid grid-cols-[90px_1fr] gap-2">
            <span>{k}</span>
            <span>· {v}</span>
          </motion.p>
        ))}
        {shown < lines.length && <span className="inline-block h-4 w-2 animate-pulse bg-[#e8e9ec]" />}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dotted DNA helix                                                   */
/* ------------------------------------------------------------------ */

export function HelixDots({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const color = getComputedStyle(c).getPropertyValue("--pa").trim() || "#2231d3";
    let t = 0;
    let raf = 0;
    const seeds = Array.from({ length: 1600 }, () => [Math.random(), Math.random() * 2 - 1, Math.random() < 0.5 ? 0 : Math.PI] as const);
    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const { width, height } = c.getBoundingClientRect();
      c.width = width * dpr;
      c.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = color;
      for (const [u, jitter, phase] of seeds) {
        const y = u * height;
        const a = u * Math.PI * 3.2 + t + phase;
        const x = width / 2 + Math.sin(a) * width * 0.28 + jitter * 14;
        const depth = (Math.cos(a) + 1) / 2;
        ctx.globalAlpha = 0.15 + depth * 0.55;
        ctx.fillRect(x, y + jitter * 6, 1.4, 1.4);
      }
      if (!reduce) {
        t += 0.006;
        raf = requestAnimationFrame(draw);
      }
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [reduce]);
  return <canvas ref={ref} className={cn("-rotate-[28deg]", className)} aria-hidden />;
}

/* ------------------------------------------------------------------ */
/* Project card                                                       */
/* ------------------------------------------------------------------ */

export function ProjectCard({
  image,
  title,
  pills,
  disabled,
  tone = "light",
  href = "#",
}: {
  image: AssetKey;
  title: string;
  pills: string[];
  disabled?: boolean;
  tone?: "dark" | "light" | "warm" | "green" | "blue" | "red";
  href?: string;
}) {
  return (
    <Reveal>
      <Link
        href={disabled ? "#" : href}
        aria-disabled={disabled}
        className={cn("group relative block aspect-[1.69] overflow-hidden rounded-lg", disabled && "pointer-events-none")}
      >
        <RefImage k={image} tone={tone} className={cn("absolute inset-0 transition-transform duration-[1200ms] group-hover:scale-[1.04]", disabled && "blur-[6px] grayscale")} />
        <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 to-transparent" />
        <span className={cn("absolute top-[4%] right-[2.5%] inline-flex h-[clamp(32px,2.1vw,40px)] items-center gap-2 rounded-md px-3 text-[clamp(12px,0.75vw,14px)]", disabled ? "bg-white/40 text-[#b5b8bd]" : "bg-white text-[#252629]")}>
          Explore <Maximize2 className="size-3.5" />
        </span>
        <span className="absolute bottom-[19%] left-[3.5%] flex flex-wrap gap-1">
          {pills.map((p) => (
            <span key={p} className="rounded-full border border-white/25 bg-white/15 px-2 py-1 text-[clamp(11px,0.7vw,13px)] text-white backdrop-blur-md">
              {p}
            </span>
          ))}
        </span>
        <span className="absolute bottom-[6%] left-[3.5%] text-[clamp(15px,1vw,19px)] text-white">{title}</span>
      </Link>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/* Small note strip with an accent icon                               */
/* ------------------------------------------------------------------ */

export function NoteStrip({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <Reveal className={cn("flex items-center gap-4 rounded-xl bg-white px-3 py-3", className)}>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-[var(--pa-soft)]">
        <svg viewBox="0 0 16 16" className="size-3.5" fill="var(--pa)" aria-hidden>
          <path d="M8 1c1 2.5 4 4 4 7.5A4 4 0 0 1 4 8.5C4 7 5 6 5.5 5c.3 1.5 1.2 2 1.2 2S6.5 3.5 8 1Z" />
        </svg>
      </span>
      {children && <p className="text-[clamp(12px,0.75vw,14px)] text-[#252629]">{children}</p>}
    </Reveal>
  );
}

export function ClosedButton({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex h-10 items-center gap-2 rounded-md bg-[#f6f7f9] px-3 text-[clamp(12px,0.75vw,14px)] text-[#b5b8bd]", className)}>
      Purchases are closed <Lock className="size-3.5 fill-[#b5b8bd]" />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Community with Telegram / Instagram / Facebook tiles               */
/* ------------------------------------------------------------------ */

export function CommunityGrid({ caption = "100,000 people already watching this portfolio" }: { caption?: string }) {
  return (
    <section className={cn("mt-[clamp(60px,7vw,130px)]", PGUTTER)}>
      <div className="grid gap-2 md:grid-cols-2">
        <Reveal className="flex min-h-[300px] flex-col items-center justify-center rounded-xl bg-white p-8 text-center">
          <p className="flex items-center gap-3 text-[clamp(24px,1.9vw,36px)] text-[#252629]">
            Join our community
            <span className="flex -space-x-2">
              {["#8b6b52", "#5a4b3e", "#a0583a"].map((c) => (
                <span key={c} className="size-7 rounded-full border-2 border-white" style={{ background: `radial-gradient(circle at 40% 35%,#e5c4a6,${c})` }} />
              ))}
            </span>
          </p>
          <p className="mt-2 text-[clamp(12px,0.8vw,15px)] text-[#7b7e85]">{caption}</p>
        </Reveal>
        <div className="grid grid-cols-2 gap-2">
          <Tile kind="telegram" label="Telegram" className="col-span-2" />
          <Tile kind="instagram" label="Instagram" />
          <Tile kind="facebook" label="Facebook" />
        </div>
      </div>
    </section>
  );
}

function Tile({ kind, label, className }: { kind: "telegram" | "instagram" | "facebook"; label: string; className?: string }) {
  return (
    <Reveal className={className}>
      <a href={socialHref(kind)} {...externalProps(socialHref(kind))} className="group flex h-full min-h-[140px] flex-col items-center justify-center gap-3 rounded-xl bg-white text-[clamp(12px,0.8vw,15px)] text-[#252629] transition-colors hover:bg-[#fafbfc]">
        <span className="transition-transform duration-300 group-hover:-translate-y-1">
          {kind === "telegram" ? <Send className="size-6 fill-current" /> : <SocialIcon kind={kind} className="size-6" />}
        </span>
        {label}
      </a>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/* Stat tile with an arrowed range                                    */
/* ------------------------------------------------------------------ */

export function RangeStat({ from, to, caption }: { from: string; to?: string; caption: string }) {
  return (
    <Reveal className="flex min-h-[clamp(120px,6.5vw,124px)] flex-col rounded-xl bg-white p-4">
      <p className="text-[clamp(15px,1vw,19px)] text-[#252629]">
        {from}
        {to && (
          <>
            <span className="mx-2 text-[#c4c6cb]">→</span>
            <span className="text-[var(--pa-text)]">{to}</span>
          </>
        )}
      </p>
      <p className="mt-auto text-[clamp(12px,0.75vw,14px)] leading-[1.4] text-[#7b7e85]">{caption}</p>
    </Reveal>
  );
}
