import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { paymentOrders } from "@/db/schema";
import { requireAdmin } from "@/lib/admin-auth";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata = { title: { default: "Admin", template: "%s | Admin | Atom Quantum Vault" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [{ n }] = await db.select({ n: count() }).from(paymentOrders).where(eq(paymentOrders.status, "pending"));
  return (
    <AdminShell pending={n} adminLabel={process.env.ADMIN_EMAIL ?? "Admin"}>
      {children}
    </AdminShell>
  );
}
