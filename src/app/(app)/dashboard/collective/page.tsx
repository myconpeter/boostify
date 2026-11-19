import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { getPools } from "@/lib/app-data";
import { TabPanels } from "@/components/app/client-bits";
import { Card, PageTitle, PoolCard, T, money } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Collective purchases" };

export default async function CollectivePage() {
  const user = await requireUser();
  const pools = await getPools(user.id);
  const mine = pools.filter((p) => p.contributedUsd > 0);
  const other = pools.filter((p) => p.contributedUsd === 0);
  const total = mine.reduce((s, p) => s + p.contributedUsd, 0);

  const list = (active: boolean) => {
    const m = mine.filter((p) => p.active === active);
    const o = other.filter((p) => p.active === active);
    return (
      <div className="space-y-10">
        <section>
          <h2 className={T.section}>
            Your pools <span className="ml-2 text-[#c4c6cb]">{m.length}</span>
          </h2>
          <div className="mt-6 space-y-4">
            {m.length ? m.map((p) => <PoolCard key={p.key} pool={p} />) : <Card className={cn(T.body, "px-6 py-6 text-[#252629]")}>You have not joined any pools yet.</Card>}
          </div>
        </section>
        <section>
          <h2 className={T.section}>
            Other pools <span className="ml-2 text-[#c4c6cb]">{o.length}</span>
          </h2>
          <div className="mt-6 space-y-4">
            {o.length ? o.map((p) => <PoolCard key={p.key} pool={p} />) : <Card className={cn(T.body, "px-6 py-6 text-[#7b7e85]")}>No pools here.</Card>}
          </div>
        </section>
      </div>
    );
  };

  return (
    <div className="space-y-10">
      <PageTitle>Collective purchases</PageTitle>
      <div className="grid gap-4 md:grid-cols-2">
        <StatCard title="Total contributed (USDT)" sub="in USDT" value={money(total)} />
        <StatCard title="Pools joined" sub="Pools joined" value={String(mine.length)} />
      </div>
      <TabPanels tabs={["Active", "Completed"]} id="pools-tab">
        {[<div key="a">{list(true)}</div>, <div key="c">{list(false)}</div>]}
      </TabPanels>
    </div>
  );
}

function StatCard({ title, sub, value }: { title: string; sub: string; value: string }) {
  return (
    <Card>
      <p className={cn(T.body, "border-b border-[#eceef1] px-6 py-5 text-[#252629]")}>{title}</p>
      <div className="px-6 pt-6 pb-6">
        <p className={cn(T.body, "text-[#c4c6cb]")}>{sub}</p>
        <p className={cn(T.big, "mt-14")}>{value}</p>
      </div>
    </Card>
  );
}
