import { auth } from "@/lib/auth";
import { getFeaturedRound, getRoundLeaderboard, getUserRoundPosition } from "@/lib/queries";
import { resolveRoundPricing } from "@/lib/pricing";
import type { PackCardData } from "@/components/landing/pack-section";

/** Live EXPO Pack figures, shared by the landing page and /expo. */
export async function getExpoPack() {
  const [session, round] = await Promise.all([auth(), getFeaturedRound()]);
  if (!round) return null;

  const [leaders, position] = await Promise.all([
    getRoundLeaderboard(round.id, 5),
    session?.user?.id ? getUserRoundPosition(session.user.id, round.id) : Promise.resolve(null),
  ]);

  const pricing = resolveRoundPricing({
    totalRaisedUsd: round.totalRaisedUsd,
    targetRaisedUsd: round.targetRaisedUsd,
    startPriceUsd: round.startPriceUsd,
    floorPriceUsd: round.floorPriceUsd,
    tiers: round.tiers,
  });

  const pack: PackCardData = {
    key: "expo",
    tabLabel: "Expo Pack",
    title: "The EXPO Pack",
    image: "expo-pack-render",
    availableUntil: "November 30 at 11:59 PM EST",
    raisedUsd: Number(round.totalRaisedUsd),
    targetUsd: Number(round.targetRaisedUsd),
    priceNow: pricing.currentPrice,
    priceNext: Number(round.nextPriceUsd ?? round.floorPriceUsd ?? pricing.currentPrice),
    priceMin: Number(round.floorPriceUsd ?? pricing.currentPrice),
    minimumEntry: Number(round.minimumEntryUsd),
    closesAt: round.closesAt.toISOString(),
    roundSlug: round.slug,
    symbol: "ATQM",
  };

  return { session, round, pack, leaders, position, isAuthed: !!session?.user };
}
