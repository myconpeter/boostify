import Link from "next/link";
import { ChevronRight, ShoppingBasket } from "lucide-react";

import { TokenIcon } from "@/components/token-icon";
import { BuyButton } from "@/components/app/buy-button";
import type { Pool } from "@/lib/app-data";
import { cn } from "@/lib/utils";

/* Type scale taken from the reference app at 1920px, scaled down fluidly. */
export const T = {
  page: "text-[clamp(30px,2.2vw,42px)] leading-tight text-[#252629]",
  section: "text-[clamp(19px,1.25vw,24px)] text-[#252629]",
  big: "text-[clamp(28px,2vw,38px)] text-[#252629] tabular-nums",
  body: "text-[clamp(15px,0.95vw,18px)]",
  muted: "text-[#9a9da4]",
};

export function PageTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className={T.page}>{children}</h1>
      {action}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("overflow-hidden rounded-xl bg-white", className)}>{children}</div>;
}

export function CardHead({ title, href, linkLabel }: { title: React.ReactNode; href?: string; linkLabel?: string }) {
  return (
    <div className="flex items-center justify-between border-b border-[#eceef1] px-6 py-5">
      <p className={T.section}>{title}</p>
      {href && (
        <Link href={href} className={cn(T.body, "flex items-center gap-2 text-[#252629] hover:text-[#8a6a00]")}>
          {linkLabel} <ChevronRight className="size-4" />
        </Link>
      )}
    </div>
  );
}

export function SectionLink({ title, href, label }: { title: string; href: string; label: string }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className={T.section}>{title}</h2>
      <Link href={href} className={cn(T.body, "flex items-center gap-2 text-[#252629] hover:text-[#8a6a00]")}>
        {label} <ChevronRight className="size-4" />
      </Link>
    </div>
  );
}

export function Stripes({ percent }: { percent: number }) {
  const p = Math.max(0, Math.min(100, percent));
  return (
    <div className="flex h-2 w-full overflow-hidden rounded-full">
      <div className="h-full" style={{ width: `${p}%`, background: "repeating-linear-gradient(-55deg,#f4cf03 0 6px,#e6c303 6px 12px)" }} />
      <div className="h-full flex-1" style={{ background: "repeating-linear-gradient(-55deg,#e3e5e8 0 6px,#eef0f2 6px 12px)" }} />
    </div>
  );
}

export function money(v: number, opts: { compact?: boolean; cents?: boolean } = {}) {
  if (opts.compact) {
    if (v >= 1e6) return `$${(v / 1e6).toFixed(1).replace(/\.0$/, "")}M`;
    if (v >= 1e3) return `$${(v / 1e3).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return `$${v.toLocaleString("en-US", { minimumFractionDigits: opts.cents ? 2 : 0, maximumFractionDigits: opts.cents ? 2 : 3 })}`;
}

export function PoolCard({ pool }: { pool: Pool }) {
  const share = pool.raisedUsd > 0 ? (pool.contributedUsd / pool.raisedUsd) * 100 : 0;
  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eceef1] px-4 py-4 sm:px-6">
        <span className={cn(T.body, "flex flex-wrap items-center gap-x-3 gap-y-1 text-[#252629]")}>
          <TokenIcon slug="atqm" gradient="radial-gradient(circle at 40% 35%,#d9dade,#6d6f75 60%,#2a2b2f)" className="size-9" />
          {pool.name}
          <span className={cn("rounded-full px-2 py-1 text-[clamp(14px,0.95vw,18px)]", pool.active ? "bg-[#dff7e6] text-[#18c25a]" : "bg-[#f1f2f4] text-[#7b7e85]")}>
            {pool.active ? "Active" : "Completed"}
          </span>
        </span>
        <BuyButton
          req={{
            product: pool.slug === "atqm" ? "ATQM" : "ATQM Genesis",
            pack: pool.name,
            price: pool.price,
            minimum: pool.slug === "atqm" ? 911 : 1000,
            roundSlug: pool.slug === "atqm" ? "expo-pack" : pool.slug,
          }}
          className={cn(T.body, "flex h-12 items-center gap-2 rounded-lg bg-[#f6f7f9] px-4 whitespace-nowrap text-[#252629] hover:bg-[#eceef1] sm:h-14")}
        >
          Buy token <ShoppingBasket className="size-5 fill-[#252629]" />
        </BuyButton>
      </div>
      <div className="px-4 py-5 sm:px-6 sm:py-6">
        <div className={cn(T.body, "flex flex-wrap justify-between gap-x-4")}>
          <span className="text-[#7b7e85]">Total raised (USDT)</span>
          <span className="text-[#252629]">
            {money(pool.raisedUsd, { compact: true })} / <span className="text-[#7b7e85]">{money(pool.targetUsd, { compact: true })}</span>
          </span>
        </div>
        <div className="mt-4">
          <Stripes percent={(pool.raisedUsd / pool.targetUsd) * 100} />
        </div>
        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          <Stat label="You contributed" value={<>{money(pool.contributedUsd)} <span className="ml-1 text-[0.65em] text-[#9a9da4]">{share.toFixed(share > 0 && share < 1 ? 2 : 0)}%</span></>} />
          <Stat label="Price per ATQM" value={money(pool.price)} />
          <Stat label="Next price per ATQM" value={<span className="text-[#18c25a]">{money(pool.nextPrice)}</span>} />
        </div>
      </div>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className={cn(T.body, "text-[#7b7e85]")}>{label}</p>
      <p className="mt-2 text-[clamp(18px,1.25vw,24px)] text-[#252629] tabular-nums">{value}</p>
    </div>
  );
}

export function EmptyRow({ children }: { children: React.ReactNode }) {
  return <p className={cn(T.body, "py-12 text-center text-[#b5b8bd]")}>{children}</p>;
}

export function GreyButton({ children, className, disabled }: { children: React.ReactNode; className?: string; disabled?: boolean }) {
  return (
    <button type="button" disabled={disabled} className={cn(T.body, "h-14 rounded-lg bg-[#f6f7f9] px-6 text-[#252629] transition-colors hover:bg-[#eceef1] disabled:text-[#b5b8bd] disabled:hover:bg-[#f6f7f9]", className)}>
      {children}
    </button>
  );
}
