import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";

import { requireUser } from "@/lib/session";
import { getReferralStats } from "@/lib/app-data";
import { CopyButton } from "@/components/app/client-bits";
import { ReferralHistory } from "@/components/app/referral-history";
import { Card, PageTitle, T, money } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Referrals" };

export default async function ReferralsPage() {
  const user = await requireUser();
  const refs = await getReferralStats(user.id);
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host") ?? "localhost:3000"}`;
  const link = refs.code ? `${origin}/register?ref=${refs.code}` : "";

  return (
    <div className="space-y-4">
      <PageTitle>Referrals</PageTitle>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-6 rounded-xl bg-[linear-gradient(90deg,#fff_0%,#fff_55%,#fef7d2_80%,#fcefb0_100%)] p-6">
        <div>
          <p className={T.section}>Referral Link</p>
          <p className={cn(T.body, "mt-2 max-w-[400px] text-[#7b7e85]")}>Share it with friends. When they buy a pack, you earn a bonus.</p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <span className={cn(T.body, "flex h-14 w-full items-center justify-center truncate rounded-lg bg-[#f6f7f9] px-4 text-[#252629] sm:w-[min(360px,40vw)]")}>{link || "—"}</span>
          <CopyButton value={link} disabled={!link} />
        </div>
      </div>
      <div className="grid gap-2 lg:grid-cols-3">
        <Card className="flex flex-col">
          <p className={cn(T.body, "border-b border-[#eceef1] px-6 py-5 text-[#252629]")}>Referrals</p>
          <div className="flex flex-1 flex-col justify-between px-6 py-6">
            <p className={cn(T.body, "text-[#c4c6cb]")}>people</p>
            <p className={cn(T.big, "mt-14")}>{refs.count}</p>
          </div>
        </Card>
        <Card className="flex flex-col">
          <p className={cn(T.body, "border-b border-[#eceef1] px-6 py-5 text-[#252629]")}>Unclaimed rewards</p>
          <div className="flex-1 px-6 py-6">
            <p className={cn(T.body, "text-[#c4c6cb]")}>{refs.count} referrals</p>
            <p className={cn(T.big, "mt-3")}>{money(refs.unclaimed, { cents: refs.unclaimed % 1 !== 0 })}</p>
          </div>
          <button type="button" disabled={refs.unclaimed <= 0} className={cn(T.body, "h-14", refs.unclaimed > 0 ? "btn-brand" : "bg-[#e8eaed] text-[#b5b8bd]")}>
            Claim
          </button>
        </Card>
        <Card className="flex flex-col">
          <p className={cn(T.body, "border-b border-[#eceef1] px-6 py-5 text-[#252629]")}>Available for purchases</p>
          <div className="flex-1 px-6 py-6">
            <p className={cn(T.body, "text-[#c4c6cb]")}>Claim your rewards to use them for purchases on BoostyFi.</p>
            <p className={cn(T.big, "mt-2")}>$0.00</p>
          </div>
          <Link href="/#round" className={cn(T.body, "btn-brand flex h-14 items-center justify-center")}>
            Use rewards
          </Link>
        </Card>
      </div>
      <ReferralHistory rows={refs.history.map((r) => ({ ...r, date: r.date.toISOString() }))} />
    </div>
  );
}
