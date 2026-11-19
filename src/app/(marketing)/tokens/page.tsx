import type { Metadata } from "next";

import { PRODUCTS } from "@/content/products";
import type { AssetKey } from "@/content/assets";
import { ExploreTile, Heading } from "@/components/product/kit";

export const metadata: Metadata = { title: "Products" };

const HERO: Record<string, AssetKey> = {
  atqm: "hero-atqm",
  med: "hero-med",
  agtech: "hero-agtech",
  mobile: "hero-mobile",
  expo: "hero-expo",
  jggl: "hero-jggl",
  atleta: "hero-atleta",
  arteki: "hero-arteki",
  imba: "hero-imba",
};

export default function TokensPage() {
  const [featured, ...rest] = PRODUCTS;
  return (
    <div className="px-[clamp(12px,2.7vw,52px)] pt-4 pb-24">
      <Heading
        title="Products"
        lead="Explore ATQM and the projects of the ATOM ecosystem. Each page shows the project’s current stage and how to take part."
      />
      <div className="mt-8 grid gap-2">
        <ExploreTile image={HERO[featured.slug]} label={featured.name} href={featured.href} className="aspect-[2.55]" />
        <div className="grid gap-2 sm:grid-cols-2">
          {rest.map((p) => (
            <ExploreTile key={p.slug} image={HERO[p.slug]} label={p.name} href={p.href} buttonTop className="aspect-[1.77]" />
          ))}
        </div>
      </div>
    </div>
  );
}
