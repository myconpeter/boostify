import type { Metadata } from "next";
import { VestingTabs } from "@/components/app/vesting-tabs";
import { PageTitle } from "@/components/app/ui";

export const metadata: Metadata = { title: "Vesting" };

export default function VestingPage() {
  return (
    <div>
      <PageTitle>Vesting</PageTitle>
      <VestingTabs />
    </div>
  );
}
