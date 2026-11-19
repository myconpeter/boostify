import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { requireUser } from "@/lib/session";
import { getRoundBySlug, getWallet } from "@/lib/queries";
import { resolveRoundPricing } from "@/lib/pricing";
import { toNumber } from "@/lib/money";
import { BuyForm } from "@/components/round/buy-form";

export const metadata: Metadata = { title: "Confirm purchase" };

export default async function BuyPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ amount?: string }>;
}) {
  const { slug } = await params;
  const { amount } = await searchParams;

  const user = await requireUser();
  const userId = user.id;

  const [round, wallet] = await Promise.all([
    getRoundBySlug(slug),
    getWallet(userId),
  ]);

  if (!round) notFound();

  const pricing = resolveRoundPricing({
    totalRaisedUsd: round.totalRaisedUsd,
    targetRaisedUsd: round.targetRaisedUsd,
    startPriceUsd: round.startPriceUsd,
    floorPriceUsd: round.floorPriceUsd,
    tiers: round.tiers,
  });

  const minimum = toNumber(round.minimumEntryUsd);
  const requested = Number(amount);
  const defaultAmount =
    Number.isFinite(requested) && requested >= minimum ? requested : minimum;

  const themeKey = round.project?.themeKey ?? "flagship";

  return (
    <div className={`theme-${themeKey} mx-auto max-w-lg`}>
      <Link
        href={`/rounds/${round.slug}`}
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to the round
      </Link>

      <h1 className="text-2xl font-semibold tracking-tight">
        Confirm your purchase
      </h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">
        Review the details before you commit.
      </p>

      <div className="rounded-2xl border border-hairline bg-surface-raised p-5 sm:p-6">
        <BuyForm
          roundSlug={round.slug}
          roundName={round.name}
          symbol={round.project?.symbol ?? "TOKEN"}
          price={pricing.currentPrice}
          minimumEntry={minimum}
          availableUsd={toNumber(wallet?.availableUsd ?? 0)}
          defaultAmount={defaultAmount}
        />
      </div>
    </div>
  );
}
