"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { AnimatePresence, motion } from "motion/react";
import {
  BookText,
  Box,
  CalendarDays,
  Coins,
  Database,
  History,
  House,
  LockOpen,
  Menu,
  MessageSquareText,
  Puzzle,
  Settings,
  UserRound,
  Users,
  X,
} from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { openGuide } from "@/components/app/guide-modal";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

export const APP_NAV = [
  { href: "/dashboard", label: "Overview", icon: House },
  { href: "/dashboard/tokens", label: "Tokens", icon: Box },
  { href: "/dashboard/offers", label: "My offers", icon: Puzzle },
  { href: "/dashboard/collective", label: "Collective purchases", icon: Coins },
  { href: "/dashboard/referrals", label: "Referrals", icon: Users },
  { href: "/dashboard/staking", label: "Staking", icon: Database },
  { href: "/dashboard/vesting", label: "Vesting", icon: CalendarDays },
  { href: "/dashboard/claim", label: "Claim", icon: LockOpen },
  { href: "/dashboard/history", label: "History", icon: History },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
] as const;

function isActive(pathname: string, href: string) {
  return href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);
}

/* ------------------------------------------------------------------ */
/* Top bar                                                            */
/* ------------------------------------------------------------------ */

export function AppTopBar({ children, isAdmin }: { children?: React.ReactNode; isAdmin?: boolean }) {
  const [mobileNav, setMobileNav] = useState(false);
  const pathname = usePathname();
  useEffect(() => setMobileNav(false), [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-[#eceef1] bg-white">
      <div className="flex h-[80px] items-center gap-3 px-[clamp(16px,2.1vw,40px)]">
        <button type="button" onClick={() => setMobileNav(true)} aria-label="Open menu" className="flex size-10 items-center justify-center rounded-lg bg-[#f6f7f9] lg:hidden">
          <Menu className="size-5" />
        </button>
        <Logo href="/" />
        <div className="ml-auto flex items-center gap-2.5">
          {children}
          <AccountPill isAdmin={isAdmin} />
        </div>
      </div>
      <AnimatePresence>
        {mobileNav && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-black/30 lg:hidden" onClick={() => setMobileNav(false)}>
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.35, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-y-0 left-0 w-[300px] overflow-y-auto bg-white pt-4"
            >
              <button type="button" onClick={() => setMobileNav(false)} aria-label="Close menu" className="ml-4 flex size-10 items-center justify-center rounded-lg bg-[#f6f7f9]">
                <X className="size-5" />
              </button>
              <SidebarBody onAction={() => setMobileNav(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function AccountPill({ isAdmin }: { isAdmin?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-label="Account" aria-expanded={open} className="btn-ink flex h-12 w-[120px] items-center justify-center rounded-full">
        <span className="flex size-6 items-center justify-center rounded-full bg-white">
          <UserRound className="size-4 fill-[#252629] text-[#252629]" />
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="absolute top-[calc(100%+8px)] right-0 w-52 rounded-xl bg-white p-1 text-[15px] shadow-[0_20px_50px_-20px_rgb(0_0_0/.3)]"
          >
            {isAdmin && (
              <Link href="/admin" className="block rounded-lg px-3 py-2.5 font-medium hover:bg-[#f6f7f9]">
                Admin
              </Link>
            )}
            <Link href="/dashboard/settings" className="block rounded-lg px-3 py-2.5 hover:bg-[#f6f7f9]">
              Settings
            </Link>
            <Link href="/" className="block rounded-lg px-3 py-2.5 hover:bg-[#f6f7f9]">
              Back to site
            </Link>
            <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className="block w-full rounded-lg px-3 py-2.5 text-left hover:bg-[#f6f7f9]">
              Logout
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sidebar                                                            */
/* ------------------------------------------------------------------ */

export function AppSidebar() {
  return (
    <aside className="hidden w-[clamp(250px,18.2vw,350px)] shrink-0 border-r border-[#eceef1] bg-white lg:block">
      <div className="sticky top-[80px]">
        <SidebarBody />
      </div>
    </aside>
  );
}

function SidebarBody({ onAction }: { onAction?: () => void } = {}) {
  const pathname = usePathname();
  return (
    <div className="pt-10 pb-6">
      <nav className="space-y-4 px-10">
        {APP_NAV.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link key={href} href={href} className="group flex items-center gap-3 text-[clamp(17px,1.25vw,24px)] leading-[1.05]">
              <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors", active ? "bg-[#fffbe5]" : "bg-[#f4f5f7] group-hover:bg-[#eceef1]")}>
                <Icon className={cn("size-[18px]", active ? "fill-[#f4cf03] text-[#f4cf03]" : "fill-[#c4c6cb] text-[#c4c6cb]")} strokeWidth={1.6} />
              </span>
              <span className={cn("transition-colors", active ? "text-[#252629]" : "text-[#7b7e85] group-hover:text-[#252629]")}>{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-[clamp(40px,5vw,100px)] px-10">
        <button
          type="button"
          onClick={() => {
            onAction?.();
            openGuide();
          }}
          className="btn-brand inline-flex h-14 w-full max-w-[248px] items-center justify-center gap-3 rounded-lg text-[18px]">
          <BookText className="size-5 fill-[#252629] text-[#f4cf03]" />
          BoostyFi guide
        </button>
      </div>
      <button
        type="button"
        onClick={() => {
          onAction?.();
          window.dispatchEvent(new CustomEvent("open-contact"));
        }}
        className="mt-10 flex w-full items-center justify-between bg-[linear-gradient(90deg,#1f2023_0%,#252629_55%,#5b4a12_100%)] px-10 py-6 text-left"
      >
        <span>
          <span className="block text-[clamp(18px,1.25vw,24px)] text-white">Manager</span>
          <span className="block text-[clamp(14px,0.95vw,18px)] text-white/75">Personal manager</span>
        </span>
        <span className="flex size-12 items-center justify-center rounded-lg bg-[#f4cf03]">
          <MessageSquareText className="size-5 fill-[#252629] text-[#f4cf03]" />
        </span>
      </button>
    </div>
  );
}
