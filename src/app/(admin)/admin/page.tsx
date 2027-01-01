import Link from "next/link";

import { requireAdmin } from "@/lib/admin-auth";
import { getAdminStats, listAdminActions, listOrders } from "@/lib/admin-data";
import { Badge, fmtDate, PageHead, Panel, Stat, Table, usd } from "@/components/admin/admin-ui";
import { EndDateForm, PaymentControls } from "@/components/admin/admin-forms";

export const metadata = { title: "Overview" };

export default async function AdminOverview() {
  await requireAdmin();
  const [s, pending, actions] = await Promise.all([getAdminStats(), listOrders({ status: "pending", page: 1 }), listAdminActions({ limit: 8 })]);

  return (
    <div className="space-y-6">
      <PageHead title="Overview" sub="Platform totals, payments waiting for you, and recent admin activity." />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat label="Users" value={s.users.toLocaleString("en-US")} sub={`+${s.newUsers7d} in the last 7 days · ${s.disabled} disabled`} href="/admin/users" />
        <Stat label="Confirmed purchases" value={usd(s.purchasedUsd, false)} sub={`${s.purchases.toLocaleString("en-US")} purchases`} href="/admin/transactions?kind=purchase" />
        <Stat label="Payments waiting" value={String(s.pendingOrders)} sub={`${usd(s.pendingUsd, false)} to confirm`} href="/admin/payments" tone={s.pendingOrders ? "warn" : undefined} />
        <Stat label="User balances" value={usd(s.walletUsd, false)} sub={`+ ${usd(s.rewardsUsd, false)} referral balance`} />
      </div>

      <Panel title="Rounds">
        <Table head={["Round", "Status", "Raised", "Progress", "Holders", "Closes"]}>
          {s.rounds.map((r) => {
            const pct = r.target > 0 ? Math.min(100, (r.raised / r.target) * 100) : 0;
            return (
              <tr key={r.slug}>
                <td className="text-[#252629]">{r.name}</td>
                <td>
                  <Badge tone={r.status === "completed" || r.status === "cancelled" ? "grey" : "green"}>{r.status}</Badge>
                </td>
                <td className="tabular-nums">
                  {usd(r.raised, false)} / {usd(r.target, false)}
                </td>
                <td className="min-w-[160px]">
                  <div className="h-1.5 rounded-full bg-[#eceef1]">
                    <div className="h-full rounded-full bg-[#f4cf03]" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-[12px] text-[#7b7e85]">{pct.toFixed(2)}%</span>
                </td>
                <td className="tabular-nums">{r.holders.toLocaleString("en-US")}</td>
                <td>
                  <EndDateForm kind="round" slug={r.slug} current={r.closesAt.toISOString()} closed={r.closed} />
                </td>
              </tr>
            );
          })}
        </Table>
      </Panel>

      {s.events.length > 0 && (
        <Panel title="Legion Race">
          <Table head={["Event", "Status", "Deadline"]}>
            {s.events.map((e) => (
              <tr key={e.slug}>
                <td className="text-[#252629]">{e.name}</td>
                <td>
                  <Badge tone={e.isActive && !e.ended ? "green" : "grey"}>{e.isActive ? (e.ended ? "ended" : "running") : "off"}</Badge>
                </td>
                <td>
                  <EndDateForm kind="event" slug={e.slug} current={e.hardDeadline.toISOString()} closed={e.ended} />
                </td>
              </tr>
            ))}
          </Table>
        </Panel>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel
          title="Payments waiting for confirmation"
          action={
            <Link href="/admin/payments" className="text-[14px] text-[#7b7e85] hover:text-[#252629]">
              View all
            </Link>
          }
        >
          <Table head={["User", "Amount", "Paying with", "Created", ""]} empty={pending.rows.length ? false : "Nothing waiting. New crypto payments appear here."}>
            {pending.rows.slice(0, 6).map(({ o, email, handle }) => (
              <tr key={o.id}>
                <td>
                  <span className="block text-[#252629]">{handle ?? email}</span>
                  <span className="font-mono text-[12px] text-[#9a9da4]">{o.reference}</span>
                </td>
                <td className="tabular-nums">{usd(Number(o.amountUsd))}</td>
                <td className="text-[#7b7e85]">
                  {o.payAmount} {o.currency}
                </td>
                <td className="text-[#7b7e85]">{fmtDate(o.createdAt)}</td>
                <td>
                  <PaymentControls orderId={o.id} />
                </td>
              </tr>
            ))}
          </Table>
        </Panel>

        <Panel
          title="Recent admin activity"
          action={
            <Link href="/admin/audit" className="text-[14px] text-[#7b7e85] hover:text-[#252629]">
              Audit log
            </Link>
          }
        >
          {actions.length === 0 ? (
            <p className="py-10 text-center text-[14px] text-[#b5b8bd]">No admin actions yet.</p>
          ) : (
            <ul className="divide-y divide-[#eceef1]">
              {actions.map(({ a, targetHandle, target }) => (
                <li key={a.id} className="px-5 py-3 text-[14px]">
                  <p className="text-[#252629]">
                    <span className="font-medium capitalize">{a.actor}</span> · {a.action.replace(".", " ")}
                    {a.amountUsd && <span className="tabular-nums"> · {usd(Number(a.amountUsd))}</span>}
                    {(targetHandle || target) && <span className="text-[#7b7e85]"> → {targetHandle ?? target}</span>}
                  </p>
                  <p className="text-[12px] text-[#9a9da4]">
                    {fmtDate(a.createdAt)}
                    {a.reason && ` · ${a.reason}`}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
