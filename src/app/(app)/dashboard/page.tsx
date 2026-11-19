import type { Metadata } from "next";
import Link from "next/link";

import { requireUser } from "@/lib/session";
import { getActualPaid, getHistory, getPools, getReferralStats, getTokenBalances } from "@/lib/app-data";
import { getFeaturedRound } from "@/lib/queries";
import { RefImage } from "@/components/ref-image";
import { CountdownDHM } from "@/components/landing/countdown-dhm";
import { AtqmCard, TabPanels } from "@/components/app/client-bits";
import { BuyButton } from "@/components/app/buy-button";
import { HistoryTable } from "@/components/app/history-table";
import { Card, CardHead, EmptyRow, PoolCard, SectionLink, T, money } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Overview" };

export default async function OverviewPage() {
  const user = await requireUser();
  const [round, paid, pools, refs, balances, history] = await Promise.all([
    getFeaturedRound(),
    getActualPaid(user.id),
    getPools(user.id),
    getReferralStats(user.id),
    getTokenBalances(user.id),
    getHistory(user.id, 5),
  ]);

  return (
    <div className="space-y-4">
      {/* Expo banner */}
      <div className="flex flex-wrap items-center gap-6 rounded-xl bg-[linear-gradient(90deg,#1f2023_0%,#252629_55%,#5b4a12_100%)] p-2 pr-6">
        <RefImage k="expo-pack-render" tone="warm" className="size-[112px] rounded-lg bg-[#2c2d31]" imgClassName="object-contain" />
        <p className="flex-1 text-[clamp(22px,1.65vw,32px)] text-white">Get into the Expo Pack while you still can.</p>
        <div className="flex flex-col items-center gap-3 py-2">
          <BuyButton
            req={{ product: "ATQM Genesis", pack: "The EXPO Pack", price: pools[0]?.price ?? 0.15, minimum: 1000, roundSlug: "expo-pack" }}
            className="btn-brand inline-flex h-14 w-[200px] items-center justify-center rounded-lg text-[18px]"
          >
            Join
          </BuyButton>
          {round && (
            <span className="flex items-center gap-2 text-[clamp(14px,0.95vw,18px)] text-[#f4cf03]">
              <span className="size-4 rounded-full bg-[#f4cf03]" />
              <CountdownDHM to={round.closesAt.toISOString()} className="tabular-nums" />
            </span>
          )}
        </div>
      </div>

      <AtqmCard balance={balances.get("ATQM")?.balance ?? 0} />

      <Card className="mt-10 px-6 py-6">
        <p className={T.big}>{money(paid)}</p>
        <p className={cn(T.body, "mt-4 text-[#7b7e85]")}>Actual paid</p>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHead title="Staking" href="/dashboard/staking" linkLabel="View staking" />
          <p className={cn(T.body, "flex min-h-[214px] items-center px-6 text-[#b5b8bd]")}>No staking positions yet.</p>
        </Card>
        <Card>
          <CardHead title="Referrals" href="/dashboard/referrals" linkLabel="View referrals" />
          <div className="grid min-h-[214px] grid-cols-2">
            <div className="flex flex-col justify-between border-r border-[#eceef1] px-6 py-6">
              <p className={cn(T.body, "text-[#b5b8bd]")}>Total referrals</p>
              <p className={T.big}>{refs.count}</p>
            </div>
            <div className="flex flex-col">
              <div className="flex-1 px-6 pt-10">
                <p className={cn(T.body, "text-[#b5b8bd]")}>{refs.count} referrals</p>
                <p className={cn(T.big, "mt-2")}>{money(refs.unclaimed, { cents: refs.unclaimed % 1 !== 0 })}</p>
              </div>
              <Link
                href="/dashboard/referrals"
                className={cn(T.body, "mt-4 flex h-14 items-center justify-center", refs.unclaimed > 0 ? "btn-brand" : "bg-[#f8e98a] text-[#a89a5a]")}
              >
                Claim
              </Link>
            </div>
          </div>
        </Card>
      </div>

      <div className="pt-8">
        <SectionLink title="Collective purchases" href="/dashboard/collective" label="View pools" />
        <div className="mt-6">{pools[0] && <PoolCard pool={pools[0]} />}</div>
      </div>

      <div className="pt-8">
        <SectionLink title="Transaction History" href="/dashboard/history" label="View more" />
        <TabPanels tabs={["Transactions", "Migrations"]} id="overview-history" className="mt-6">
          {[
            history.length ? (
              <HistoryTable key="t" rows={history} compact />
            ) : (
              <Card key="t" className="border border-[#eceef1]">
                <EmptyRow>Your transaction history will appear here.</EmptyRow>
              </Card>
            ),
            <Card key="m" className="border border-[#eceef1]">
              <EmptyRow>Your migrations will appear here.</EmptyRow>
            </Card>,
          ]}
        </TabPanels>
      </div>
    </div>
  );
}
