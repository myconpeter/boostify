"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

import { RefImage } from "@/components/ref-image";
import { useT } from "@/lib/i18n";

export type HourLegion = { name: string; votes: number };

const KEY = "atomquantumvault-hour-update";
const EASE = [0.22, 1, 0.36, 1] as const;
// Top state per legion. Purchases are not tagged by state yet, so this is static.
const STATES = [
  ["Texas", "The Sword"],
  ["California", "The Shield"],
  ["New York", "The Key"],
];

/** Previous full hour in New York time, e.g. "12:30 PM" and "1:30 PM". */
function hourWindow(now: Date) {
  const fmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" });
  const end = new Date(now);
  end.setMinutes(30, 0, 0);
  if (end > now) end.setHours(end.getHours() - 1);
  const start = new Date(end.getTime() - 3_600_000);
  return [fmt.format(start), fmt.format(end)];
}

const titleCase = (s: string) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

/** "Legion Race: hour update" modal, shown once per session after a short delay. */
export function HourUpdate({ legions, delayMs = 5000 }: { legions: HourLegion[]; delayMs?: number }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [win, setWin] = useState<[string, string] | null>(null);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(KEY)) return;
    } catch {
      return;
    }
    const id = setTimeout(() => {
      setWin(hourWindow(new Date()) as [string, string]);
      setOpen(true);
    }, delayMs);
    return () => clearTimeout(id);
  }, [delayMs]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  function close() {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}
    setOpen(false);
  }

  const ranked = [...legions].sort((a, b) => b.votes - a.votes);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={close}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-white/40 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={t("hour.title")}
        >
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.45, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[640px]"
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="absolute -top-14 right-0 flex size-12 items-center justify-center rounded-full bg-white shadow-md transition-transform hover:rotate-90 sm:-right-12 sm:-top-12"
            >
              <X className="size-5 text-[#252629]" />
            </button>

            <div className="max-h-[calc(100vh-120px)] overflow-y-auto rounded-xl bg-white p-1">
              <RefImage k="hour-update" tone="warm" className="aspect-[1.78] rounded-lg" alt="The Legion Race" />
              <div className="px-8 pt-8 pb-7">
                <p className="text-[22px] text-[#252629]">{t("hour.title")}</p>
                <p className="mt-2 text-[14px] text-[#7b7e85]">{t("hour.window", { from: win?.[0] ?? "", to: win?.[1] ?? "" })}</p>

                <div className="mt-6">
                  {ranked.map((l, i) => (
                    <motion.div
                      key={l.name}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.25 + i * 0.08, duration: 0.4, ease: EASE }}
                      className="flex items-center justify-between border-b border-[#eceef1] py-3 last:border-b-0"
                    >
                      <span className="flex items-center gap-3 text-[15px] text-[#252629]">
                        <Medal place={i + 1} />
                        {titleCase(l.name)}
                      </span>
                      <span className="text-[14px] text-[#8a6a00] tabular-nums">
                        {Math.round(l.votes)} {t("hour.votes")}
                      </span>
                    </motion.div>
                  ))}
                </div>

                <p className="mt-6 text-[14px] text-[#7b7e85]">{t("hour.states")}</p>
                <div className="mt-2 space-y-2">
                  {STATES.map(([state, legion]) => (
                    <p key={state} className="rounded-lg bg-[#f6f7f9] px-4 py-2.5 text-[14px] text-[#252629]">
                      {state} <span className="text-[#7b7e85]">{t("hour.for")} {legion}</span>
                    </p>
                  ))}
                </div>

                <Link href="/legion-race" onClick={close} className="btn-brand mt-6 flex h-12 items-center justify-center rounded-md text-[15px]">
                  {t("nav.legion")}
                </Link>
                <Link href="/legion-race?rules=1" onClick={close} className="mx-auto mt-5 block w-fit border-b border-[#252629] text-[14px] text-[#252629]">
                  {t("hour.rules")}
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Medal({ place }: { place: number }) {
  const c = place === 1 ? ["#f8d77a", "#c99a17"] : place === 2 ? ["#e6e8ec", "#8f96a3"] : ["#e8b08a", "#a8622e"];
  return (
    <svg viewBox="0 0 32 34" className="size-8" aria-hidden>
      <path d="M9 24l-3 9 5-3 3 3 2-7zM23 24l3 9-5-3-3 3-2-7z" fill={c[1]} opacity=".75" />
      <circle cx="16" cy="14" r="12" fill={c[0]} stroke={c[1]} strokeWidth="1.6" />
      <text x="16" y="19" textAnchor="middle" fontSize="13" fill={c[1]} fontWeight="700">
        {place}
      </text>
    </svg>
  );
}
