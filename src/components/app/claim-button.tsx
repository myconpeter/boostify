"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";

import { claimReferralRewardsAction } from "@/lib/actions/purchase-actions";
import { cn } from "@/lib/utils";

/** Claims all unclaimed referral rewards into the referral balance. */
export function ClaimButton({ amount, className }: { amount: number; className?: string }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const can = amount > 0 && !pending;
  return (
    <div className="relative">
      <button
        type="button"
        disabled={!can}
        onClick={() =>
          start(async () => {
            const r = await claimReferralRewardsAction();
            setMsg(r.error ?? "Claimed $" + (r.claimed ?? 0).toFixed(2) + " to your referral balance.");
          })
        }
        className={cn("flex h-14 w-full items-center justify-center gap-2 text-[clamp(15px,0.95vw,18px)]", can ? "btn-brand" : "bg-[#e8eaed] text-[#b5b8bd]", className)}
      >
        {pending && <Loader2 className="size-4 animate-spin" />} Claim
      </button>
      {msg && (
        <p role="status" className="absolute inset-x-0 top-full mt-1 px-2 text-center text-[12px] text-[#7b7e85]">
          {msg}
        </p>
      )}
    </div>
  );
}
