import { redirect } from "next/navigation";

import { isAdmin } from "@/lib/admin-auth";
import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const metadata = { title: "Admin sign in | Atom Quantum Vault", robots: { index: false, follow: false } };

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#f6f7f9] px-4">
      <AdminLoginForm />
    </main>
  );
}
