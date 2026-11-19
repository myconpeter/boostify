import type { Metadata } from "next";
import { PromoCheck } from "@/components/app/client-bits";
import { PageTitle, T } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "My offers" };

export default function OffersPage() {
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-6 rounded-xl bg-[linear-gradient(90deg,#fff_0%,#fff_50%,#fef7d2_80%,#fcefb0_100%)] p-6">
        <p className="text-[clamp(19px,1.25vw,24px)] text-[#252629]">Enter a promo code to check the offer.</p>
        <PromoCheck />
      </div>
      <div className="mt-12">
        <PageTitle>My offers</PageTitle>
        <p className={cn(T.body, "mt-10 text-[#b5b8bd]")}>Your offers will appear here.</p>
      </div>
    </div>
  );
}
