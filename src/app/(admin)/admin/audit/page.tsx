import Link from "next/link";

import { requireAdmin } from "@/lib/admin-auth";
import { listAdminActions } from "@/lib/admin-data";
import { fmtDate, PageHead, Pager, Panel, Table, usd } from "@/components/admin/admin-ui";

export const metadata = { title: "Audit log" };
const SIZE = 50;

export default async function AdminAudit({ searchParams }: PageProps<"/admin/audit">) {
  await requireAdmin();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const rows = await listAdminActions({ limit: SIZE + 1, page });
  const hasMore = rows.length > SIZE;

  return (
    <div>
      <PageHead title="Audit log" sub="Every action taken by an admin, who took it and why." />
      <Panel>
        <Table head={["When", "By", "Action", "User", "Amount", "Reason / details"]} empty={rows.length ? false : "No admin actions yet."}>
          {rows.slice(0, SIZE).map(({ a, target, targetHandle }) => (
            <tr key={a.id}>
              <td className="whitespace-nowrap text-[#7b7e85]">{fmtDate(a.createdAt)}</td>
              <td className="text-[#252629] capitalize">{a.actor}</td>
              <td className="font-mono text-[13px]">{a.action}</td>
              <td>
                {a.targetUserId ? (
                  <Link href={`/admin/users/${a.targetUserId}`} className="underline-offset-4 hover:underline">
                    {targetHandle ?? target}
                  </Link>
                ) : (
                  "—"
                )}
              </td>
              <td className="tabular-nums">{a.amountUsd ? usd(Number(a.amountUsd)) : "—"}</td>
              <td className="max-w-[320px] text-[#7b7e85]">
                {a.reason ?? ""}
                {a.details && typeof a.details.reference === "string" && <span className="block font-mono text-[12px]">{a.details.reference}</span>}
                {a.details && typeof a.details.address === "string" && (
                  <span className="block break-all font-mono text-[12px]">
                    {String(a.details.currency)} {String(a.details.network)}: {a.details.address}
                    {typeof a.details.previous === "string" && ` (was ${a.details.previous})`}
                  </span>
                )}
                {a.details && typeof a.details.ip === "string" && <span className="block font-mono text-[12px]">IP {a.details.ip}</span>}
                {a.action === "user.delete" && a.details && <span className="block text-[12px]">Deleted {String(a.details.email ?? a.details.handle)}</span>}
                {a.action === "user.edit" && a.details?.changed ? <span className="block text-[12px]">Changed {Object.keys(a.details.changed as object).join(", ")}</span> : null}
              </td>
            </tr>
          ))}
        </Table>
        <Pager page={page} total={(page - 1) * SIZE + rows.length} pageSize={SIZE} base="/admin/audit" params={{}} />
      </Panel>
    </div>
  );
}
