"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, CreditCard, History, Wallet, LayoutGrid, ScrollText, Users } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";
import { adminLogoutAction } from "@/lib/actions/admin-auth-actions";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutGrid },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/wallets", label: "Wallets", icon: Wallet },
  { href: "/admin/transactions", label: "Transactions", icon: History },
  { href: "/admin/audit", label: "Audit log", icon: ScrollText },
];

export function AdminShell({ children, pending, adminLabel }: { children: React.ReactNode; pending: number; adminLabel: string }) {
  const pathname = usePathname();
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  return (
    <div className="flex min-h-full flex-col bg-[#f6f7f9]">
      <header className="sticky top-0 z-40 border-b border-[#eceef1] bg-white">
        <div className="flex h-16 items-center gap-3 px-4 sm:px-8">
          <Logo href="/admin" />
          <span className="rounded-md bg-[#252629] px-2 py-1 text-[12px] font-semibold tracking-wide text-[#f4cf03] uppercase">Admin</span>
          <span className="ml-auto hidden truncate text-[14px] text-[#7b7e85] sm:block">{adminLabel}</span>
          <form action={adminLogoutAction} className="ml-auto sm:ml-0">
            <button type="submit" className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#f6f7f9] px-3 text-[14px] text-[#252629] hover:bg-[#eceef1]">
              <LogOut className="size-4" /> <span className="hidden sm:inline">Log out</span>
            </button>
          </form>
        </div>
        <nav className="flex gap-1 overflow-x-auto border-t border-[#eceef1] px-3 py-2 [scrollbar-width:none] lg:hidden">
          {NAV.map(({ href, label }) => (
            <Link key={href} href={href} className={cn("shrink-0 rounded-md px-3 py-2 text-[14px]", active(href) ? "bg-[#fffbe5] text-[#252629]" : "text-[#7b7e85]")}>
              {label}
              {href === "/admin/payments" && pending > 0 && <span className="ml-1.5 rounded-full bg-[#f4cf03] px-1.5 text-[12px] text-[#252629]">{pending}</span>}
            </Link>
          ))}
        </nav>
      </header>
      <div className="flex flex-1">
        <aside className="hidden w-[240px] shrink-0 border-r border-[#eceef1] bg-white lg:block">
          <nav className="sticky top-16 space-y-1 p-4">
            {NAV.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-[15px] transition-colors", active(href) ? "bg-[#fffbe5] text-[#252629]" : "text-[#7b7e85] hover:bg-[#f6f7f9] hover:text-[#252629]")}
              >
                <Icon className={cn("size-[18px]", active(href) ? "text-[#c9a400]" : "")} />
                {label}
                {href === "/admin/payments" && pending > 0 && <span className="ml-auto rounded-full bg-[#f4cf03] px-2 text-[12px] text-[#252629]">{pending}</span>}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
