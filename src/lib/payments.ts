/**
 * Payment options shown in the buy flow. Shared by client and server so the
 * quoted crypto amount is always recomputed server-side from the same table.
 *
 * Rates are indicative placeholders until a price feed is connected
 * (see MY-LIST.md, section 1).
 */
export type Currency = { code: string; name: string; color: string; mult?: string; usd: number; networks: string[] };

export const CURRENCIES: Currency[] = [
  { code: "USDT", name: "Tether", color: "#26a17b", usd: 1, networks: ["Ethereum (ERC-20)", "Tron (TRC-20)", "BSC (BEP-20)"] },
  { code: "USDC", name: "USD Coin", color: "#2775ca", usd: 1, networks: ["Ethereum (ERC-20)", "BSC (BEP-20)"] },
  { code: "BNB", name: "BNB", color: "#f3ba2f", usd: 600, networks: ["BSC (BEP-20)"] },
  { code: "TRX", name: "Tron", color: "#ff060a", usd: 0.12, networks: ["Tron (TRC-20)"] },
  { code: "BTC", name: "Bitcoin", color: "#f7931a", mult: "×1.5", usd: 60990, networks: ["Bitcoin"] },
  { code: "ETH", name: "Ethereum", color: "#627eea", mult: "×2.3", usd: 2400, networks: ["Ethereum (ERC-20)"] },
];

export const METHODS = [
  { id: "tronlink", label: "TronLink" },
  { id: "payx", label: "PayX" },
  { id: "referral", label: "Referral balance" },
] as const;

export type MethodId = (typeof METHODS)[number]["id"];

export function findCurrency(code: string, network: string) {
  const c = CURRENCIES.find((x) => x.code === code);
  if (!c || !c.networks.includes(network)) return null;
  return c;
}

/** Amount of `currency` to send for `usd`, rounded the way wallets expect. */
export function cryptoAmount(c: Currency, usd: number) {
  const v = usd / c.usd;
  return c.usd === 1 ? Number(v.toFixed(2)) : Number(v.toFixed(8));
}

/** Env key holding the receiving address for a currency + network. */
export function addressEnvKey(code: string, network: string) {
  return `PAY_ADDRESS_${code}_${network.split(" ")[0].toUpperCase()}`;
}

export const DEMO_ADDRESS: Record<string, string> = {
  Bitcoin: "bc1q-demo-address-do-not-send-0000000000000000",
  "Ethereum (ERC-20)": "0xDEMO0000000000000000000000000000DoNotSend",
  "Tron (TRC-20)": "TDEMO000000000000000000000000DoNotSend",
  "BSC (BEP-20)": "0xDEMO0000000000000000000000000000DoNotSend",
};

/** Basic format check for a receiving address on a network. Catches typos and wrong-network pastes. */
export function addressProblem(network: string, address: string): string | null {
  const a = address.trim();
  if (!a) return "Enter an address.";
  if (/\s/.test(a)) return "The address can't contain spaces.";
  if (network.startsWith("Ethereum") || network.startsWith("BSC"))
    return /^0x[0-9a-fA-F]{40}$/.test(a) ? null : "This network needs an address starting with 0x followed by 40 letters/numbers.";
  if (network.startsWith("Tron")) return /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(a) ? null : "Tron addresses start with T and are 34 characters long.";
  if (network === "Bitcoin")
    return /^(bc1[02-9ac-hj-np-z]{11,71}|[13][1-9A-HJ-NP-Za-km-z]{25,34})$/.test(a) ? null : "Bitcoin addresses start with bc1, 1 or 3.";
  return null;
}
