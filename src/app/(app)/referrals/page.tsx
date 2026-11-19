import type { Metadata } from "next";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata: Metadata = { title: "Referrals" };

export default function Page() {
  return <ComingSoon title="Referrals" body="Your referral link, invited users and referral rewards will appear here." />;
}
