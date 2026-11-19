import Link from "next/link";

import { requireAdmin } from "@/lib/session";
import { listUsers, PAGE_SIZE } from "@/lib/admin-data";
import { Badge, FilterBar, fmtDate, PageHead, Pager, Panel, Table, usd } from "@/components/admin/admin-ui";

export const metadata = { title: "Users" };

export default async function AdminUsers({ searchParams }: PageProps<"/admin/users">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : undefined;
  const filter = typeof sp.filter === "string" ? sp.filter : "all";
  const page = Math.max(1, Number(sp.page) || 1);
  const { rows, total } = await listUsers({ q, page, filter });

  return (
    <div>
      <PageHead title="Users" sub="Search by email, username, name or referral code. Open a user to top up their wallet." />
      <FilterBar base="/admin/users" q={q} active={filter} placeholder="Email, username, name or code" tabs={[["all", "All"], ["admins", "Admins"], ["disabled", "Disabled"]]} />
      <Panel>
        <Table head={["User", "Joined", "Total paid", "Wallet", "Referral bal.", "Status"]} empty={rows.length ? false : "No users match."}>
          {rows.map((u) => (
            <tr key={u.id} className="hover:bg-[#fafbfc]">
              <td>
                <Link href={`/admin/users/${u.id}`} className="block">
                  <span className="block text-[#252629] underline-offset-4 hover:underline">{u.handle ?? u.name ?? "—"}</span>
                  <span className="text-[12px] text-[#7b7e85]">{u.email}</span>
                </Link>
              </td>
              <td className="text-[#7b7e85]">{fmtDate(u.createdAt, false)}</td>
              <td className="tabular-nums">{usd(u.paid)}</td>
              <td className="tabular-nums">{usd(u.available)}</td>
              <td className="tabular-nums">{usd(u.rewards)}</td>
              <td className="space-x-1">
                {u.isAdmin && <Badge tone="dark">Admin</Badge>}
                {u.disabledAt ? <Badge tone="red">Disabled</Badge> : <Badge tone="green">Active</Badge>}
              </td>
            </tr>
          ))}
        </Table>
        <Pager page={page} total={total} pageSize={PAGE_SIZE} base="/admin/users" params={{ q, filter: filter === "all" ? undefined : filter }} />
      </Panel>
    </div>
  );
}
