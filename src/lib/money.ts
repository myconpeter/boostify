/**
 * Money helpers.
 *
 * Every monetary value crosses the DB boundary as a decimal *string*
 * (drizzle `numeric`), never a JS number. Parse at the edge, format for
 * display, and keep arithmetic explicit.
 */

export function toNumber(value: string | number | null | undefined): number {
  if (value === null || value === undefined) return 0;
  const n = typeof value === "number" ? value : Number.parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}

export function formatUsd(
  value: string | number | null | undefined,
  opts: { decimals?: number; compact?: boolean } = {},
): string {
  const n = toNumber(value);
  const { decimals, compact = false } = opts;

  if (compact) {
    return `$${formatCompact(n)}`;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: decimals ?? (Number.isInteger(n) ? 0 : 2),
    maximumFractionDigits: decimals ?? 2,
  }).format(n);
}

/** 23560000 -> "23.56M"   18359 -> "18.36K" */
export function formatCompact(value: string | number | null | undefined): string {
  const n = toNumber(value);
  const abs = Math.abs(n);

  if (abs >= 1_000_000_000) return `${trim(n / 1_000_000_000)}B`;
  if (abs >= 1_000_000) return `${trim(n / 1_000_000)}M`;
  if (abs >= 1_000) return `${trim(n / 1_000)}K`;
  return trim(n);
}

function trim(n: number): string {
  const fixed = n.toFixed(2);
  if (fixed.endsWith(".00")) return fixed.slice(0, -3);
  if (fixed.endsWith("0")) return fixed.slice(0, -1);
  return fixed;
}

/** Token prices need more precision than currency: $0.097, $0.019 */
export function formatTokenPrice(value: string | number | null | undefined): string {
  const n = toNumber(value);
  if (n === 0) return "$0";
  const decimals = n < 0.01 ? 4 : n < 1 ? 3 : 2;
  return `$${n.toFixed(decimals)}`;
}

export function formatTokenAmount(
  value: string | number | null | undefined,
  symbol?: string,
): string {
  const n = toNumber(value);
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: n < 1 ? 6 : 2,
  }).format(n);
  return symbol ? `${formatted} ${symbol}` : formatted;
}

export function formatPercent(
  value: string | number | null | undefined,
  decimals = 2,
): string {
  return `${toNumber(value).toFixed(decimals)}%`;
}

/**
 * Mask a handle for public buyer feeds:
 *   "andrewsmith601" -> "and***601"
 *   "yuno"           -> "y***o"
 */
export function maskHandle(handle: string | null | undefined): string {
  if (!handle) return "anon***";
  const h = handle.trim();
  if (h.length <= 2) return `${h.slice(0, 1) || "a"}***`;
  if (h.length <= 6) return `${h.slice(0, 1)}***${h.slice(-1)}`;
  return `${h.slice(0, 3)}***${h.slice(-3)}`;
}
