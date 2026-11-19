"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, Search } from "lucide-react";

import type { HistoryRow } from "@/lib/app-data";
import { Segmented } from "@/components/app/client-bits";
import { cn } from "@/lib/utils";

const FILTERS = ["All", "Purchases", "Installments", "Pending", "Migrations"];
const B = "text-[clamp(14px,0.95vw,18px)]";
const fmtDate = (d: Date) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

/** Transactions table. `compact` drops the toolbar (Overview preview). */
export function HistoryTable({ rows, compact }: { rows: HistoryRow[]; compact?: boolean }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("All");
  const [asc, setAsc] = useState(false);

  const shown = useMemo(() => {
    let r = rows;
    if (filter === "Purchases") r = r.filter((x) => x.kind === "purchase");
    if (filter === "Pending") r = r.filter((x) => x.status === "Pending");
    if (filter === "Installments" || filter === "Migrations") r = [];
    if (q.trim()) {
      const s = q.trim().toLowerCase();
      r = r.filter((x) => [x.hash, x.project, x.operation, String(x.amountUsd ?? "")].some((v) => v.toLowerCase().includes(s)));
    }
    return [...r].sort((a, b) => (asc ? 1 : -1) * (new Date(a.date).getTime() - new Date(b.date).getTime()));
  }, [rows, q, filter, asc]);

  const empty = filter === "Migrations" ? "Your migrations will appear here." : "Your transaction history will appear here.";

  return (
    <div>
      {!compact && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <label className="flex h-14 w-full max-w-[348px] items-center rounded-lg border border-[#eceef1] bg-white px-4">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Hash, pack name or amount" className={cn(B, "flex-1 bg-transparent outline-none placeholder:text-[#9a9da4]")} />
            <Search className="size-5 text-[#7b7e85]" />
          </label>
          <Segmented tabs={FILTERS} value={filter} onChange={setFilter} id="history-filter" />
        </div>
      )}
      <div className="overflow-x-auto rounded-xl border border-[#eceef1] bg-white">
        <table className="w-full min-w-[820px]">
          <thead>
            <tr className={cn(B, "border-b border-[#eceef1] text-left text-[#252629]")}>
              <th className="px-6 py-4 font-normal">Project</th>
              <th className="px-4 py-4 font-normal">
                <button type="button" onClick={() => setAsc((v) => !v)} className="inline-flex items-center gap-1.5">
                  Date <ArrowUpDown className="size-4" />
                </button>
              </th>
              <th className="px-4 py-4 font-normal">Operation</th>
              <th className="px-4 py-4 font-normal">Amount</th>
              <th className="px-4 py-4 font-normal">Tokens</th>
              <th className="px-4 py-4 font-normal">Status</th>
              <th className="px-6 py-4 text-right font-normal">Tx hash</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id} className={cn(B, "border-b border-[#eceef1] text-[#252629] last:border-b-0")}>
                <td className="px-6 py-4">{r.project}</td>
                <td className="px-4 py-4 text-[#7b7e85]">{fmtDate(r.date)}</td>
                <td className="px-4 py-4">{r.operation}</td>
                <td className="px-4 py-4 tabular-nums">{r.amountUsd != null ? `$${r.amountUsd.toLocaleString("en-US")}` : "—"}</td>
                <td className="px-4 py-4 tabular-nums">{r.tokens != null ? r.tokens.toLocaleString("en-US", { maximumFractionDigits: 2 }) : "—"}</td>
                <td className="px-4 py-4">
                  <span className={cn("rounded-full px-2 py-1 text-[0.85em]", r.status === "Completed" ? "bg-[#dff7e6] text-[#18c25a]" : r.status === "Pending" ? "bg-[#fffbe5] text-[#8a6a00]" : "bg-[#f1f2f4] text-[#7b7e85]")}>{r.status}</span>
                </td>
                <td className="px-6 py-4 text-right font-mono text-[0.85em] text-[#7b7e85]">{r.hash}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className={cn(B, "py-12 text-center text-[#b5b8bd]")}>{empty}</p>}
      </div>
      {!compact && (
        <p className={cn(B, "mt-5 text-center text-[#b5b8bd]")}>
          Showing {shown.length} of {rows.length}
        </p>
      )}
    </div>
  );
}
