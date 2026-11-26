"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

const B = "text-[clamp(15px,0.95vw,18px)]";
const KEY = "atomquantumvault-notification-prefs";
const ROWS = [
  { id: "news", label: "News", desc: "Platform updates and project announcements." },
  { id: "offers", label: "Offers", desc: "Exclusive deals, token launches, and limited-time promotions." },
  { id: "orders", label: "Orders", desc: "Purchase, payment, and transaction updates." },
] as const;

/** On/Off toggles per channel. Saved per browser until a server-side store exists. */
export function NotificationPrefs() {
  const [prefs, setPrefs] = useState<Record<string, boolean>>({ news: true, offers: true, orders: true });
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setPrefs(JSON.parse(raw));
    } catch {}
  }, []);
  const set = (id: string, v: boolean) => {
    const next = { ...prefs, [id]: v };
    setPrefs(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  };
  return (
    <div className="mt-10 rounded-xl bg-white px-6">
      {ROWS.map((r, i) => (
        <div key={r.id} className={cn("flex flex-wrap items-center justify-between gap-4 py-6", i < ROWS.length - 1 && "border-b border-[#eceef1]")}>
          <span className="text-[clamp(19px,1.25vw,24px)] text-[#252629]">{r.label}</span>
          <span className="flex items-center gap-6">
            <span className={cn(B, "text-[#7b7e85]")}>{r.desc}</span>
            <span className="flex rounded-lg bg-[#f6f7f9] p-1">
              {[true, false].map((v) => (
                <button key={String(v)} type="button" onClick={() => set(r.id, v)} aria-pressed={prefs[r.id] === v} className={cn(B, "relative z-10 w-[76px] rounded-md py-3 text-[#252629]")}>
                  {prefs[r.id] === v && <motion.span layoutId={`np-${r.id}`} className="absolute inset-0 -z-10 rounded-md bg-[#e5e7eb]" />}
                  {v ? "On" : "Off"}
                </button>
              ))}
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}
