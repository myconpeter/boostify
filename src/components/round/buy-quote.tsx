"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatTokenAmount } from "@/lib/money";
import { quoteTokens } from "@/lib/pricing";

/**
 * Amount input with a live token quote, matching the "10000 USDT -> 0.04"
 * pairing on the reference pack card.
 */
export function BuyQuote({
  roundSlug,
  symbol,
  price,
  minimumEntry,
  isAuthed,
}: {
  roundSlug: string;
  symbol: string;
  price: number;
  minimumEntry: number;
  isAuthed: boolean;
}) {
  const [amount, setAmount] = useState("1000");

  const parsed = Number.parseFloat(amount);
  const valid = Number.isFinite(parsed) && parsed >= minimumEntry;
  const tokens = valid ? quoteTokens(parsed, price) : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-stretch gap-2">
        <div className="flex flex-1 items-center rounded-xl border border-hairline bg-surface px-3">
          <input
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))}
            aria-label="Amount in USD"
            className="tnum w-full bg-transparent py-2.5 text-sm font-medium outline-none"
          />
          <span className="text-xs font-medium text-muted-foreground">USD</span>
        </div>

        <div className="flex min-w-[120px] items-center justify-between gap-2 rounded-xl border border-hairline bg-surface px-3">
          <span className="tnum text-sm font-medium">
            {tokens > 0 ? formatTokenAmount(tokens) : "0"}
          </span>
          <span className="text-xs font-medium text-muted-foreground">
            {symbol}
          </span>
        </div>
      </div>

      {!valid && amount !== "" && (
        <p className="text-xs text-negative">
          Minimum entry is ${minimumEntry.toLocaleString()}.
        </p>
      )}

      {isAuthed ? (
        <Button
          asChild
          className="h-11 w-full rounded-xl bg-project font-semibold text-project-foreground hover:bg-project/90"
        >
          <Link
            href={`/rounds/${roundSlug}/buy?amount=${valid ? parsed : minimumEntry}`}
          >
            Buy {symbol}
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      ) : (
        <Button
          asChild
          className="h-11 w-full rounded-xl bg-project font-semibold text-project-foreground hover:bg-project/90"
        >
          <Link href={`/login?next=/rounds/${roundSlug}/buy`}>
            Log in to buy
          </Link>
        </Button>
      )}
    </div>
  );
}
