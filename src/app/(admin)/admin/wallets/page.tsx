import { eq } from "drizzle-orm";

import { db } from "@/db";
import { payAddresses, users } from "@/db/schema";
import { requireAdmin } from "@/lib/session";
import { addressEnvKey, CURRENCIES } from "@/lib/payments";
import { isDemoPayments } from "@/lib/orders";
import { fmtDate, PageHead, Panel } from "@/components/admin/admin-ui";
import { WalletAddressForm } from "@/components/admin/admin-forms";

export const metadata = { title: "Wallets" };

export default async function AdminWallets() {
  await requireAdmin();
  const rows = await db
    .select({ a: payAddresses, by: users.handle, byEmail: users.email })
    .from(payAddresses)
    .leftJoin(users, eq(users.id, payAddresses.updatedBy));
  const saved = new Map(rows.map((r) => [`${r.a.currency}|${r.a.network}`, r]));
  const demo = isDemoPayments();

  return (
    <div className="space-y-6">
      <PageHead
        title="Wallets"
        sub="The addresses buyers send crypto to. Changes apply to new orders straight away; orders already created keep the address they were shown."
      />
      <p className="rounded-lg bg-[#fffbe5] px-4 py-3 text-[14px] text-[#252629]">
        {demo
          ? "Demo mode: options without a saved address show a fake “do-not-send” address. Save real addresses below before going live."
          : "Live mode: options without a saved address are hidden from buyers."}{" "}
        Double-check every address: crypto sent to a wrong address can't be recovered.
      </p>

      {CURRENCIES.map((c) => (
        <Panel key={c.code} title={`${c.code} · ${c.name}`}>
          <ul className="divide-y divide-[#eceef1]">
            {c.networks.map((n) => {
              const r = saved.get(`${c.code}|${n}`);
              const env = process.env[addressEnvKey(c.code, n)];
              return (
                <li key={n} className="px-5 py-4">
                  <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px]">
                    <span className="font-medium text-[#252629]">{n}</span>
                    {r ? (
                      r.a.enabled ? (
                        <span className="rounded-full bg-[#e7f8ee] px-2 py-0.5 text-[12px] text-[#18a050]">On</span>
                      ) : (
                        <span className="rounded-full bg-[#eceef1] px-2 py-0.5 text-[12px] text-[#7b7e85]">Off</span>
                      )
                    ) : (
                      <span className="rounded-full bg-[#fff3cd] px-2 py-0.5 text-[12px] text-[#8a6d00]">{env ? "From server settings" : demo ? "Not set (demo address)" : "Not set (hidden)"}</span>
                    )}
                    {r && (
                      <span className="text-[12px] text-[#9a9da4]">
                        Updated {fmtDate(r.a.updatedAt)}
                        {(r.by || r.byEmail) && ` by ${r.by ?? r.byEmail}`}
                      </span>
                    )}
                  </div>
                  <WalletAddressForm currency={c.code} network={n} address={r?.a.address ?? env ?? ""} saved={Boolean(r)} enabled={r?.a.enabled ?? true} />
                </li>
              );
            })}
          </ul>
        </Panel>
      ))}
    </div>
  );
}
