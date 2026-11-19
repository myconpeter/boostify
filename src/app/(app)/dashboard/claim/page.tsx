import type { Metadata } from "next";
import { Card, PageTitle, T } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Claim" };

export default function ClaimPage() {
  return (
    <div className="space-y-2">
      <PageTitle>Claim TEKI</PageTitle>
      <Card className="mt-8 p-6">
        <p className={cn(T.body, "text-[#252629]")}>Submit a request to claim your unlocked TEKI. Processing takes several days.</p>
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          {["Available to claim", "Claimed", "In progress", "Unlocked"].map((l) => (
            <div key={l} className="rounded-lg bg-[#f6f7f9] px-4 py-5">
              <p className={cn(T.body, "text-[#7b7e85]")}>{l}</p>
              <p className="mt-3 text-[clamp(20px,1.3vw,25px)] text-[#252629]">0 TEKI</p>
              <p className="mt-1 text-[clamp(13px,0.85vw,16px)] text-[#c4c6cb]">$0</p>
            </div>
          ))}
        </div>
        <button type="button" disabled className={cn(T.body, "mt-6 h-14 rounded-lg bg-[#f6f7f9] px-6 text-[#b5b8bd]")}>
          Submit claim request
        </button>
        <p className={cn(T.body, "mt-4 text-[#7b7e85]")}>There is nothing to claim yet.</p>
      </Card>
      <Card className="p-6">
        <p className={T.section}>Your claim requests</p>
        <p className={cn(T.body, "mt-6 rounded-lg bg-[#f6f7f9] px-4 py-4 text-[#7b7e85]")}>No claim requests yet.</p>
      </Card>
    </div>
  );
}
