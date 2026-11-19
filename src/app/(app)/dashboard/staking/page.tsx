import type { Metadata } from "next";
import { TokenIcon } from "@/components/token-icon";
import { Card, PageTitle, T } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Staking" };

const PLANS = [
  { sym: "L-ATLA", title: "$L-ATLA", sub: "Locked ATLA", slug: "atleta", g: "linear-gradient(135deg,#5866ff,#2231d3)", apy: 40, min: "10.0" },
  { sym: "L-IMBA", title: "$L-IMBA", sub: "Locked IMBA", slug: "imba", g: "linear-gradient(135deg,#ff4f86,#d9174f)", apy: 40, min: "50.0" },
  { sym: "TEKI", title: "$TEKI", sub: "TEKI", slug: "arteki", g: "linear-gradient(135deg,#6fd8ff,#36bdf0)", apy: 30, min: "1.0" },
  { sym: "L-TEKI", title: "$L-TEKI", sub: "Locked TEKI", slug: "arteki", g: "linear-gradient(135deg,#6fd8ff,#36bdf0)", apy: 40, min: "1.0" },
  { sym: "L-JGGL", title: "$L-JGGL", sub: "Locked JGGL", slug: "jggl", g: "linear-gradient(135deg,#ff8a1f,#ff3d17)", apy: 40, min: "50.0" },
];

export default function StakingPage() {
  return (
    <div>
      <PageTitle>Staking</PageTitle>
      <h2 className={cn(T.section, "mt-10")}>Available to stake</h2>
      <div className="mt-6 grid gap-2 xl:grid-cols-2">
        {PLANS.map((p) => (
          <Card key={p.sym} className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <TokenIcon slug={p.slug} gradient={p.g} className="size-14" />
                <div>
                  <p className={T.section}>{p.title}</p>
                  <p className={cn(T.body, "text-[#7b7e85]")}>{p.sub}</p>
                </div>
              </div>
              <span className={cn(T.body, "rounded-full bg-[#dff7e6] px-4 py-2 text-[#18c25a]")}>{p.apy}% APY</span>
            </div>
            <div className="mt-6 space-y-2">
              <Row label="Amount staked" value={<>0.0 {p.sym} <Usd /></>} />
              <Row label="Earned rewards" value={<><span className="text-[#18c25a]">0.00 {p.sym}</span> <Usd /></>} />
            </div>
            <div className="mt-6">
              <Row label="Available balance" value={<><span className="text-[#ff2a2a]">Insufficient token balance</span> 0.0 {p.sym} <Usd /></>} />
              <p className="mt-3 text-right text-[clamp(13px,0.85vw,16px)] text-[#c4c6cb]">Minimum stake: {p.min} {p.sym}</p>
            </div>
            <button type="button" disabled className={cn(T.body, "mt-6 h-14 w-full rounded-lg bg-[#f6f7f9] text-[#b5b8bd]")}>
              Stake
            </button>
          </Card>
        ))}
      </div>
    </div>
  );
}

function Usd() {
  return <span className="ml-1 text-[#9a9da4]">$0</span>;
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className={cn(T.body, "flex items-center justify-between gap-4 rounded-lg bg-[#f6f7f9] px-4 py-4")}>
      <span className="text-[#7b7e85]">{label}</span>
      <span className="flex flex-wrap items-center justify-end gap-x-2 text-right text-[#252629]">{value}</span>
    </div>
  );
}
