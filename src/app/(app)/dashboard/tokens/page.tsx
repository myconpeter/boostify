import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ShoppingBasket, Trophy } from "lucide-react";

import { requireUser } from "@/lib/session";
import { getTokenBalances } from "@/lib/app-data";
import { TokenIcon } from "@/components/token-icon";
import { Collapsible, Reveal } from "@/components/app/client-bits";
import { BuyButton } from "@/components/app/buy-button";
import { GiftButton } from "@/components/app/dialogs";
import { Card, PageTitle, T } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Tokens" };

type Tok = { symbol: string; slug: string; gradient: string; market: boolean; href: string; badge?: string };
const ATQM_G = "radial-gradient(circle at 40% 35%,#d9dade,#6d6f75 60%,#2a2b2f)";
const TOKENS: Tok[] = [
  { symbol: "ATLA", slug: "atleta", gradient: "linear-gradient(135deg,#5866ff,#2231d3)", market: true, href: "/tokens/atla" },
  { symbol: "JGGL", slug: "jggl", gradient: "linear-gradient(135deg,#ff8a1f,#ff3d17)", market: true, href: "/tokens/jggl" },
  { symbol: "TEKI", slug: "arteki", gradient: "linear-gradient(135deg,#6fd8ff,#36bdf0)", market: true, href: "/tokens/arteki" },
  { symbol: "IMBA", slug: "imba", gradient: "linear-gradient(135deg,#ff4f86,#d9174f)", market: true, href: "/tokens/imba" },
  { symbol: "ATQM Genesis", slug: "atqm", gradient: ATQM_G, market: false, href: "/tokens/atqm", badge: "Genesis" },
  { symbol: "ATQMag", slug: "atqm", gradient: ATQM_G, market: false, href: "/tokens/agtech" },
  { symbol: "ATQMmed", slug: "atqm", gradient: ATQM_G, market: false, href: "/tokens/med" },
  { symbol: "ATQMmob", slug: "atqm", gradient: ATQM_G, market: false, href: "/tokens/mobile" },
  { symbol: "ATQM", slug: "atqm", gradient: ATQM_G, market: false, href: "/tokens/atqm" },
];

export default async function TokensPage() {
  const user = await requireUser();
  const bal = await getTokenBalances(user.id);
  const held = TOKENS.filter((t) => (bal.get(t.symbol)?.balance ?? 0) > 0);
  const other = TOKENS.filter((t) => !held.includes(t));

  return (
    <div className="space-y-6">
      <PageTitle
        action={
          <GiftButton />
        }
      >
        Token balances
      </PageTitle>
      <Collapsible title="Your holdings" count={held.length}>
        <Grid tokens={held} bal={bal} />
      </Collapsible>
      <Collapsible title="Other products" count={other.length}>
        <Grid tokens={other} bal={bal} />
      </Collapsible>
    </div>
  );
}

function Grid({ tokens, bal }: { tokens: Tok[]; bal: Map<string, { balance: number; price: number }> }) {
  if (!tokens.length) return null;
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {tokens.map((t) => {
        const b = bal.get(t.symbol) ?? { balance: 0, price: 0 };
        const amount = b.balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        return (
          <Card key={t.symbol} className="flex min-h-[224px] flex-col p-6">
            <div className="flex items-center justify-between">
              <span className={cn(T.body, "flex items-center gap-2 text-[#252629]")}>
                <TokenIcon slug={t.slug} gradient={t.gradient} className="size-6" /> {t.symbol}
              </span>
              <span className="flex gap-2">
                <Link href={t.href} className={cn(T.body, "flex h-14 items-center gap-2 rounded-lg bg-[#f6f7f9] px-4 text-[#252629] hover:bg-[#eceef1]")}>
                  About token <ChevronRight className="size-4" />
                </Link>
                <BuyButton
                  label={`Buy ${t.symbol}`}
                  req={{ product: t.symbol === "ATQM Genesis" ? "ATQM Genesis" : t.symbol, pack: "The EXPO Pack", price: 0.15, minimum: 1000, roundSlug: "expo-pack" }}
                  className="flex size-14 items-center justify-center rounded-lg bg-[#f6f7f9] hover:bg-[#eceef1]"
                >
                  <ShoppingBasket className="size-5 fill-[#252629]" />
                </BuyButton>
              </span>
            </div>
            {t.market ? (
              <div className={cn(T.body, "mt-auto space-y-3 pt-8 text-[#252629]")}>
                <p className="flex items-center gap-3">
                  <Reveal>{`$${(b.balance * b.price).toLocaleString("en-US", { maximumFractionDigits: 2 })}`}</Reveal>
                  <span className="text-[#c4c6cb]">Market value</span>
                </p>
                <p className="flex items-center gap-3">
                  <Reveal>{amount}</Reveal>
                  <span className="text-[#c4c6cb]">in {t.symbol}</span>
                </p>
              </div>
            ) : (
              <div className="mt-auto flex items-end justify-between pt-8">
                <div>
                  <p className="text-[clamp(30px,2.1vw,40px)] text-[#252629] tabular-nums">
                    <Reveal size="size-5">{amount}</Reveal>
                  </p>
                  <p className={cn(T.body, "mt-2 text-[#c4c6cb]")}>in {t.symbol}</p>
                </div>
                {t.badge && (
                  <span className="btn-brand inline-flex h-10 items-center gap-3 rounded-md px-4 text-[clamp(15px,0.95vw,18px)]">
                    <Trophy className="size-4 fill-[#252629]" /> {t.badge}
                  </span>
                )}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
