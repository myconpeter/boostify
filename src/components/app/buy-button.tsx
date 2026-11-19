"use client";

import { openBuy, type BuyRequest } from "@/components/app/buy-modal";

/** Any button that starts the Collective purchase modal. */
export function BuyButton({ req, className, children, label }: { req: BuyRequest; className?: string; children: React.ReactNode; label?: string }) {
  return (
    <button type="button" onClick={() => openBuy(req)} className={className} aria-label={label}>
      {children}
    </button>
  );
}
