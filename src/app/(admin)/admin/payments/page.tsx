import Link from "next/link";

import { requireAdmin } from "@/lib/admin-auth";
import { listOrders, PAGE_SIZE } from "@/lib/admin-data";
import { Badge, FilterBar, fmtDate, PageHead, Pager, Panel, Table, usd } from "@/components/admin/admin-ui";
import { PaymentControls } from "@/components/admin/admin-forms";

export const metadata = { title: "Payments" };

const STATUSES: Array<[string, string]> = [
  ["pending", "Waiting"],
  ["paid", "Confirmed"],
  ["cancelled", "Cancelled"],
  ["all", "All"],
];

export default async function AdminPayments({ searchParams }: PageProps<"/admin/payments">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : undefined;
  const status = typeof sp.status === "string" && STATUSES.some(([s]) => s === sp.status) ? sp.status : "pending";
  const page = Math.max(1, Number(sp.page) || 1);
  const { rows, total } = await listOrders({ status, page, q });

  return (
    <div>
      <PageHead
        title="Payments"
        sub="Crypto payment orders from the buy flow. Check the payment arrived in the wallet, then confirm it to credit the buyer's tokens. Confirming twice is impossible."
      />
      <FilterBar base="/admin/payments" q={q} active={status} param="status" placeholder="Reference, email or username" tabs={STATUSES} />
      <Panel>
        <Table head={["Order", "User", "Round", "Amount", "Paying with", "Status", "Created", ""]} empty={rows.length ? false : "No payment orders here."}>
          {rows.map(({ o, email, handle, round }) => (
            <tr key={o.id} className="align-top">
              <td className="font-mono text-[13px] whitespace-nowrap">{o.reference}</td>
              <td>
                <Link href={`/admin/users/${o.userId}`} className="text-[#252629] underline-offset-4 hover:underline">
                  {handle ?? email}
                </Link>
                <span className="block text-[12px] text-[#7b7e85]">{email}</span>
              </td>
              <td className="text-[#7b7e85]">{round}</td>
              <td className="tabular-nums">{usd(Number(o.amountUsd))}</td>
              <td className="text-[#7b7e85]">
                <span className="block text-[#252629] tabular-nums">
                  {o.payAmount} {o.currency}
                </span>
                {o.network}
                <span className="block max-w-[200px] truncate font-mono text-[11px]" title={o.depositAddress}>
                  {o.depositAddress}
                </span>
              </td>
              <td>
                <Badge tone={o.status === "paid" ? "green" : o.status === "pending" ? "yellow" : "grey"}>{o.status}</Badge>
                {o.txHash && <span className="mt-1 block max-w-[160px] truncate font-mono text-[11px] text-[#7b7e85]">{o.txHash}</span>}
                {o.note && <span className="mt-1 block max-w-[180px] text-[12px] text-[#9a9da4]">{o.note}</span>}
              </td>
              <td className="whitespace-nowrap text-[#7b7e85]">
                {fmtDate(o.createdAt)}
                {o.resolvedAt && <span className="block text-[12px]">→ {fmtDate(o.resolvedAt)}</span>}
              </td>
              <td>{o.status === "pending" && <PaymentControls orderId={o.id} />}</td>
            </tr>
          ))}
        </Table>
        <Pager page={page} total={total} pageSize={PAGE_SIZE} base="/admin/payments" params={{ q, status: status === "pending" ? undefined : status }} />
      </Panel>
    </div>
  );
}
