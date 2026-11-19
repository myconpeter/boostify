import type { Metadata } from "next";
import { getMediaCards } from "@/lib/media-cards";
import { MedPage } from "@/components/product/med-page";

export const metadata: Metadata = { title: "ATQM MED" };

export default async function Page() {
  return <MedPage media={await getMediaCards(8)} />;
}
