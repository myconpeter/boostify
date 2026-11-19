import type { Metadata } from "next";

import { auth } from "@/lib/auth";
import { getFeaturedRound } from "@/lib/queries";
import { getMediaCards } from "@/lib/media-cards";
import { AtqmPage } from "@/components/product/atqm-page";
import type { PackCardData } from "@/components/landing/pack-section";

export const metadata: Metadata = { title: "ATQM" };

export default async function Page() {
  const [session, round, media] = await Promise.all([auth(), getFeaturedRound(), getMediaCards(8)]);

  const pack: PackCardData = {
    key: "atqm",
    tabLabel: "ATQM",
    title: "ATQM pack",
    image: "atqm-pack",
    kicker:
      "Join a pack with other buyers. The price per token falls as the pack fills, and everyone in it settles at the same price - so bringing someone in makes your own entry cheaper.",
    intro: "Pooling purchases brings the ATQM price down from $0.2 to $0.12.",
    showContributed: true,
    availableUntil: "November 30 at 11:59 PM EST",
    raisedUsd: 5121,
    targetUsd: 17_000_000,
    priceNow: 0.2,
    priceNext: 0.12,
    priceMin: 0.11,
    minimumEntry: 911,
    closesAt: (round?.closesAt ?? new Date()).toISOString(),
    roundSlug: round?.slug ?? "expo-pack",
    symbol: "ATQM",
  };

  return <AtqmPage pack={pack} isAuthed={!!session?.user} media={media} />;
}
