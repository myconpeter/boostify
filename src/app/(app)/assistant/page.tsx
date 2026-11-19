import type { Metadata } from "next";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata: Metadata = { title: "BoostyFi AI" };

export default function Page() {
  return <ComingSoon title="BoostyFi AI" body="Your AI assistant will live here: ask about products, opportunities and your portfolio, and complete actions from the chat." />;
}
