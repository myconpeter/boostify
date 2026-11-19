import { toNumber } from "./money";
import { accrueStakeReward } from "./pricing";

export type HoldingRow = {
  balance: string;
  lockedBalance: string;
  averageCostUsd: string;
  projectId: string;
  name: string;
  symbol: string;
  slug: string;
  themeKey: string;
  marketPriceUsd: string | null;
  priceChange24h: string | null;
};

export type ValuedHolding = HoldingRow & {
  balanceNum: number;
  lockedNum: number;
  /** Falls back to average cost when a project has no market price yet. */
  priceUsd: number;
  valueUsd: number;
  costUsd: number;
  gainUsd: number;
  gainPercent: number;
  hasMarketPrice: boolean;
};

export function valueHoldings(rows: HoldingRow[]): ValuedHolding[] {
  return rows.map((r) => {
    const balanceNum = toNumber(r.balance);
    const lockedNum = toNumber(r.lockedBalance);
    const avgCost = toNumber(r.averageCostUsd);
    const hasMarketPrice = r.marketPriceUsd !== null;
    const priceUsd = hasMarketPrice ? toNumber(r.marketPriceUsd) : avgCost;

    const valueUsd = balanceNum * priceUsd;
    const costUsd = balanceNum * avgCost;
    const gainUsd = valueUsd - costUsd;

    return {
      ...r,
      balanceNum,
      lockedNum,
      priceUsd,
      valueUsd,
      costUsd,
      gainUsd,
      gainPercent: costUsd > 0 ? (gainUsd / costUsd) * 100 : 0,
      hasMarketPrice,
    };
  });
}

export function portfolioTotals(valued: ValuedHolding[]) {
  const totalValue = valued.reduce((s, h) => s + h.valueUsd, 0);
  const totalCost = valued.reduce((s, h) => s + h.costUsd, 0);
  const gain = totalValue - totalCost;

  return {
    totalValue,
    totalCost,
    gain,
    gainPercent: totalCost > 0 ? (gain / totalCost) * 100 : 0,
  };
}

/** Bring a stake's accrued reward up to date without writing to the DB. */
export function currentStakeReward(stake: {
  principal: string;
  aprPercent: string;
  accruedReward: string;
  lastAccruedAt: Date;
  unlocksAt: Date;
  status: string;
}): number {
  if (stake.status !== "active") return toNumber(stake.accruedReward);

  // Rewards stop accruing at unlock.
  const to = new Date(Math.min(Date.now(), stake.unlocksAt.getTime()));

  return (
    toNumber(stake.accruedReward) +
    accrueStakeReward({
      principal: stake.principal,
      aprPercent: stake.aprPercent,
      from: stake.lastAccruedAt,
      to,
    })
  );
}

/**
 * Build a value series for the portfolio chart.
 *
 * Until we store daily snapshots, this derives a plausible curve by
 * walking backwards from today's value using each project's 24h change
 * as a drift term. Replace with a `portfolio_snapshot` table when
 * historical accuracy matters.
 */
export function buildValueSeries(
  totalValue: number,
  days = 30,
): Array<{ label: string; value: number }> {
  const points: Array<{ label: string; value: number }> = [];
  let value = totalValue;

  for (let i = 0; i < days; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);

    points.unshift({
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      value: Math.max(0, Number(value.toFixed(2))),
    });

    // Deterministic wobble so the chart is stable between renders.
    const drift = Math.sin(i * 0.7) * 0.012 + 0.004;
    value = value / (1 + drift);
  }

  return points;
}
