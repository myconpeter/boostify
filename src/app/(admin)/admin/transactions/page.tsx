import Link from "next/link";

import { requireAdmin } from "@/lib/admin-auth";
import { LEDGER_KINDS, listLedger, PAGE_SIZE } from "@/lib/admin-data";
import { Badge, FilterBar, fmtDate, PageHead, Pager, Panel, Table, usd } from "@/components/admin/admin-ui";

export const metadata = { title: "Transactions" };

const LABEL: Record<string, string> = {
  all: "All",
  purchase: "Purchases",
  deposit: "Top-ups",
  withdrawal: "Deductions",
  referral_reward: "Referral",
  adjustment: "Adjustments",
  stake_lock: "Stake",
  stake_unlock: "Unstake",
  stake_reward: "Stake reward",
};

export default async function AdminTransactions({ searchParams }: PageProps<"/admin/transactions">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : undefined;
  const kind = typeof sp.kind === "string" && (LEDGER_KINDS as readonly string[]).includes(sp.kind) ? sp.kind : "all";
  const page = Math.max(1, Number(sp.page) || 1);
  const { rows, total } = await listLedger({ kind, page, q });

  return (
    <div>
      <PageHead title="Transactions" sub="Every balance change on the platform (the ledger). Entries are never edited or deleted." />
      <FilterBar
        base="/admin/transactions"
        q={q}
        active={kind}
        param="kind"
        placeholder="Email, username or description"
        tabs={(["all", "purchase", "deposit", "withdrawal", "referral_reward", "adjustment"] as const).map((k) => [k, LABEL[k]])}
      />
      <Panel>
        <Table head={["Date", "User", "Type", "Description", "Amount", "Tokens"]} empty={rows.length ? false : "No transactions match."}>
          {rows.map(({ e, email, handle, userId }) => (
            <tr key={e.id}>
              <td className="whitespace-nowrap text-[#7b7e85]">{fmtDate(e.createdAt)}</td>
              <td>
                <Link href={`/admin/users/${userId}`} className="text-[#252629] underline-offset-4 hover:underline">
                  {handle ?? email}
                </Link>
              </td>
              <td>
                <Badge tone={e.kind === "purchase" ? "green" : e.kind === "deposit" ? "yellow" : "grey"}>{LABEL[e.kind] ?? e.kind}</Badge>
              </td>
              <td className="text-[#252629]">
                {e.description}
                {typeof e.metadata?.reason === "string" && <span className="block text-[12px] text-[#9a9da4]">Reason: {e.metadata.reason}</span>}
              </td>
              <td className="tabular-nums">{e.amountUsd ? usd(Number(e.amountUsd)) : "—"}</td>
              <td className="tabular-nums">{e.tokenAmount ? Number(e.tokenAmount).toLocaleString("en-US", { maximumFractionDigits: 2 }) : "—"}</td>
            </tr>
          ))}
        </Table>
        <Pager page={page} total={total} pageSize={PAGE_SIZE} base="/admin/transactions" params={{ q, kind: kind === "all" ? undefined : kind }} />
      </Panel>
    </div>
  );
}
