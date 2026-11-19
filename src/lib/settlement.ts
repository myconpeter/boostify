/**
 * Settlement adapter.
 *
 * Everything that moves money goes through this interface. Today the only
 * working implementation is `mockSettlement`, which records against the
 * internal ledger and confirms instantly - enough to exercise every flow
 * in the UI end to end without touching real funds.
 *
 * To go live, add a real implementation (payment provider or on-chain) and
 * switch on SETTLEMENT_MODE. Nothing in the app layer needs to change:
 * callers only ever see `SettlementResult`.
 */

export type SettlementIntent = {
  userId: string;
  amountUsd: number;
  reference: string;
  description?: string;
};

export type SettlementResult =
  | { ok: true; externalRef: string; confirmedAt: Date }
  | { ok: false; reason: string };

export interface SettlementProvider {
  readonly mode: "mock" | "live";
  charge(intent: SettlementIntent): Promise<SettlementResult>;
  refund(externalRef: string): Promise<SettlementResult>;
}

const mockSettlement: SettlementProvider = {
  mode: "mock",
  async charge(intent) {
    if (!Number.isFinite(intent.amountUsd) || intent.amountUsd <= 0) {
      return { ok: false, reason: "Amount must be greater than zero." };
    }
    return {
      ok: true,
      externalRef: `mock_${intent.reference}_${Date.now()}`,
      confirmedAt: new Date(),
    };
  },
  async refund(externalRef) {
    return {
      ok: true,
      externalRef: `refund_${externalRef}`,
      confirmedAt: new Date(),
    };
  },
};

const liveSettlement: SettlementProvider = {
  mode: "live",
  async charge() {
    return {
      ok: false,
      reason:
        "Live settlement is not configured. Wire a provider into src/lib/settlement.ts before setting SETTLEMENT_MODE=live.",
    };
  },
  async refund() {
    return { ok: false, reason: "Live settlement is not configured." };
  },
};

export function getSettlement(): SettlementProvider {
  return process.env.SETTLEMENT_MODE === "live" ? liveSettlement : mockSettlement;
}
