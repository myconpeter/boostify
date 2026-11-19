import type { Metadata } from "next";
import { getMediaCards } from "@/lib/media-cards";
import { AgtechPage } from "@/components/product/agtech-page";

export const metadata: Metadata = { title: "ATQM AGTECH" };

export default async function Page() {
  return <AgtechPage media={await getMediaCards(8)} />;
}
