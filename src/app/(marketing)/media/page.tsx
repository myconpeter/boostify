import type { Metadata } from "next";

import { getMediaFeed, getNavProjects } from "@/lib/queries";
import {
  MediaBrowser,
  type MediaRow,
  type ProductOption,
} from "@/components/media/media-browser";

export const metadata: Metadata = { title: "Media" };

function formatDate(d: Date) {
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default async function MediaPage() {
  const [rows, productRows] = await Promise.all([getMediaFeed(), getNavProjects()]);

  const items: MediaRow[] = rows.map((r) => ({
    ...r,
    publishedAt: formatDate(r.publishedAt),
  }));

  const products: ProductOption[] = productRows;

  return <MediaBrowser items={items} products={products} />;
}
