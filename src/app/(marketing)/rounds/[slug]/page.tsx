import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { auth } from "@/lib/auth";
import {
  getRoundBySlug,
  getRecentBuyers,
  getUserRoundPosition,
  getGlobalFaq,
} from "@/lib/queries";
import { RoundCard } from "@/components/round/round-card";
import { Section, Faq, Eyebrow } from "@/components/marketing/sections";
import { resolveRoundPricing } from "@/lib/pricing";
import { formatTokenPrice, formatUsd, formatCompact } from "@/lib/money";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const round = await getRoundBySlug(slug);
  return { title: round?.name ?? "Round" };
}

export default async function RoundPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [session, round, faq] = await Promise.all([
    auth(),
    getRoundBySlug(slug),
    getGlobalFaq(),
  ]);

  if (!round) notFound();

  const [buyers, position] = await Promise.all([
    getRecentBuyers(round.id, 8),
    session?.user?.id
      ? getUserRoundPosition(session.user.id, round.id)
      : Promise.resolve(null),
  ]);

  const pricing = resolveRoundPricing({
    totalRaisedUsd: round.totalRaisedUsd,
    targetRaisedUsd: round.targetRaisedUsd,
    startPriceUsd: round.startPriceUsd,
    floorPriceUsd: round.floorPriceUsd,
    tiers: round.tiers,
  });

  const themeKey = round.project?.themeKey ?? "flagship";
  const symbol = round.project?.symbol ?? "TOKEN";

  return (
    <div className={`theme-${themeKey}`}>
      <Section className="pt-10 pb-6">
        <Eyebrow>Collective purchase</Eyebrow>
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
          {round.name}
        </h1>
        {round.description && (
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
            {round.description}
          </p>
        )}
      </Section>

      <Section className="pb-10">
        <RoundCard
          round={round}
          buyers={buyers}
          isAuthed={!!session?.user}
          position={position}
        />
      </Section>

      {/* Price ladder */}
      <Section className="pb-14">
        <h2 className="mb-2 text-2xl font-semibold tracking-tight">
          How the price moves
        </h2>
        <p className="mb-6 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Each milestone below lowers the price per {symbol} for everyone in
          the round, not only for people who join afterwards. The lowest
          price applies only if the round reaches its full target before it
          closes.
        </p>

        <ol className="grid gap-px overflow-hidden rounded-2xl border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-4">
          {round.tiers.map((tier, i) => {
            const reached = i <= pricing.activeTierIndex;
            const active = i === pricing.activeTierIndex;

            return (
              <li
                key={tier.id}
                className={cn(
                  "bg-surface-raised p-5",
                  active && "bg-project-soft",
                )}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span
                    className={cn(
                      "flex size-6 items-center justify-center rounded-full text-[11px] font-bold",
                      reached
                        ? "bg-project text-project-foreground"
                        : "bg-accent text-muted-foreground",
                    )}
                  >
                    {i + 1}
                  </span>
                  {active && (
                    <span className="text-[10px] font-semibold tracking-wide text-project uppercase">
                      Current
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{tier.label}</p>
                <p className="tnum mt-1 text-xl font-semibold">
                  {formatTokenPrice(tier.pricePerTokenUsd)}
                </p>
                <p className="tnum mt-1 text-xs text-muted-foreground">
                  at ${formatCompact(tier.thresholdUsd)} raised
                </p>
              </li>
            );
          })}
        </ol>

        <div className="mt-4 rounded-xl border border-hairline bg-surface-raised px-5 py-4 text-sm">
          <p className="text-muted-foreground">
            {pricing.usdToNextTier !== null && pricing.usdToNextTier > 0 ? (
              <>
                <strong className="tnum text-foreground">
                  {formatUsd(pricing.usdToNextTier, { compact: true })}
                </strong>{" "}
                more needs to be raised to reach{" "}
                <strong className="tnum text-foreground">
                  {formatTokenPrice(pricing.nextPrice)}
                </strong>{" "}
                per {symbol}.
              </>
            ) : (
              <>This round is on its final price tier.</>
            )}
          </p>
        </div>
      </Section>

      <Faq items={faq} />
    </div>
  );
}
