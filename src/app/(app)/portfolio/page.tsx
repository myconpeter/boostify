import type { Metadata } from "next";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata: Metadata = { title: "Portfolio" };

export default function Page() {
  return <ComingSoon title="Portfolio" body="Your holdings, balances and portfolio value over time will appear here." />;
}
