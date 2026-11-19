import type { Metadata } from "next";
import { getMediaCards } from "@/lib/media-cards";
import { MobilePage } from "@/components/product/mobile-page";

export const metadata: Metadata = { title: "ATQM MOBILE" };

export default async function Page() {
  return <MobilePage media={await getMediaCards(8)} />;
}
