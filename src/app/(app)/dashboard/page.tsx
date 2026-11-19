import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, TrendingDown, TrendingUp } from "lucide-react";

import { requireUser } from "@/lib/session";
import {
  getPortfolio,
  getWallet,
  getUserStakes,
  getActivity,
  getFeaturedRound,
  getReferralSummary,
} from "@/lib/queries";
import {
  valueHoldings,
  portfolioTotals,
  buildValueSeries,
  currentStakeReward,
} from "@/lib/portfolio";
import { resolveRoundPricing } from "@/lib/pricing";
import {
  formatUsd,
  formatCompact,
  formatPercent,
  formatTokenAmount,
  toNumber,
} from "@/lib/money";
import { PortfolioChart } from "@/components/app/portfolio-chart";
import { Countdown } from "@/components/countdown";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Overview" };

export default async function DashboardPage() {
  const user = await requireUser();
  const userId = user.id;

  const [holdings, wallet, stakes, activity, round, referrals] =
    await Promise.all([
      getPortfolio(userId),
      getWallet(userId),
      getUserStakes(userId),
      getActivity(userId, 6),
      getFeaturedRound(),
      getReferralSummary(userId),
    ]);

  const valued = valueHoldings(holdings);
  const totals = portfolioTotals(valued);
  const series = buildValueSeries(totals.totalValue, 30);

  const activeStakes = stakes.filter((s) => s.status === "active");
  const stakedRewards = activeStakes.reduce(
    (sum, s) => sum + currentStakeReward(s),
    0,
  );
  const referralTotal = referrals.rewards.reduce(
    (s, r) => s + toNumber(r.rewardUsd),
    0,
  );

  return (
    <div className="theme-flagship space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Overview
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your portfolio at a glance: value, positions, and recent activity.
        </p>
      </header>

      {/* Stat row */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Portfolio value"
          value={formatUsd(totals.totalValue)}
          sub={
            <DeltaLabel
              value={totals.gain}
              percent={totals.gainPercent}
            />
          }
        />
        <StatCard
          label="Available balance"
          value={formatUsd(wallet?.availableUsd ?? 0)}
          sub={
            <span className="text-muted-foreground">
              Ready to deploy into a round
            </span>
          }
        />
        <StatCard
          label="Staked rewards"
          value={formatTokenAmount(stakedRewards, "VRTX")}
          sub={
            <span className="text-muted-foreground">
              {activeStakes.length} active{" "}
              {activeStakes.length === 1 ? "stake" : "stakes"}
            </span>
          }
        />
        <StatCard
          label="Referral rewards"
          value={formatUsd(referralTotal)}
          sub={
            <span className="text-muted-foreground">
              {referrals.invited.length} invited
            </span>
          }
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        {/* Chart */}
        <section className="rounded-2xl border border-hairline bg-surface-raised p-5">
          <div className="mb-4 flex items-baseline justify-between">
            <div>
              <h2 className="text-sm font-medium text-muted-foreground">
                Portfolio value
              </h2>
              <p className="tnum mt-0.5 text-2xl font-semibold">
                {formatUsd(totals.totalValue)}
              </p>
            </div>
            <span className="text-xs text-muted-foreground">Last 30 days</span>
          </div>
          <PortfolioChart data={series} />
          <p className="mt-3 text-[11px] text-muted-foreground">
            Derived from current holdings. Daily snapshots are not stored
            yet, so history is indicative.
          </p>
        </section>

        {/* Active round */}
        {round && <ActiveRoundCard round={round} />}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {/* Holdings */}
        <section className="overflow-hidden rounded-2xl border border-hairline bg-surface-raised">
          <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
            <h2 className="font-semibold">Holdings</h2>
            <Link
              href="/portfolio"
              className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              View all
            </Link>
          </div>

          {valued.length === 0 ? (
            <EmptyState
              title="No holdings yet"
              body="Join a collective round to take your first position."
              href="/tokens"
              cta="Browse projects"
            />
          ) : (
            <ul className="divide-y divide-hairline">
              {valued.map((h) => (
                <li
                  key={h.projectId}
                  className={cn(
                    `theme-${h.themeKey}`,
                    "flex items-center gap-3 px-5 py-3.5",
                  )}
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-project text-[10px] font-bold text-project-foreground">
                    {h.symbol.slice(0, 2)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{h.name}</p>
                    <p className="tnum text-xs text-muted-foreground">
                      {formatCompact(h.balanceNum)} {h.symbol}
                      {h.lockedNum > 0 && (
                        <> &middot; {formatCompact(h.lockedNum)} locked</>
                      )}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="tnum text-sm font-semibold">
                      {formatUsd(h.valueUsd)}
                    </p>
                    {h.hasMarketPrice ? (
                      <DeltaLabel
                        value={h.gainUsd}
                        percent={h.gainPercent}
                        small
                      />
                    ) : (
                      <p className="text-[11px] text-muted-foreground">
                        At cost
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Activity */}
        <section className="overflow-hidden rounded-2xl border border-hairline bg-surface-raised">
          <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
            <h2 className="font-semibold">Recent activity</h2>
            <Link
              href="/activity"
              className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              View all
            </Link>
          </div>

          {activity.length === 0 ? (
            <EmptyState
              title="Nothing here yet"
              body="Your transactions will appear here as they happen."
            />
          ) : (
            <ul className="divide-y divide-hairline">
              {activity.map((a) => (
                <li key={a.id} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {a.description ?? a.kind}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {a.createdAt.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <span className="tnum shrink-0 text-sm font-medium">
                    {a.amountUsd
                      ? formatUsd(a.amountUsd)
                      : a.tokenAmount
                        ? formatCompact(a.tokenAmount)
                        : "-"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-hairline bg-surface-raised p-5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="tnum mt-1.5 text-2xl font-semibold tracking-tight">
        {value}
      </p>
      <div className="mt-1 text-xs">{sub}</div>
    </div>
  );
}

function DeltaLabel({
  value,
  percent,
  small,
}: {
  value: number;
  percent: number;
  small?: boolean;
}) {
  const up = value >= 0;
  const Icon = up ? TrendingUp : TrendingDown;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-medium",
        up ? "text-positive" : "text-negative",
        small ? "text-[11px]" : "text-xs",
      )}
    >
      <Icon className={small ? "size-3" : "size-3.5"} />
      <span className="tnum">
        {up ? "+" : ""}
        {formatUsd(value)} ({formatPercent(percent, 1)})
      </span>
    </span>
  );
}

function ActiveRoundCard({
  round,
}: {
  round: NonNullable<Awaited<ReturnType<typeof getFeaturedRound>>>;
}) {
  const pricing = resolveRoundPricing({
    totalRaisedUsd: round.totalRaisedUsd,
    targetRaisedUsd: round.targetRaisedUsd,
    startPriceUsd: round.startPriceUsd,
    floorPriceUsd: round.floorPriceUsd,
    tiers: round.tiers,
  });

  return (
    <section className="flex flex-col rounded-2xl border border-hairline bg-surface-raised p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Open round</h2>
        <span className="rounded-full bg-brand-muted px-2.5 py-1 text-[11px] font-medium">
          {round.status === "extended" ? "Extended" : "Open"}
        </span>
      </div>

      <p className="mt-3 text-lg font-semibold tracking-tight">{round.name}</p>

      <div className="mt-3 flex items-baseline justify-between text-sm">
        <span className="text-muted-foreground">Raised</span>
        <span className="tnum font-semibold">
          ${formatCompact(round.totalRaisedUsd)} / $
          {formatCompact(round.targetRaisedUsd)}
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-accent">
        <div
          className="h-full rounded-full bg-project"
          style={{ width: `${pricing.progressPercent}%` }}
        />
      </div>

      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Current price</dt>
          <dd className="tnum font-medium">
            ${pricing.currentPrice.toFixed(3)}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Closes in</dt>
          <dd>
            <Countdown to={round.closesAt} compact className="font-medium" />
          </dd>
        </div>
      </dl>

      <Button
        asChild
        className="mt-5 h-10 w-full rounded-xl bg-project font-semibold text-project-foreground hover:bg-project/90"
      >
        <Link href={`/rounds/${round.slug}`}>
          Open round
          <ArrowUpRight className="size-4" />
        </Link>
      </Button>
    </section>
  );
}

function EmptyState({
  title,
  body,
  href,
  cta,
}: {
  title: string;
  body: string;
  href?: string;
  cta?: string;
}) {
  return (
    <div className="px-5 py-10 text-center">
      <p className="text-sm font-medium">{title}</p>
      <p className="mx-auto mt-1 max-w-xs text-xs text-muted-foreground">
        {body}
      </p>
      {href && cta && (
        <Button asChild variant="outline" size="sm" className="mt-4 rounded-full">
          <Link href={href}>{cta}</Link>
        </Button>
      )}
    </div>
  );
}
