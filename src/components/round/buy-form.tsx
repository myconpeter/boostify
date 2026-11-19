"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowRight, Wallet } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  buyRoundAction,
  type PurchaseState,
} from "@/lib/actions/purchase-actions";
import { formatTokenAmount, formatUsd, formatTokenPrice } from "@/lib/money";
import { quoteTokens } from "@/lib/pricing";

const initial: PurchaseState = {};

function Submit({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      disabled={pending || disabled}
      className="h-12 w-full rounded-xl bg-project text-base font-semibold text-project-foreground hover:bg-project/90"
    >
      {pending ? "Confirming..." : "Confirm purchase"}
      {!pending && <ArrowRight className="size-4" />}
    </Button>
  );
}

export function BuyForm({
  roundSlug,
  roundName,
  symbol,
  price,
  minimumEntry,
  availableUsd,
  defaultAmount,
}: {
  roundSlug: string;
  roundName: string;
  symbol: string;
  price: number;
  minimumEntry: number;
  availableUsd: number;
  defaultAmount: number;
}) {
  const [state, action] = useActionState(buyRoundAction, initial);
  const [amount, setAmount] = useState(String(defaultAmount));

  const parsed = Number.parseFloat(amount);
  const valid = Number.isFinite(parsed) && parsed >= minimumEntry;
  const affordable = valid && parsed <= availableUsd;
  const tokens = valid ? quoteTokens(parsed, price) : 0;

  const presets = [minimumEntry, 100, 1000, 5000].filter(
    (v, i, a) => v >= minimumEntry && a.indexOf(v) === i,
  );

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="roundSlug" value={roundSlug} />

      <div>
        <label
          htmlFor="amountUsd"
          className="mb-2 block text-sm font-medium"
        >
          Amount to contribute
        </label>
        <div className="flex items-center rounded-xl border border-hairline bg-surface px-4">
          <span className="text-lg text-muted-foreground">$</span>
          <input
            id="amountUsd"
            name="amountUsd"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))}
            className="tnum w-full bg-transparent px-2 py-3.5 text-lg font-semibold outline-none"
          />
          <span className="text-sm font-medium text-muted-foreground">USD</span>
        </div>

        <div className="mt-2 flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setAmount(String(p))}
              className="rounded-full border border-hairline px-3 py-1 text-xs font-medium transition-colors hover:bg-accent"
            >
              {formatUsd(p, { decimals: 0 })}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAmount(String(Math.floor(availableUsd)))}
            className="rounded-full border border-hairline px-3 py-1 text-xs font-medium transition-colors hover:bg-accent"
          >
            Max
          </button>
        </div>
      </div>

      {/* Summary */}
      <dl className="space-y-2.5 rounded-xl border border-hairline bg-surface p-4 text-sm">
        <Row label="Round" value={roundName} />
        <Row label={`Price per ${symbol}`} value={formatTokenPrice(price)} />
        <Row
          label="You receive"
          value={formatTokenAmount(tokens, symbol)}
          strong
        />
        <div className="h-px bg-hairline" />
        <Row
          label="Available balance"
          value={formatUsd(availableUsd)}
          muted
        />
        <Row
          label="Balance after"
          value={formatUsd(Math.max(0, availableUsd - (valid ? parsed : 0)))}
          muted
        />
      </dl>

      {!valid && amount !== "" && (
        <p className="text-sm text-negative">
          The minimum entry is {formatUsd(minimumEntry, { decimals: 0 })}.
        </p>
      )}

      {valid && !affordable && (
        <div className="flex items-start gap-2 rounded-xl bg-warning/12 px-4 py-3 text-sm">
          <Wallet className="mt-0.5 size-4 shrink-0" />
          <span>
            That is more than your available balance. Top up from{" "}
            <strong>Settings</strong>, or lower the amount.
          </span>
        </div>
      )}

      {state.error && (
        <p className="rounded-xl bg-negative/10 px-4 py-3 text-sm text-negative">
          {state.error}
        </p>
      )}

      <Submit disabled={!affordable} />

      <p className="text-center text-xs text-muted-foreground">
        Token purchases carry risk. The price shown is the round&apos;s
        current tier and can change as the pool fills.
      </p>
    </form>
  );
}

function Row({
  label,
  value,
  strong,
  muted,
}: {
  label: string;
  value: string;
  strong?: boolean;
  muted?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className={muted ? "text-muted-foreground" : ""}>{label}</dt>
      <dd
        className={`tnum text-right ${
          strong ? "text-base font-semibold" : "font-medium"
        } ${muted ? "text-muted-foreground" : ""}`}
      >
        {value}
      </dd>
    </div>
  );
}
