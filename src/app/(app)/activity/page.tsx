import type { Metadata } from "next";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata: Metadata = { title: "History" };

export default function Page() {
  return <ComingSoon title="History" body="Your full transaction and activity history will appear here." />;
}
