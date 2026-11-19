import { Children, cloneElement, isValidElement } from "react";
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
    <div className={cn("h-full rounded-xl bg-white p-4 transition-shadow sm:p-5", href && "hover:shadow-[0_0_0_1px_#f4cf03]", tone === "warn" && "bg-[#fffbe5]")}>
      <p className="text-[13px] text-[#7b7e85] sm:text-[14px]">{label}</p>
      <p className="mt-2 break-words text-[20px] sm:mt-3 sm:text-[26px] text-[#252629] tabular-nums">{value}</p>
      {sub && <p className="mt-1 text-[12px] sm:text-[13px] text-[#9a9da4]">{sub}</p>}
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

type Cell = React.ReactElement<{ children?: React.ReactNode; className?: string; "data-label"?: string }>;

/** Tag each cell with its column name so the phone layout can label it. */
function labelRows(children: React.ReactNode, head: string[]) {
  return Children.map(children, (row) => {
    if (!isValidElement<{ children?: React.ReactNode }>(row)) return row;
    let i = 0;
    const cells = Children.map(row.props.children, (cell) => {
      if (!isValidElement(cell)) return cell;
      const label = head[i++] ?? "";
      const c = cell as Cell;
      // One wrapper so multi-line cells stay stacked in the phone card layout.
      return cloneElement(c, { "data-label": label }, c.props.children == null || c.props.children === false ? null : <div className="min-w-0 max-md:flex-1">{c.props.children}</div>);
    });
    return cloneElement(row, {}, cells);
  });
}

/**
 * Data table. From tablet width up it's a normal table; on phones each row
 * becomes a card with the column name beside every value.
 */
export function Table({ head, children, empty }: { head: string[]; children: React.ReactNode; empty?: string | false }) {
  return (
    <div className="md:overflow-x-auto">
      <table className="w-full text-[14px] max-md:block md:min-w-[720px]">
        <thead className="max-md:hidden">
          <tr className="border-b border-[#eceef1] text-left text-[#7b7e85]">
            {head.map((h, i) => (
              <th key={`${h}-${i}`} className="px-5 py-3 font-normal whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody
          className={cn(
            "[&>tr]:border-b [&>tr]:border-[#eceef1] [&>tr:last-child]:border-b-0 md:[&_td]:px-5 md:[&_td]:py-3",
            // phone: rows as cards, cells as "label  value" lines
            "max-md:block max-md:[&>tr]:block max-md:[&>tr]:px-4 max-md:[&>tr]:py-3",
            "max-md:[&>tr>td]:flex max-md:[&>tr>td]:items-start max-md:[&>tr>td]:justify-between max-md:[&>tr>td]:gap-4 max-md:[&>tr>td]:py-1.5 max-md:[&>tr>td]:text-right",
            "max-md:[&>tr>td]:before:shrink-0 max-md:[&>tr>td]:before:text-left max-md:[&>tr>td]:before:text-[13px] max-md:[&>tr>td]:before:text-[#9a9da4] max-md:[&>tr>td]:before:content-[attr(data-label)]",
            "max-md:[&>tr>td:first-child]:text-left max-md:[&>tr>td:first-child]:before:hidden max-md:[&>tr>td:first-child]:pb-1 max-md:[&>tr>td:first-child]:text-[15px]",
            "max-md:[&>tr>td[data-label='']]:block max-md:[&>tr>td[data-label='']]:text-left max-md:[&>tr>td[data-label='']]:before:hidden max-md:[&>tr>td[data-label='']:empty]:hidden",
            "max-md:[&>tr>td]:break-words max-md:[&>tr>td>div>*]:ml-auto max-md:[&>tr>td:first-child>div>*]:ml-0",
          )}
        >
          {labelRows(children, head)}
        </tbody>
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
