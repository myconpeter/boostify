"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronUp, Copy, Check, Eye, EyeOff } from "lucide-react";

import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Segmented tab strip with a sliding grey pill, as used across the app. */
export function Segmented({
  tabs,
  value,
  onChange,
  id,
  className,
}: {
  tabs: string[];
  value: string;
  onChange: (v: string) => void;
  id: string;
  className?: string;
}) {
  return (
    <div className={cn("inline-flex max-w-full overflow-x-auto rounded-lg bg-white p-1 [scrollbar-width:none]", className)}>
      {tabs.map((t) => (
        <button key={t} type="button" onClick={() => onChange(t)} className="relative z-10 shrink-0 rounded-md px-4 py-3 text-[clamp(15px,0.95vw,18px)] whitespace-nowrap text-[#252629] sm:px-5">
          {value === t && <motion.span layoutId={id} transition={{ duration: 0.35, ease: EASE }} className="absolute inset-0 -z-10 rounded-md bg-[#eceef1]" />}
          {t}
        </button>
      ))}
    </div>
  );
}

/** Tabs that switch between server-rendered panels passed as children. */
export function TabPanels({ tabs, id, children, className }: { tabs: string[]; id: string; children: React.ReactNode[]; className?: string }) {
  const [tab, setTab] = useState(tabs[0]);
  const i = tabs.indexOf(tab);
  return (
    <div className={className}>
      <Segmented tabs={tabs} value={tab} onChange={setTab} id={id} />
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="mt-4">
          {children[i]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/** The ATQM / iXo card on Overview: balance with a collapse toggle. */
export function AtqmCard({ balance }: { balance: number }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="rounded-xl bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex h-12 items-center gap-1.5 rounded-lg bg-[#252629] px-4 text-[18px] tracking-[0.18em] text-white">
          AT<span className="relative">Q</span>M
          <svg viewBox="0 0 48 24" className="ml-1 h-5 w-auto" aria-hidden>
            <rect x="1" y="2" width="46" height="20" rx="10" fill="#f4cf03" />
            <circle cx="12" cy="12" r="6" fill="none" stroke="#252629" strokeWidth="2.4" />
            <path d="M20 6l8 12M28 6l-8 12" stroke="#252629" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="36" cy="12" r="5.5" fill="none" stroke="#252629" strokeWidth="2.4" />
          </svg>
        </span>
        <span className="flex items-center gap-4">
          <span className="text-[clamp(17px,1.15vw,22px)] text-[#252629] tabular-nums">
            {balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-[#7b7e85]">ATQM</span>
          </span>
          <button type="button" onClick={() => setOpen((v) => !v)} aria-label={open ? "Collapse" : "Expand"} className="flex size-10 items-center justify-center rounded-lg bg-[#f6f7f9]">
            <ChevronUp className={cn("size-4 transition-transform", !open && "rotate-180")} />
          </button>
        </span>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
              <p className="text-[clamp(15px,0.95vw,18px)] text-[#252629]">Check if you’re eligible to access iXo.</p>
              <Link href="/dashboard/offers" className="btn-brand inline-flex h-14 items-center rounded-lg px-6 text-[clamp(15px,0.95vw,18px)]">
                Check My Eligibility to Receive a Promo Code
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function CopyButton({ value, disabled }: { value: string; disabled?: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        } catch {}
      }}
      className="btn-brand inline-flex h-14 items-center justify-center gap-2 rounded-lg px-5 text-[clamp(15px,0.95vw,18px)] whitespace-nowrap disabled:opacity-50"
    >
      {done ? "Copied" : "Copy link"} {done ? <Check className="size-4" /> : <Copy className="size-4" />}
    </button>
  );
}

/** Eye toggle that masks a figure (Tokens page). */
export function Reveal({ children, size = "size-4" }: { children: React.ReactNode; size?: string }) {
  const [shown, setShown] = useState(true);
  return (
    <span className="inline-flex items-center gap-2">
      <span className={cn("transition-[filter]", !shown && "blur-[6px] select-none")}>{children}</span>
      <button type="button" onClick={() => setShown((v) => !v)} aria-label={shown ? "Hide" : "Show"} className="text-[#252629]">
        {shown ? <Eye className={size} /> : <EyeOff className={size} />}
      </button>
    </span>
  );
}

/** Section with a chevron + title + count that collapses its content. */
export function Collapsible({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <section>
      <button type="button" onClick={() => setOpen((v) => !v)} className="flex items-center gap-4 py-2 text-[clamp(19px,1.25vw,24px)] text-[#252629]">
        <ChevronUp className={cn("size-4 transition-transform", !open && "rotate-180")} />
        {title} <span className="text-[#c4c6cb]">{count}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden">
            <div className="pt-6 pb-2">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/** Promo code field on My offers. No codes exist yet, so every check reports invalid. */
export function PromoCheck() {
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex gap-2">
        <input
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setMsg(null);
          }}
          placeholder="Enter your promo code"
          className="h-14 w-[240px] rounded-lg border border-[#eceef1] bg-[#f6f7f9] px-6 text-[clamp(15px,0.95vw,18px)] outline-none placeholder:text-[#7b7e85] focus:border-[#252629]"
        />
        <button
          type="button"
          disabled={!code.trim()}
          onClick={() => setMsg("This promo code is not valid or has expired.")}
          className="h-14 rounded-lg bg-[#f6f7f9] px-3 text-[clamp(15px,0.95vw,18px)] text-[#7b7e85] enabled:text-[#252629] enabled:hover:bg-[#eceef1]"
        >
          Check code
        </button>
      </div>
      {msg && <p className="text-[14px] text-[#e5484d]">{msg}</p>}
    </div>
  );
}
