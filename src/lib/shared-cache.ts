import "server-only";
import { unstable_cache } from "next/cache";

/**
 * Shared cache for PUBLIC read queries (projects, rounds, packs, media, FAQ,
 * Legion Race). Every visitor and crawler gets the same result, so the
 * database is read at most once per `PUBLIC_TTL` per query instead of on
 * every page view. This keeps a serverless Postgres asleep most of the time.
 *
 * Never use it for anything user-specific (wallets, holdings, orders) or for
 * the purchase path itself: those must always read live data.
 *
 * Next's cache stores JSON, which turns Dates into strings, so values are
 * encoded with a Date marker and revived on the way out.
 */

export const PUBLIC_TTL = 60; // seconds
export const PUBLIC_TAG = "public-data";

const DATE = "__date__";

function encode(v: unknown): unknown {
  if (v instanceof Date) return { [DATE]: v.toISOString() };
  if (Array.isArray(v)) return v.map(encode);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, encode(x)]));
  return v;
}

function decode(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(decode);
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    if (typeof o[DATE] === "string" && Object.keys(o).length === 1) return new Date(o[DATE]);
    return Object.fromEntries(Object.entries(o).map(([k, x]) => [k, decode(x)]));
  }
  return v;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function sharedCache<F extends (...args: any[]) => Promise<unknown>>(key: string, fn: F): F {
  const cached = unstable_cache(async (...args: Parameters<F>) => encode(await fn(...args)), [key], { revalidate: PUBLIC_TTL, tags: [PUBLIC_TAG] });
  return (async (...args: Parameters<F>) => decode(await cached(...args))) as F;
}
