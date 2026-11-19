import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";

import { requireUser } from "@/lib/session";
import { getRoundBySlug, getUserRoundPosition } from "@/lib/queries";
import { formatUsd, formatCompact } from "@/lib/money";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Purchase confirmed" };

export default async function ReceiptPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ amount?: string }>;
}) {
  const { slug } = await params;
  const { amount } = await searchParams;

  const user = await requireUser();
  const round = await getRoundBySlug(slug);
  if (!round) notFound();

  const position = await getUserRoundPosition(user.id, round.id);
  const themeKey = round.project?.themeKey ?? "flagship";
  const symbol = round.project?.symbol ?? "TOKEN";

  return (
    <div className={`theme-${themeKey} mx-auto max-w-lg text-center`}>
      <span className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-project text-project-foreground">
        <Check className="size-7" />
      </span>

      <h1 className="text-2xl font-semibold tracking-tight">
        You&apos;re in the round
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {amount ? `${formatUsd(amount)} committed to ` : "Your contribution to "}
        {round.name} is confirmed.
      </p>

      <dl className="mt-7 space-y-3 rounded-2xl border border-hairline bg-surface-raised p-5 text-left text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Total committed</dt>
          <dd className="tnum font-semibold">
            {formatUsd(position.amountUsd)}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Total allocation</dt>
          <dd className="tnum font-semibold">
            {formatCompact(position.tokenAmount)} {symbol}
          </dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <Button
          asChild
          className="h-11 flex-1 rounded-xl bg-project font-semibold text-project-foreground hover:bg-project/90"
        >
          <Link href="/dashboard/tokens">View tokens</Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className="h-11 flex-1 rounded-xl"
        >
          <Link href={`/rounds/${round.slug}`}>Back to the round</Link>
        </Button>
      </div>
    </div>
  );
}
