"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { TokenIcon } from "@/components/token-icon";
import { cn } from "@/lib/utils";

const TABS = [
  { sym: "JGGL", slug: "jggl", g: "linear-gradient(135deg,#ff8a1f,#ff3d17)" },
  { sym: "ATLA", slug: "atleta", g: "linear-gradient(135deg,#5866ff,#2231d3)" },
  { sym: "TEKI", slug: "arteki", g: "linear-gradient(135deg,#6fd8ff,#36bdf0)" },
];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const B = "text-[clamp(15px,0.95vw,18px)]";

/** Token tabs over a blurred schedule preview with a "Coming soon" bar. */
export function VestingTabs() {
  const [tab, setTab] = useState("JGGL");
  return (
    <>
      <div className="mt-8 flex gap-2">
        {TABS.map((t) => (
          <button key={t.sym} type="button" onClick={() => setTab(t.sym)} className={cn(B, "relative flex h-14 items-center gap-2 rounded-lg px-4", tab === t.sym ? "text-[#252629]" : "bg-white text-[#252629]")}>
            {tab === t.sym && <motion.span layoutId="vest-tab" className="btn-brand absolute inset-0 -z-0 rounded-lg" />}
            <TokenIcon slug={t.slug} gradient={t.g} className="relative size-6" />
            <span className="relative">{t.sym}</span>
          </button>
        ))}
      </div>
      <div className="mt-6 rounded-xl bg-white p-6">
        <p className={cn(B, "rounded-lg bg-[#f6f7f9] py-5 text-center text-[clamp(18px,1.25vw,24px)] text-[#252629]")}>Coming soon</p>
        <div aria-hidden className="pointer-events-none mt-4 space-y-4 blur-[6px] select-none">
          <div className="rounded-lg bg-[#fffbe5] p-6">
            <p className="text-[14px] text-[#7b7e85]">Available to claim</p>
            <p className="mt-2 text-[48px] text-[#252629]">0.00 {tab}</p>
            <p className="mt-8 flex gap-8 text-[14px] text-[#7b7e85]">
              <span>● Claimed 0.00 {tab}</span>
              <span>● Available to claim 0.00 {tab}</span>
              <span>● Still locked 0.00 {tab}</span>
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {["Total", "Still locked", "Claimed"].map((l) => (
              <div key={l} className="rounded-lg bg-[#f6f7f9] p-6">
                <p className="text-[22px]">0.00 {tab}</p>
                <p className="mt-6 text-[14px] text-[#7b7e85]">{l}</p>
              </div>
            ))}
          </div>
          <div className="rounded-lg bg-[#f6f7f9] p-6">
            <div className="flex justify-between">
              <p className="text-[22px]">Vesting schedule</p>
              <span className="rounded-md bg-[#f4cf03] px-4 py-2">2026</span>
            </div>
            <div className="mt-8 grid grid-cols-4 gap-x-16 gap-y-10">
              {MONTHS.map((m) => (
                <div key={m}>
                  <p className="flex justify-between text-[12px] text-[#9a9da4]">
                    <span>● Locked</span>
                    <span>0.00</span>
                  </p>
                  <p className="mt-3 text-[20px]">{m}</p>
                  <p className="text-[12px] text-[#9a9da4]">0.00 {tab}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
