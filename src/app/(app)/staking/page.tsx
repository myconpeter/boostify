import type { Metadata } from "next";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata: Metadata = { title: "Staking" };

export default function Page() {
  return <ComingSoon title="Staking" body="Lock periods, active staking positions and accrued rewards will appear here." />;
}
