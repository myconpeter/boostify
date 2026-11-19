import type { Metadata } from "next";

import { db } from "@/db";
import { mediaItems, projects } from "@/db/schema";
import { desc, eq, asc } from "drizzle-orm";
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
  const [rows, productRows] = await Promise.all([
    db
      .select({
        id: mediaItems.id,
        title: mediaItems.title,
        summary: mediaItems.summary,
        kind: mediaItems.kind,
        publishedAt: mediaItems.publishedAt,
        projectSlug: projects.slug,
        projectSymbol: projects.symbol,
        projectName: projects.name,
        themeKey: projects.themeKey,
      })
      .from(mediaItems)
      .leftJoin(projects, eq(mediaItems.projectId, projects.id))
      .orderBy(desc(mediaItems.publishedAt)),
    db
      .select({
        slug: projects.slug,
        name: projects.name,
        symbol: projects.symbol,
        themeKey: projects.themeKey,
      })
      .from(projects)
      .orderBy(asc(projects.navOrder)),
  ]);

  const items: MediaRow[] = rows.map((r) => ({
    ...r,
    publishedAt: formatDate(r.publishedAt),
  }));

  const products: ProductOption[] = productRows;

  return <MediaBrowser items={items} products={products} />;
}
