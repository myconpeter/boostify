import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { requireAdmin } from "@/lib/session";
import { getUserDetail } from "@/lib/admin-data";
import { Badge, fmtDate, Panel, Stat, Table, usd } from "@/components/admin/admin-ui";
import { AdjustWalletForm, AdminRoleForm, DisableUserForm, PaymentControls } from "@/components/admin/admin-forms";

export const metadata = { title: "User" };

export default async function AdminUserDetail({ params }: PageProps<"/admin/users/[id]">) {
  const me = await requireAdmin();
  const { id } = await params;
  const u = await getUserDetail(id);
  if (!u) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/users" className="inline-flex items-center gap-1 text-[14px] text-[#7b7e85] hover:text-[#252629]">
          <ChevronLeft className="size-4" /> Users
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-[28px] text-[#252629] sm:text-[32px]">{u.handle ?? u.name ?? u.email}</h1>
          {u.isAdmin && <Badge tone="dark">Admin</Badge>}
          {u.disabledAt ? <Badge tone="red">Disabled {fmtDate(u.disabledAt, false)}</Badge> : <Badge tone="green">Active</Badge>}
        </div>
        <p className="mt-1 text-[14px] text-[#7b7e85]">
          {u.email} · joined {fmtDate(u.createdAt, false)} · code <span className="font-mono">{u.referralCode ?? "—"}</span>
          {u.referrerHandle && (
            <>
              {" "}· invited by{" "}
              <Link href={`/admin/users/${u.referrerId}`} className="underline underline-offset-4">
                {u.referrerHandle}
              </Link>
            </>
          )}
          {" "}· {u.hasPassword ? "email + password" : "Google sign-in only"}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Wallet (available)" value={usd(u.available)} />
        <Stat label="Referral balance" value={usd(u.rewards)} sub={`${usd(u.unclaimed)} unclaimed`} />
        <Stat label="Total paid" value={usd(u.paid)} sub={`${u.purchases} purchase${u.purchases === 1 ? "" : "s"}`} />
        <Stat label="Invited users" value={String(u.invited)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Panel title="Holdings">
            <Table head={["Token", "Balance", "Average cost"]} empty={u.holdings.length ? false : "No holdings yet."}>
              {u.holdings.map((h) => (
                <tr key={h.symbol}>
                  <td className="text-[#252629]">{h.symbol}</td>
                  <td className="tabular-nums">{h.balance.toLocaleString("en-US", { maximumFractionDigits: 2 })}</td>
                  <td className="tabular-nums">${h.avg.toFixed(4)}</td>
                </tr>
              ))}
            </Table>
          </Panel>

          <Panel title="Payment orders">
            <Table head={["Reference", "Amount", "Paying with", "Status", "Created", ""]} empty={u.orders.length ? false : "No payment orders."}>
              {u.orders.map((o) => (
                <tr key={o.id}>
                  <td className="font-mono text-[13px]">{o.reference}</td>
                  <td className="tabular-nums">{usd(Number(o.amountUsd))}</td>
                  <td className="text-[#7b7e85]">
                    {o.payAmount} {o.currency} · {o.network}
                  </td>
                  <td>
                    <Badge tone={o.status === "paid" ? "green" : o.status === "pending" ? "yellow" : "grey"}>{o.status}</Badge>
                  </td>
                  <td className="text-[#7b7e85]">{fmtDate(o.createdAt)}</td>
                  <td>{o.status === "pending" && <PaymentControls orderId={o.id} />}</td>
                </tr>
              ))}
            </Table>
          </Panel>

          <Panel title="Transactions (latest 50)">
            <Table head={["Date", "Type", "Description", "Amount", "Tokens"]} empty={u.ledger.length ? false : "No transactions."}>
              {u.ledger.map((e) => (
                <tr key={e.id}>
                  <td className="whitespace-nowrap text-[#7b7e85]">{fmtDate(e.createdAt)}</td>
                  <td>
                    <Badge>{e.kind.replace("_", " ")}</Badge>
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
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Top up or deduct">
            <AdjustWalletForm userId={u.id} />
          </Panel>
          <Panel title="Account">
            <div className="space-y-4 p-5">
              {u.id === me.id ? (
                <p className="text-[14px] text-[#7b7e85]">This is your own account. Another admin must change its status or role.</p>
              ) : (
                <>
                  <DisableUserForm userId={u.id} disabled={Boolean(u.disabledAt)} />
                  <AdminRoleForm userId={u.id} isAdmin={u.isAdmin} />
                </>
              )}
            </div>
          </Panel>
          <Panel title="Admin history for this user">
            {u.audit.length === 0 ? (
              <p className="py-8 text-center text-[14px] text-[#b5b8bd]">No admin actions yet.</p>
            ) : (
              <ul className="divide-y divide-[#eceef1]">
                {u.audit.map(({ a, actorHandle, actor }) => (
                  <li key={a.id} className="px-5 py-3 text-[13px]">
                    <p className="text-[#252629]">
                      {a.action.replace(".", " ")}
                      {a.amountUsd && <span className="tabular-nums"> · {usd(Number(a.amountUsd))}</span>}
                    </p>
                    <p className="text-[#9a9da4]">
                      {actorHandle ?? actor} · {fmtDate(a.createdAt)}
                      {a.reason && ` · ${a.reason}`}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
