/**
 * Single source of truth for platform naming.
 *
 * The demo is presented under the reference name so the client can see a
 * like-for-like comparison. When the real name is chosen, change it here
 * and in the `--brand` tokens in globals.css - nothing else references
 * the name directly.
 */
export const BRAND = {
  /** Display name used in copy, titles and legal lines. */
  name: "BoostyFi",
  /** Uppercase wordmark used in the header and footer lockups. */
  wordmark: "BOOSTYFI",
  /** Used for referral codes and seeded demo accounts. */
  slug: "boostyfi",
  tagline: "Discover and back early-stage projects",
  description:
    "Browse tokenised projects, join collective purchase rounds, stake, and track your portfolio in one place.",
} as const;
