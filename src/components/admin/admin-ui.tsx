import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export const usd = (v: number, cents = true) =>
  "$" + v.toLocaleString("en-US", { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
export const fmtDate = (d: Date | string | null | undefined, time = true) =>
  d
    ? new Date(d).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", ...(time ? { hour: "2-digit", minute: "2-digit" } : {}) })
    : "—";

export function PageHead({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[28px] text-[#252629] sm:text-[32px]">{title}</h1>
        {sub && <p className="mt-1 text-[15px] text-[#7b7e85]">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Panel({ title, action, children, className }: { title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("overflow-hidden rounded-xl bg-white", className)}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-[#eceef1] px-5 py-4">
          <h2 className="text-[17px] text-[#252629]">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, sub, href, tone }: { label: string; value: string; sub?: string; href?: string; tone?: "warn" }) {
  const body = (
    <div className={cn("h-full rounded-xl bg-white p-5 transition-shadow", href && "hover:shadow-[0_0_0_1px_#f4cf03]", tone === "warn" && "bg-[#fffbe5]")}>
      <p className="text-[14px] text-[#7b7e85]">{label}</p>
      <p className="mt-3 text-[26px] text-[#252629] tabular-nums">{value}</p>
      {sub && <p className="mt-1 text-[13px] text-[#9a9da4]">{sub}</p>}
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

export function Badge({ children, tone = "grey" }: { children: React.ReactNode; tone?: "grey" | "green" | "yellow" | "red" | "dark" }) {
  const t = {
    grey: "bg-[#f1f2f4] text-[#7b7e85]",
    green: "bg-[#dff7e6] text-[#18a050]",
    yellow: "bg-[#fffbe5] text-[#8a6a00]",
    red: "bg-[#fdecec] text-[#c4262e]",
    dark: "bg-[#252629] text-[#f4cf03]",
  }[tone];
  return <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[12px] whitespace-nowrap", t)}>{children}</span>;
}

export function Table({ head, children, empty }: { head: string[]; children: React.ReactNode; empty?: string | false }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-[14px]">
        <thead>
          <tr className="border-b border-[#eceef1] text-left text-[#7b7e85]">
            {head.map((h) => (
              <th key={h} className="px-5 py-3 font-normal whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&>tr]:border-b [&>tr]:border-[#eceef1] [&>tr:last-child]:border-b-0 [&_td]:px-5 [&_td]:py-3">{children}</tbody>
      </table>
      {empty && <p className="py-10 text-center text-[14px] text-[#b5b8bd]">{empty}</p>}
    </div>
  );
}

/** Prev/next links that keep the current query string. */
export function Pager({ page, total, pageSize, base, params }: { page: number; total: number; pageSize: number; base: string; params: Record<string, string | undefined> }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    return qs ? `${base}?${qs}` : base;
  };
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4 text-[14px] text-[#7b7e85]">
      <span>
        {total.toLocaleString("en-US")} total · page {page} of {pages}
      </span>
      <span className="flex gap-2">
        {page > 1 ? (
          <Link href={href(page - 1)} className="flex size-9 items-center justify-center rounded-lg bg-[#f6f7f9] text-[#252629] hover:bg-[#eceef1]" aria-label="Previous page">
            <ChevronLeft className="size-4" />
          </Link>
        ) : (
          <span className="flex size-9 items-center justify-center rounded-lg bg-[#f6f7f9] text-[#d0d2d6]"><ChevronLeft className="size-4" /></span>
        )}
        {page < pages ? (
          <Link href={href(page + 1)} className="flex size-9 items-center justify-center rounded-lg bg-[#f6f7f9] text-[#252629] hover:bg-[#eceef1]" aria-label="Next page">
            <ChevronRight className="size-4" />
          </Link>
        ) : (
          <span className="flex size-9 items-center justify-center rounded-lg bg-[#f6f7f9] text-[#d0d2d6]"><ChevronRight className="size-4" /></span>
        )}
      </span>
    </div>
  );
}

/** GET search form + filter tabs, so filters live in the URL (shareable, back-button safe). */
export function FilterBar({ base, q, active, tabs, param = "filter", placeholder }: { base: string; q?: string; active: string; tabs: Array<[string, string]>; param?: string; placeholder: string }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <form action={base} className="flex w-full max-w-[360px] gap-2">
        {active !== tabs[0][0] && <input type="hidden" name={param} value={active} />}
        <input name="q" defaultValue={q} placeholder={placeholder} className="h-11 flex-1 rounded-lg border border-[#eceef1] bg-white px-3 text-[14px] outline-none focus:border-[#252629]" />
        <button type="submit" className="h-11 rounded-lg bg-[#252629] px-4 text-[14px] text-white">Search</button>
      </form>
      <div className="flex max-w-full gap-1 overflow-x-auto rounded-lg bg-white p-1 [scrollbar-width:none]">
        {tabs.map(([value, label]) => {
          const sp = new URLSearchParams();
          if (value !== tabs[0][0]) sp.set(param, value);
          if (q) sp.set("q", q);
          const qs = sp.toString();
          return (
            <Link key={value} href={qs ? `${base}?${qs}` : base} className={cn("shrink-0 rounded-md px-3 py-2 text-[14px]", active === value ? "bg-[#eceef1] text-[#252629]" : "text-[#7b7e85] hover:text-[#252629]")}>
              {label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
