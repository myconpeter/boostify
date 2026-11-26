import Link from "next/link";
import { Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Countdown } from "@/components/countdown";
import { BuyQuote } from "@/components/round/buy-quote";
import { resolveRoundPricing } from "@/lib/pricing";
import {
  formatCompact,
  formatTokenPrice,
  formatUsd,
  formatPercent,
  maskHandle,
  toNumber,
} from "@/lib/money";
import { cn } from "@/lib/utils";

type RoundLike = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  status: string;
  startPriceUsd: string;
  floorPriceUsd: string | null;
  targetRaisedUsd: string;
  minimumEntryUsd: string;
  totalRaisedUsd: string;
  holderCount: number;
  closesAt: Date;
  tiers: Array<{
    thresholdUsd: string;
    pricePerTokenUsd: string;
    label: string | null;
  }>;
  project: { symbol: string; slug: string; name: string } | null;
};

type Buyer = {
  handle: string | null;
  amountUsd: string;
  tokenAmount: string;
};

export function RoundCard({
  round,
  buyers,
  isAuthed,
  position,
}: {
  round: RoundLike;
  buyers: Buyer[];
  isAuthed: boolean;
  position?: { amountUsd: number; tokenAmount: number } | null;
}) {
  const pricing = resolveRoundPricing({
    totalRaisedUsd: round.totalRaisedUsd,
    targetRaisedUsd: round.targetRaisedUsd,
    startPriceUsd: round.startPriceUsd,
    floorPriceUsd: round.floorPriceUsd,
    tiers: round.tiers,
  });

  const symbol = round.project?.symbol ?? "TOKEN";

  return (
    <div className="overflow-hidden rounded-2xl border border-hairline bg-surface-raised">
      {/* Project chip strip */}
      <div className="flex items-center justify-between border-b border-hairline px-5 py-3">
        <div className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-full bg-project text-[10px] font-bold text-project-foreground">
            {symbol.slice(0, 2)}
          </span>
          <span className="text-sm font-semibold">{symbol}</span>
        </div>
        {round.status === "extended" && (
          <span className="rounded-full bg-brand-muted px-2.5 py-1 text-[11px] font-medium">
            Round extended
          </span>
        )}
      </div>

      <div className="grid gap-0 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        {/* Visual */}
        <div className="relative aspect-[4/3] overflow-hidden bg-ink lg:aspect-auto">
          <PackVisual symbol={symbol} />
        </div>

        {/* Detail */}
        <div className="p-5 sm:p-6">
          <h3 className="text-2xl font-semibold tracking-tight">{round.name}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Available until{" "}
            {round.closesAt.toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>

          {/* Raised */}
          <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-sm text-muted-foreground">
              Total raised (USD)
            </span>
            <div className="flex items-baseline gap-2">
              <span className="tnum text-2xl font-semibold">
                ${formatCompact(round.totalRaisedUsd)}
              </span>
              <span className="tnum text-sm text-muted-foreground">
                / ${formatCompact(round.targetRaisedUsd)}
              </span>
              <span className="tnum text-sm font-medium text-project">
                {formatPercent(pricing.progressPercent)}
              </span>
            </div>
          </div>

          <div className="mt-2 h-2 overflow-hidden rounded-full bg-accent">
            <div
              className="h-full rounded-full bg-project transition-[width] duration-700"
              style={{ width: `${pricing.progressPercent}%` }}
            />
          </div>

          {/* Price grid */}
          <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-hairline bg-hairline">
            <Stat
              label={`Price per ${symbol}`}
              value={formatTokenPrice(pricing.currentPrice)}
              emphasis
            />
            <Stat
              label={`Next price per ${symbol}`}
              value={
                pricing.nextPrice ? formatTokenPrice(pricing.nextPrice) : "Final"
              }
            />
            <Stat
              label={`Minimum price per ${symbol}`}
              value={formatTokenPrice(pricing.floorPrice)}
            />
            <Stat
              label="Minimum entry"
              value={formatUsd(round.minimumEntryUsd, { decimals: 0 })}
            />
          </dl>

          {pricing.usdToNextTier !== null && pricing.usdToNextTier > 0 && (
            <p className="mt-3 text-xs text-muted-foreground">
              {formatUsd(pricing.usdToNextTier, { compact: true })} more raised
              unlocks {formatTokenPrice(pricing.nextPrice)} for everyone in the
              round.
            </p>
          )}

          {/* Countdown */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline px-4 py-3">
            <span className="text-sm text-muted-foreground">
              The collective purchase ends in
            </span>
            <Countdown to={round.closesAt} className="text-sm" />
          </div>

          {/* Buy */}
          <div className="mt-4">
            <BuyQuote
              roundSlug={round.slug}
              symbol={symbol}
              price={pricing.currentPrice}
              minimumEntry={toNumber(round.minimumEntryUsd)}
              isAuthed={isAuthed}
            />
          </div>

          {position && position.amountUsd > 0 && (
            <p className="mt-3 rounded-lg bg-project-soft px-3 py-2 text-xs">
              Your position:{" "}
              <strong className="tnum">
                {formatUsd(position.amountUsd)}
              </strong>{" "}
              &middot;{" "}
              <strong className="tnum">
                {formatCompact(position.tokenAmount)} {symbol}
              </strong>
            </p>
          )}
        </div>
      </div>

      {/* Holders + buyer feed */}
      <div className="border-t border-hairline">
        <div className="flex items-center justify-between px-5 py-4">
          <span className="text-sm text-muted-foreground">
            {round.holderCount} holders
          </span>
          <span className="flex items-baseline gap-2">
            <span className="text-xs text-muted-foreground">
              {symbol} allocated
            </span>
            <span className="tnum text-xl font-semibold">
              {formatCompact(
                toNumber(round.totalRaisedUsd) / (pricing.currentPrice || 1),
              )}
            </span>
          </span>
        </div>

        {!isAuthed && (
          <div className="flex items-center justify-between gap-3 border-t border-hairline px-5 py-3">
            <span className="text-xs text-muted-foreground">
              Log in to your Atom Quantum Vault account to see your position.
            </span>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-8 rounded-full"
            >
              <Link href="/login">Login</Link>
            </Button>
          </div>
        )}

        <table className="w-full border-t border-hairline text-sm">
          <thead>
            <tr className="text-left text-[11px] tracking-wide text-muted-foreground uppercase">
              <th className="w-10 px-5 py-2 font-medium">#</th>
              <th className="px-2 py-2 font-medium">Participant</th>
              <th className="px-5 py-2 text-right font-medium">%</th>
            </tr>
          </thead>
          <tbody>
            {buyers.map((b, i) => {
              const share =
                (toNumber(b.amountUsd) / toNumber(round.totalRaisedUsd)) * 100;
              return (
                <tr
                  key={`${b.handle}-${i}`}
                  className={cn(
                    "border-t border-hairline",
                    i === 2 && "bg-project-soft",
                  )}
                >
                  <td className="px-5 py-2.5 text-muted-foreground tabular-nums">
                    {i + 1}
                  </td>
                  <td className="px-2 py-2.5 font-medium">
                    {maskHandle(b.handle)}
                  </td>
                  <td className="tnum px-5 py-2.5 text-right">
                    {share.toFixed(4)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  emphasis,
}: {
  label: string;
  value: string;
  emphasis?: boolean;
}) {
  return (
    <div className="bg-surface-raised px-4 py-3">
      <dt className="text-[11px] text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "tnum mt-0.5 font-semibold",
          emphasis ? "text-lg" : "text-base",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

/**
 * Original illustration: a token in a display case. Pure SVG, themed by
 * the active project accent, so it works for any project without assets.
 */
function PackVisual({ symbol }: { symbol: string }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-8">
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.08] to-transparent" />
      <svg viewBox="0 0 240 240" className="relative size-full max-w-[260px]">
        <defs>
          <linearGradient id="case" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="white" stopOpacity="0.16" />
            <stop offset="100%" stopColor="white" stopOpacity="0.03" />
          </linearGradient>
          <radialGradient id="glow" cx="50%" cy="46%" r="38%">
            <stop
              offset="0%"
              className="text-project"
              stopColor="currentColor"
              stopOpacity="0.5"
            />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="240" height="240" fill="url(#glow)" />

        {/* case */}
        <path
          d="M56 44 L184 44 L184 196 L56 196 Z"
          fill="url(#case)"
          stroke="white"
          strokeOpacity="0.22"
          strokeWidth="1.5"
        />
        <path
          d="M56 44 L120 24 L184 44"
          fill="none"
          stroke="white"
          strokeOpacity="0.22"
          strokeWidth="1.5"
        />
        <path
          d="M120 24 L120 196"
          stroke="white"
          strokeOpacity="0.08"
          strokeWidth="1"
        />

        {/* plinth */}
        <rect
          x="80"
          y="168"
          width="80"
          height="12"
          rx="2"
          className="fill-project"
          opacity="0.9"
        />

        {/* coin */}
        <circle
          cx="120"
          cy="118"
          r="42"
          className="fill-project"
          opacity="0.95"
        />
        <circle
          cx="120"
          cy="118"
          r="34"
          fill="none"
          stroke="black"
          strokeOpacity="0.25"
          strokeWidth="2"
        />
        <text
          x="120"
          y="126"
          textAnchor="middle"
          className="fill-project-foreground"
          style={{ font: "700 20px system-ui", letterSpacing: "0.04em" }}
        >
          {symbol.slice(0, 4)}
        </text>
      </svg>
    </div>
  );
}

export function LockedNotice() {
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
      <Lock className="size-3" />
      Purchases are closed
    </span>
  );
}
