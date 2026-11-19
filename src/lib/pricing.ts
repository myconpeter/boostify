import { toNumber } from "./money";

export type Tier = {
  thresholdUsd: string | number;
  pricePerTokenUsd: string | number;
  label?: string | null;
};

export type RoundPricing = {
  /** Price a buyer pays right now */
  currentPrice: number;
  /** Price once the next threshold is crossed (null if on the last tier) */
  nextPrice: number | null;
  /** Lowest price reachable in this round */
  floorPrice: number;
  /** USD still needed to unlock nextPrice (null if on the last tier) */
  usdToNextTier: number | null;
  /** 0-100, how full the round is against its target */
  progressPercent: number;
  /** Index of the active tier in the sorted ladder, -1 if none reached */
  activeTierIndex: number;
};

/**
 * Resolve where a round currently sits on its price ladder.
 *
 * Tiers are milestone-based: each has a `thresholdUsd` that must be raised
 * before its price applies. The ladder is walked in ascending threshold
 * order, and the last tier whose threshold has been met is the active one.
 */
export function resolveRoundPricing(params: {
  totalRaisedUsd: string | number;
  targetRaisedUsd: string | number;
  startPriceUsd: string | number;
  floorPriceUsd?: string | number | null;
  tiers?: Tier[];
}): RoundPricing {
  const raised = toNumber(params.totalRaisedUsd);
  const target = toNumber(params.targetRaisedUsd);
  const startPrice = toNumber(params.startPriceUsd);
  const floorPrice = params.floorPriceUsd
    ? toNumber(params.floorPriceUsd)
    : startPrice;

  const ladder = [...(params.tiers ?? [])].sort(
    (a, b) => toNumber(a.thresholdUsd) - toNumber(b.thresholdUsd),
  );

  const progressPercent =
    target > 0 ? Math.min(100, Math.max(0, (raised / target) * 100)) : 0;

  if (ladder.length === 0) {
    return {
      currentPrice: startPrice,
      nextPrice: null,
      floorPrice,
      usdToNextTier: null,
      progressPercent,
      activeTierIndex: -1,
    };
  }

  // Last tier whose threshold has been reached.
  let activeTierIndex = -1;
  for (let i = 0; i < ladder.length; i++) {
    if (raised >= toNumber(ladder[i].thresholdUsd)) {
      activeTierIndex = i;
    } else {
      break;
    }
  }

  const currentPrice =
    activeTierIndex >= 0
      ? toNumber(ladder[activeTierIndex].pricePerTokenUsd)
      : startPrice;

  const nextTier = ladder[activeTierIndex + 1];
  const nextPrice = nextTier ? toNumber(nextTier.pricePerTokenUsd) : null;
  const usdToNextTier = nextTier
    ? Math.max(0, toNumber(nextTier.thresholdUsd) - raised)
    : null;

  return {
    currentPrice,
    nextPrice,
    floorPrice,
    usdToNextTier,
    progressPercent,
    activeTierIndex,
  };
}

/** How many tokens `amountUsd` buys at the round's current price. */
export function quoteTokens(amountUsd: number, pricePerToken: number): number {
  if (pricePerToken <= 0) return 0;
  return amountUsd / pricePerToken;
}

/** Simple-interest accrual for a stake, prorated to the second. */
export function accrueStakeReward(params: {
  principal: string | number;
  aprPercent: string | number;
  from: Date;
  to: Date;
}): number {
  const principal = toNumber(params.principal);
  const apr = toNumber(params.aprPercent) / 100;
  const seconds = Math.max(
    0,
    (params.to.getTime() - params.from.getTime()) / 1000,
  );
  const years = seconds / (365 * 24 * 60 * 60);
  return principal * apr * years;
}
