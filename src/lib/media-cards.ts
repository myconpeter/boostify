import { getMedia } from "@/lib/queries";
import type { AssetKey } from "@/content/assets";
import type { MediaCard } from "@/components/product/kit";

/** Media rows shaped for the product-page carousel. */
export async function getMediaCards(limit = 8): Promise<MediaCard[]> {
  const rows = await getMedia(limit);
  return rows.map((m) => ({
    title: m.title,
    date: (m.publishedAt ?? new Date()).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    image: `media-${m.sortOrder}` as AssetKey,
  }));
}
