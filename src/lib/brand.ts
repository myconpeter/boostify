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
  name: "Atom Quantum Vault",
  /** Uppercase wordmark used in the header and footer lockups. */
  wordmark: "ATOM QUANTUM VAULT",
  /** Used for referral codes and seeded demo accounts. */
  slug: "atomquantumvault",
  tagline: "Discover and back early-stage projects",
  description:
    "Browse tokenised projects, join collective purchase rounds, stake, and track your portfolio in one place.",
} as const;

/** Official contact and community links, shown across the public site and the user dashboard. */
export const LINKS = {
  /** Support / personal manager / community. */
  telegram: "https://t.me/philgodlewskiofficial3",
} as const;

/** Where a social icon points. Only Telegram is set up; the others stay inert until their links are added. */
export function socialHref(kind: string): string {
  return kind === "telegram" ? LINKS.telegram : "#";
}

/** Extra props for an <a> that may leave the site. */
export function externalProps(href: string) {
  return href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {};
}
