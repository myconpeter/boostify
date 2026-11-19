import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { paymentOrders } from "@/db/schema";
import { requireAdmin } from "@/lib/session";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata = { title: { default: "Admin", template: "%s | Admin | BoostyFi" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [{ n }] = await db.select({ n: count() }).from(paymentOrders).where(eq(paymentOrders.status, "pending"));
  return (
    <AdminShell pending={n} adminLabel={admin.email ?? admin.name ?? "Admin"}>
      {children}
    </AdminShell>
  );
}
