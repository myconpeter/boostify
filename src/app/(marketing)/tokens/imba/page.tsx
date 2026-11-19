import type { Metadata } from "next";
import { ImbaPage } from "@/components/product/partner-pages";

export const metadata: Metadata = { title: "IMBA" };

export default function Page() {
  return <ImbaPage />;
}
