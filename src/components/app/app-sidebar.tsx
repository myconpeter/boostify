"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Coins,
  LayoutDashboard,
  type LucideIcon,
  MessagesSquare,
  PieChart,
  Settings,
  Swords,
  Users,
} from "lucide-react";

import { cn } from "@/lib/utils";

type Item = { href: string; label: string; icon: LucideIcon };

const MAIN: Item[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/portfolio", label: "Portfolio", icon: PieChart },
  { href: "/tokens", label: "Projects", icon: Coins },
  { href: "/staking", label: "Staking", icon: Activity },
  { href: "/referrals", label: "Referrals", icon: Users },
];

const SECONDARY: Item[] = [
  { href: "/legion-race", label: "Legion Race", icon: Swords },
  { href: "/assistant", label: "BoostyFi AI", icon: MessagesSquare },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-[232px] shrink-0 border-r border-hairline bg-surface-raised lg:block">
      <nav className="flex h-full flex-col gap-1 overflow-y-auto p-3">
        {MAIN.map((item) => (
          <NavItem key={item.href} item={item} pathname={pathname} />
        ))}

        <div className="my-2 h-px bg-hairline" />

        {SECONDARY.map((item) => (
          <NavItem key={item.href} item={item} pathname={pathname} />
        ))}
      </nav>
    </aside>
  );
}

function NavItem({ item, pathname }: { item: Item; pathname: string | null }) {
  const Icon = item.icon;
  const active =
    item.href === "/dashboard"
      ? pathname === "/dashboard"
      : pathname?.startsWith(item.href);

  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-ink text-ink-foreground"
          : "text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
    >
      <Icon className="size-4 shrink-0" />
      {item.label}
    </Link>
  );
}

/** Horizontal version for narrow screens. */
export function AppTabBar() {
  const pathname = usePathname();
  const items = [...MAIN, ...SECONDARY];

  return (
    <div className="sticky top-16 z-30 border-b border-hairline bg-surface-raised lg:hidden">
      <nav className="flex gap-1 overflow-x-auto px-4 py-2">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors",
                active
                  ? "bg-ink text-ink-foreground"
                  : "text-muted-foreground hover:bg-accent",
              )}
            >
              <Icon className="size-3.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
