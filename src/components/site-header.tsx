"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Bell, Check, ChevronDown, Globe, Menu, Swords } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export type HeaderProject = {
  slug: string;
  symbol: string;
  themeKey: string;
};

const LANGUAGES = [
  { code: "en", label: "English", short: "EN" },
  { code: "ja", label: "Japanese", short: "JA" },
];

export function SiteHeader({
  projects = [],
  mediaCount = 0,
}: {
  projects?: HeaderProject[];
  mediaCount?: number;
}) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const isAuthed = status === "authenticated";

  const activeProject = projects.find((p) =>
    pathname?.startsWith(`/tokens/${p.slug}`),
  );
  const onMain = pathname === "/";

  return (
    <header className="sticky top-0 z-50 border-b border-hairline bg-surface-raised/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-4 sm:px-6">
        <Logo />

        {/* Legion Race pill */}
        <Link
          href="/legion-race"
          className={cn(
            "hidden items-center gap-1.5 rounded-full border border-brand px-3 py-1.5",
            "text-[13px] font-medium whitespace-nowrap transition-colors",
            "hover:bg-brand-muted lg:inline-flex",
            pathname === "/legion-race" && "bg-brand text-brand-foreground",
          )}
        >
          <Swords className="size-3.5" />
          Join the Legion Race
        </Link>

        {/* Primary nav */}
        <nav className="ml-1 hidden items-center gap-1 md:flex">
          <NavPill href="/" active={onMain}>
            Main
          </NavPill>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[13px]",
                  "font-medium transition-colors hover:bg-accent",
                  activeProject && "bg-ink text-ink-foreground",
                )}
              >
                {activeProject ? activeProject.symbol : "Products"}
                <ChevronDown className="size-3.5 opacity-70" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuLabel>Ecosystem tokens</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {projects.map((p) => (
                <DropdownMenuItem key={p.slug} asChild>
                  <Link href={`/tokens/${p.slug}`} className="justify-between">
                    <span className="font-medium">{p.symbol}</span>
                    {activeProject?.slug === p.slug && (
                      <Check className="size-3.5" />
                    )}
                  </Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/tokens">Browse all projects</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <NavPill href="/media" active={pathname?.startsWith("/media")}>
            Media
            {mediaCount > 0 && (
              <Badge className="ml-1.5 size-4 justify-center rounded-full bg-brand p-0 text-[10px] text-brand-foreground tabular-nums">
                {mediaCount}
              </Badge>
            )}
          </NavPill>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <LanguagePicker />

          {isAuthed && (
            <Button
              variant="ghost"
              size="icon"
              className="relative size-9 rounded-full"
              aria-label="Notifications"
              asChild
            >
              <Link href="/activity">
                <Bell className="size-4" />
                <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-brand text-[10px] font-semibold text-brand-foreground">
                  1
                </span>
              </Link>
            </Button>
          )}

          {isAuthed ? (
            <UserMenu
              name={session?.user?.name}
              email={session?.user?.email}
              image={session?.user?.image}
            />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button
                asChild
                className="h-9 rounded-full bg-ink px-5 text-ink-foreground hover:bg-ink/90"
              >
                <Link href="/login">Login</Link>
              </Button>
              <Button
                asChild
                className="h-9 rounded-full bg-brand px-5 font-semibold text-brand-foreground hover:bg-brand/90"
              >
                <Link href="/register">Sign up</Link>
              </Button>
            </div>
          )}

          <MobileNav projects={projects} isAuthed={isAuthed} />
        </div>
      </div>
    </header>
  );
}

function NavPill({
  href,
  active,
  children,
}: {
  href: string;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors",
        active ? "bg-ink text-ink-foreground" : "hover:bg-accent",
      )}
    >
      {children}
    </Link>
  );
}

function LanguagePicker() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="hidden items-center gap-1 rounded-full border border-hairline px-2.5 py-1.5 text-[12px] font-medium transition-colors hover:bg-accent sm:inline-flex">
          <Globe className="size-3.5 opacity-70" />
          EN
          <ChevronDown className="size-3 opacity-60" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {LANGUAGES.map((l) => (
          <DropdownMenuItem key={l.code}>{l.label}</DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function UserMenu({
  name,
  email,
  image,
}: {
  name?: string | null;
  email?: string | null;
  image?: string | null;
}) {
  const initials = (name ?? email ?? "U").slice(0, 1).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="rounded-full outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-brand">
          <Avatar className="size-9">
            {image && <AvatarImage src={image} alt="" />}
            <AvatarFallback className="bg-ink text-xs font-semibold text-ink-foreground">
              {initials}
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="truncate text-sm font-medium">{name ?? "Account"}</div>
          <div className="truncate text-xs text-muted-foreground">{email}</div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/dashboard">Dashboard</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/portfolio">Portfolio</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/staking">Staking</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/referrals">Referrals</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/settings">Settings</Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => signOut({ callbackUrl: "/" })}>
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MobileNav({
  projects,
  isAuthed,
}: {
  projects: HeaderProject[];
  isAuthed: boolean;
}) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-9 md:hidden"
          aria-label="Open menu"
        >
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[300px] p-0">
        <SheetTitle className="sr-only">Navigation</SheetTitle>
        <div className="flex flex-col gap-1 p-5">
          <Logo className="mb-4" />

          <Link
            href="/legion-race"
            className="mb-2 inline-flex items-center gap-2 rounded-full border border-brand px-3 py-2 text-sm font-medium"
          >
            <Swords className="size-4" />
            Join the Legion Race
          </Link>

          <MobileLink href="/">Main</MobileLink>
          <MobileLink href="/tokens">All projects</MobileLink>
          {projects.map((p) => (
            <MobileLink key={p.slug} href={`/tokens/${p.slug}`} indent>
              {p.symbol}
            </MobileLink>
          ))}
          <MobileLink href="/media">Media</MobileLink>

          <div className="my-3 h-px bg-hairline" />

          {isAuthed ? (
            <>
              <MobileLink href="/dashboard">Dashboard</MobileLink>
              <MobileLink href="/portfolio">Portfolio</MobileLink>
              <MobileLink href="/staking">Staking</MobileLink>
              <MobileLink href="/referrals">Referrals</MobileLink>
              <MobileLink href="/assistant">AI assistant</MobileLink>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-1">
              <Button
                asChild
                className="rounded-full bg-ink text-ink-foreground hover:bg-ink/90"
              >
                <Link href="/login">Login</Link>
              </Button>
              <Button
                asChild
                className="rounded-full bg-brand font-semibold text-brand-foreground hover:bg-brand/90"
              >
                <Link href="/register">Sign up</Link>
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function MobileLink({
  href,
  children,
  indent,
}: {
  href: string;
  children: React.ReactNode;
  indent?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent",
        indent && "pl-7 text-muted-foreground",
      )}
    >
      {children}
    </Link>
  );
}
