import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LEGAL_DOCS, getLegalDoc } from "@/content/legal";
import { DocViewer } from "@/components/legal/doc-viewer";

export function generateStaticParams() {
  return LEGAL_DOCS.map((d) => ({ doc: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[doc]">): Promise<Metadata> {
  const { doc } = await params;
  return { title: getLegalDoc(doc)?.title ?? "Not found" };
}

export default async function Page({ params }: PageProps<"/[doc]">) {
  const { doc } = await params;
  const d = getLegalDoc(doc);
  if (!d) notFound();
  return <DocViewer doc={d} />;
}
