"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";

const B = "text-[clamp(15px,0.95vw,18px)]";

export function ReferralHistory({ rows }: { rows: Array<{ handle: string; date: string; earned: number }> }) {
  const [q, setQ] = useState("");
  const [asc, setAsc] = useState(false);
  const shown = useMemo(
    () =>
      rows
        .filter((r) => r.handle.toLowerCase().includes(q.trim().toLowerCase()))
        .sort((a, b) => (asc ? 1 : -1) * (new Date(a.date).getTime() - new Date(b.date).getTime())),
    [rows, q, asc],
  );
  return (
    <section className="pt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-[clamp(19px,1.25vw,24px)] text-[#252629]">History</h2>
        <label className="flex h-14 w-[328px] max-w-full items-center rounded-lg border border-[#eceef1] bg-white px-4">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Username" className={cn(B, "flex-1 bg-transparent outline-none placeholder:text-[#7b7e85]")} />
          <Search className="size-5 text-[#7b7e85]" />
        </label>
      </div>
      <div className="mt-6 overflow-hidden rounded-xl border border-[#eceef1] bg-white">
        <div className={cn(B, "grid grid-cols-3 border-b border-[#eceef1] px-6 py-4 text-[#252629]")}>
          <span>Username</span>
          <button type="button" onClick={() => setAsc((v) => !v)} className="inline-flex items-center gap-1.5 justify-self-center">
            Date <ArrowUpDown className="size-4" />
          </button>
          <span className="justify-self-end pr-[15%]">Earned</span>
        </div>
        {shown.map((r) => (
          <div key={r.handle + r.date} className={cn(B, "grid grid-cols-3 border-b border-[#eceef1] px-6 py-4 text-[#252629] last:border-b-0")}>
            <span>{r.handle}</span>
            <span className="justify-self-center text-[#7b7e85]">{new Date(r.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
            <span className="justify-self-end pr-[15%] tabular-nums">${r.earned.toFixed(2)}</span>
          </div>
        ))}
        {shown.length === 0 && <p className={cn(B, "py-4 text-center text-[#b5b8bd]")}>Your referral history will appear here.</p>}
      </div>
      <p className={cn(B, "mt-5 text-center text-[#b5b8bd]")}>
        Showing {shown.length} of {rows.length}
      </p>
    </section>
  );
}
