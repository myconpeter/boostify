import type React from "react";
import type { AssetKey } from "./assets";

/**
 * Marketing catalogue: drives the Products menu, product routes and each
 * product page's accent. `accent` re-skins header buttons and highlights on
 * that product's page (MED, AGTECH and MOBILE do this on the reference).
 */
export type Product = {
  slug: string;
  href: string;
  menuLabel: string;
  name: string;
  menuBlurb: string;
  menuImage: AssetKey;
  logo?: AssetKey;
  /** Small round icon in the menu's bottom row. */
  iconGradient?: string;
  accent: string;
  accentForeground: string;
  row: "featured" | "sector" | "partner";
  /** Full page theme. Omitted = the default yellow. */
  theme?: { hi: string; text: string; soft: string; glow: string };
  /** Hero photo is dark, so the floating header logo turns white. */
  heroDark?: boolean;
};

export function themeVars(p?: Product): React.CSSProperties | undefined {
  if (!p?.theme) return undefined;
  return {
    ["--pa" as string]: p.accent,
    ["--pa-hi" as string]: p.theme.hi,
    ["--pa-fg" as string]: p.accentForeground,
    ["--pa-text" as string]: p.theme.text,
    ["--pa-soft" as string]: p.theme.soft,
    ["--pa-glow" as string]: p.theme.glow,
  };
}

export const PRODUCTS: Product[] = [
  {
    slug: "atqm",
    href: "/tokens/atqm",
    menuLabel: "ATQM",
    name: "ATQM",
    menuBlurb:
      "The utility token of the Atom Quantum post-quantum blockchain, designed for transaction fees and network participation.",
    menuImage: "menu-atqm",
    logo: "logo-atqm",
    accent: "#f4cf03",
    accentForeground: "#252629",
    row: "featured",
    heroDark: true,
  },
  {
    slug: "med",
    href: "/tokens/med",
    menuLabel: "MED",
    name: "ATQM MED",
    menuBlurb:
      "ATQM MedTech helps medical technology teams prepare products for international markets.",
    menuImage: "menu-med",
    accent: "#2231d3",
    accentForeground: "#ffffff",
    row: "sector",
    theme: { hi: "#4955e6", text: "#2231d3", soft: "#e6e8fb", glow: "#7d86f0" },
  },
  {
    slug: "agtech",
    href: "/tokens/agtech",
    menuLabel: "AGTECH",
    name: "ATQM AGTECH",
    menuBlurb:
      "A vertically integrated ecosystem combining agricultural hardware, carbon infrastructure, industrial hemp, and proprietary R&D.",
    menuImage: "menu-agtech",
    accent: "#1e7a3c",
    accentForeground: "#ffffff",
    row: "sector",
    theme: { hi: "#2f9a52", text: "#1e7a3c", soft: "#e3f2e8", glow: "#78c493" },
    heroDark: true,
  },
  {
    slug: "mobile",
    href: "/tokens/mobile",
    menuLabel: "MOBILE",
    name: "ATQM MOBILE",
    menuBlurb:
      "The team develops and tests consumer apps, stage by stage, from idea to the app stores.",
    menuImage: "menu-mobile",
    accent: "#ff0055",
    accentForeground: "#ffffff",
    row: "sector",
    theme: { hi: "#ff4d85", text: "#ff0055", soft: "#ffe3ec", glow: "#ff8fb2" },
    heroDark: true,
  },
  {
    slug: "expo",
    href: "/tokens/expo",
    menuLabel: "EXPO",
    name: "The EXPO Pack",
    menuBlurb:
      "The ATQM collective purchase on Atom Quantum Vault. October 16-18, 2026, Minsk.",
    menuImage: "menu-expo",
    accent: "#f4cf03",
    accentForeground: "#252629",
    row: "sector",
    heroDark: true,
  },
  {
    slug: "jggl",
    href: "/tokens/jggl",
    menuLabel: "JGGL",
    name: "JGGL",
    menuBlurb: "Create music and discover AI artists on JGGL.",
    menuImage: "menu-jggl",
    logo: "logo-jggl",
    iconGradient: "linear-gradient(135deg,#ff8a1f,#ff3d17)",
    accent: "#f4cf03",
    accentForeground: "#252629",
    row: "partner",
  },
  {
    slug: "atleta",
    href: "/tokens/atla",
    menuLabel: "ATLETA",
    name: "ATLA",
    menuBlurb: "Built for Champions. Powered by ATLA.",
    menuImage: "menu-atleta",
    logo: "logo-atleta",
    iconGradient: "linear-gradient(135deg,#5866ff,#2231d3)",
    accent: "#f4cf03",
    accentForeground: "#252629",
    row: "partner",
  },
  {
    slug: "arteki",
    href: "/tokens/arteki",
    menuLabel: "ARTEKI",
    name: "ARTEKI",
    menuBlurb: "Arteki develops animated films with AI-assisted production tools.",
    menuImage: "menu-arteki",
    logo: "logo-arteki",
    iconGradient: "linear-gradient(135deg,#6fd8ff,#2fb4ea)",
    accent: "#f4cf03",
    accentForeground: "#252629",
    row: "partner",
  },
  {
    slug: "imba",
    href: "/tokens/imba",
    menuLabel: "IMBA",
    name: "IMBA",
    menuBlurb: "Find First. Own First. Be IMBA.",
    menuImage: "menu-imba",
    logo: "logo-imba",
    iconGradient: "linear-gradient(135deg,#ff4f86,#d9174f)",
    accent: "#f4cf03",
    accentForeground: "#252629",
    row: "partner",
  },
];

export function productForPath(pathname: string | null | undefined) {
  if (!pathname) return undefined;
  return PRODUCTS.find(
    (p) => pathname === p.href || pathname.startsWith(p.href + "/"),
  );
}
