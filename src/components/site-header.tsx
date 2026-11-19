"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { AnimatePresence, motion } from "motion/react";
import { Bell, ChevronDown, Menu, Maximize2, X } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { RefImage } from "@/components/ref-image";
import { TokenIcon } from "@/components/token-icon";
import { PRODUCTS, productForPath, type Product } from "@/content/products";
import { cn } from "@/lib/utils";
import { useLang, useT } from "@/lib/i18n";

export type HeaderProject = { slug: string; symbol: string; themeKey: string };

const EASE = [0.22, 1, 0.36, 1] as const;

export function SiteHeader({
  mediaCount = 0,
}: {
  projects?: HeaderProject[];
  mediaCount?: number;
}) {
  const pathname = usePathname();
  const t = useT();
  const { data: session, status } = useSession();
  const isAuthed = status === "authenticated";
  const active = productForPath(pathname);
  const accent = active?.accent ?? "#f4cf03";
  const accentFg = active?.accentForeground ?? "#252629";
  const onMain = pathname === "/";
  const onMedia = pathname?.startsWith("/media");
  // Product pages open on a full-bleed hero, so the header floats over it.
  const overlay = Boolean(active) && pathname === active?.href && active?.row !== "partner";

  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    setMenuOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  const openMenu = () => {
    clearTimeout(closeTimer.current);
    setMenuOpen(true);
  };
  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setMenuOpen(false), 160);
  };

  return (
    <header
      className={cn("z-50", overlay ? "absolute inset-x-0 top-0" : "relative")}
      style={{ ["--hdr-accent" as string]: accent, ["--hdr-accent-fg" as string]: accentFg }}
    >
      <div className="flex h-[92px] items-center gap-4 px-[clamp(16px,2.7vw,52px)]">
        <Logo className={cn("shrink-0", overlay && active?.heroDark && "text-white [&_img]:invert")} />

        <Link
          href="/legion-race"
          className={cn(
            "pill-legion ml-[clamp(0px,7vw,168px)] hidden h-[46px] items-center gap-3 rounded-full pr-6 pl-2 text-[17px] text-[#55400d] lg:inline-flex",
            "transition-[filter] hover:brightness-[1.03]",
          )}
        >
          <span className="flex size-[34px] items-center justify-center rounded-full bg-white/45">
            <SwordsIcon />
          </span>
          {t("nav.legion")}
        </Link>

        <nav
          className="relative hidden h-[46px] items-center rounded-full bg-white p-1 text-[17px] lg:flex"
          onMouseLeave={scheduleClose}
        >
          <NavItem href="/" active={onMain}>
            {t("nav.main")}
          </NavItem>

          <button
            type="button"
            onMouseEnter={openMenu}
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            className={cn(
              "inline-flex h-full items-center gap-1.5 rounded-full px-4 transition-colors",
              active || menuOpen ? "bg-[var(--hdr-accent)] text-[var(--hdr-accent-fg)]" : "hover:bg-[#f1f2f4]",
            )}
          >
            {active ? active.menuLabel : t("nav.products")}
            <ChevronDown
              className={cn("size-5 transition-transform duration-300", menuOpen && "rotate-180")}
              strokeWidth={2.2}
            />
          </button>

          <NavItem href="/media" active={onMedia}>
            {t("nav.media")}
            {mediaCount > 0 && !onMedia && (
              <span className="ml-2 inline-flex size-[22px] items-center justify-center rounded-full bg-[var(--hdr-accent)] text-[13px] text-[var(--hdr-accent-fg)] tabular-nums">
                {mediaCount > 9 ? 1 : mediaCount}
              </span>
            )}
          </NavItem>

          <AnimatePresence>
            {menuOpen && (
              <ProductsMenu onEnter={openMenu} onLeave={scheduleClose} />
            )}
          </AnimatePresence>
        </nav>

        <div className="ml-auto flex items-center gap-3">
          {isAuthed && (
            <Link href="/dashboard/tokens" className="hidden h-[46px] items-center rounded-full bg-white px-8 text-[17px] text-[#252629] transition-colors hover:bg-[#f1f2f4] sm:inline-flex">
              Migrate
            </Link>
          )}
          <LanguageButton />

          <NotificationsButton />

          {isAuthed ? (
            <div className="hidden items-center gap-2.5 sm:flex">
              <Link href="/dashboard" className="btn-ink inline-flex h-[46px] items-center rounded-full px-9 text-[17px]">
                Account
              </Link>
            </div>
          ) : (
            <div className="hidden items-center gap-2.5 sm:flex">
              <Link
                href="/login"
                className="btn-ink inline-flex h-[46px] w-[118px] items-center justify-center rounded-full text-[17px]"
              >
                {t("nav.login")}
              </Link>
              <Link
                href="/register"
                className="inline-flex h-[46px] w-[118px] items-center justify-center rounded-full text-[17px] transition-[filter] hover:brightness-105"
                style={{
                  background:
                    accent === "#f4cf03"
                      ? "linear-gradient(180deg,#f4cf03 0%,#f4cf03 52%,#f7dc45 100%)"
                      : accent,
                  color: accentFg,
                }}
              >
                {t("nav.signup")}
              </Link>
            </div>
          )}

          <button
            type="button"
            className="flex size-[46px] items-center justify-center rounded-full bg-white lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <MobileMenu isAuthed={isAuthed} onClose={() => setMobileOpen(false)} />
        )}
      </AnimatePresence>
    </header>
  );
}

function NavItem({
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
        "inline-flex h-full items-center rounded-full px-4 transition-colors",
        active ? "bg-[var(--hdr-accent)] text-[var(--hdr-accent-fg)]" : "hover:bg-[#f1f2f4]",
      )}
    >
      {children}
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Products mega menu                                                 */
/* ------------------------------------------------------------------ */

function ProductsMenu({ onEnter, onLeave }: { onEnter: () => void; onLeave: () => void }) {
  const t = useT();
  const [focus, setFocus] = useState<Product>(PRODUCTS[0]);
  const sectors = PRODUCTS.filter((p) => p.row === "sector");
  const partners = PRODUCTS.filter((p) => p.row === "partner");

  return (
    <motion.div
      initial={{ opacity: 0, y: -8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.98 }}
      transition={{ duration: 0.28, ease: EASE }}
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className="absolute top-[calc(100%+12px)] left-[90px] w-[min(640px,calc(100vw-48px))] origin-top space-y-1.5"
    >
      <div className="grid grid-cols-[1fr_1.15fr] gap-1 overflow-hidden rounded-xl bg-white p-1 shadow-[0_24px_60px_-20px_rgb(0_0_0/.25)]">
        <div className="flex flex-col p-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={focus.slug}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="flex flex-1 flex-col"
            >
              <p className="text-[24px] leading-tight text-[#252629]">{focus.name}</p>
              <p className="mt-3 text-[16px] leading-[1.5] text-[#7b7e85]">{focus.menuBlurb}</p>
              <Link
                href={focus.href}
                className="mt-auto inline-flex h-[54px] items-center justify-center gap-3 rounded-lg text-[18px] text-[#252629]"
                style={{
                  background:
                    focus.accent === "#f4cf03"
                      ? "linear-gradient(180deg,#f4cf03 0%,#f4cf03 52%,#f7dc45 100%)"
                      : focus.accent,
                  color: focus.accentForeground,
                }}
              >
                {t("nav.explore", { name: focus.menuLabel })}
                <Maximize2 className="size-4" />
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={focus.slug}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <RefImage k={focus.menuImage} tone="warm" className="aspect-[1.24] rounded-lg" label={focus.menuLabel} />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-4 rounded-xl bg-white p-1 text-[17px] text-[#252629]">
        {sectors.map((p) => (
          <MenuLink key={p.slug} product={p} onFocus={() => setFocus(p)} />
        ))}
      </div>
      <div className="grid grid-cols-4 rounded-xl bg-white p-1 text-[17px] text-[#252629]">
        {partners.map((p) => (
          <MenuLink key={p.slug} product={p} onFocus={() => setFocus(p)} icon />
        ))}
      </div>
    </motion.div>
  );
}

function MenuLink({ product, onFocus, icon }: { product: Product; onFocus: () => void; icon?: boolean }) {
  return (
    <Link
      href={product.href}
      onMouseEnter={onFocus}
      onFocus={onFocus}
      className="flex h-[52px] items-center justify-center gap-2 rounded-lg transition-colors hover:bg-[#f6f7f9]"
    >
      {icon && (
        <TokenIcon slug={product.slug} logo={product.logo} gradient={product.iconGradient} className="size-6" />
      )}
      {product.menuLabel}
    </Link>
  );
}

/* ------------------------------------------------------------------ */

export function NotificationsButton() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative hidden sm:block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        aria-expanded={open}
        className="flex size-[46px] items-center justify-center rounded-full bg-white transition-colors hover:bg-[#f1f2f4]"
      >
        <Bell className="size-5 fill-[#252629] text-[#252629]" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="absolute top-[calc(100%+14px)] right-[-60px] flex h-[min(500px,calc(100vh-130px))] w-[min(400px,calc(100vw-32px))] origin-top flex-col rounded-xl bg-white shadow-[0_24px_60px_-20px_rgb(0_0_0/.25)]"
            role="dialog"
            aria-label="Notification"
          >
            <p className="border-b border-[#eceef1] py-5 text-center text-[22px] text-[#252629]">Notification</p>
            <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
              <span className="flex size-14 items-center justify-center rounded-lg bg-[#fffbe5]">
                <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
                  <rect x="5" y="5" width="14" height="14" rx="2" fill="#f4cf03" />
                  <rect x="9" y="10" width="6" height="1.6" rx=".8" fill="#fffbe5" />
                </svg>
              </span>
              <p className="mt-6 text-[22px] text-[#252629]">No Notifications Yet</p>
              <p className="mt-3 text-[16px] leading-[1.5] text-[#7b7e85]">
                You’re all caught up. New notifications will appear here when there’s something to share.
              </p>
            </div>
            <button type="button" disabled className="border-t border-[#eceef1] py-4 text-[16px] text-[#c4c6cb]">
              Mark all as read
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function LanguageButton() {
  const [open, setOpen] = useState(false);
  const t = useT();
  const { lang: code, setLang: setCode } = useLang();
  const lang = code === "ja" ? "JA" : "EN";
  const setLang = (c: "EN" | "JA") => setCode(c === "JA" ? "ja" : "en");
  return (
    <div className="relative hidden sm:block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-[46px] items-center gap-2.5 rounded-full bg-white px-4 text-[17px]"
      >
        {lang === "EN" ? <UkFlag /> : <JpFlag />}
        {lang}
        <ChevronDown className={cn("size-5 transition-transform", open && "rotate-180")} strokeWidth={2.2} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="absolute top-[calc(100%+8px)] right-0 w-44 rounded-xl bg-white p-1 shadow-[0_20px_50px_-20px_rgb(0_0_0/.3)]"
          >
            {(
              [
                ["EN", t("lang.en"), <UkFlag key="u" />],
                ["JA", t("lang.ja"), <JpFlag key="j" />],
              ] as const
            ).map(([code, label, flag]) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  setLang(code);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[15px] hover:bg-[#f6f7f9]"
              >
                {flag}
                {label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AccountButton({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="btn-ink inline-flex h-[46px] items-center gap-2 rounded-full px-5 text-[16px]"
      >
        <span className="max-w-[120px] truncate">{name.split(" ")[0]}</span>
        <span className="flex size-5 items-center justify-center rounded-full bg-white text-[11px] font-bold text-[#252629]">
          {name.slice(0, 1).toUpperCase()}
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="absolute top-[calc(100%+8px)] right-0 w-48 rounded-xl bg-white p-1 text-[15px] shadow-[0_20px_50px_-20px_rgb(0_0_0/.3)]"
          >
            {[
              ["/dashboard", "Overview"],
              ["/dashboard/tokens", "Tokens"],
              ["/dashboard/referrals", "Referrals"],
              ["/dashboard/staking", "Staking"],
              ["/dashboard/settings", "Settings"],
            ].map(([href, label]) => (
              <Link key={href} href={href} className="block rounded-lg px-3 py-2.5 hover:bg-[#f6f7f9]">
                {label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="block w-full rounded-lg px-3 py-2.5 text-left hover:bg-[#f6f7f9]"
            >
              Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MobileMenu({ isAuthed, onClose }: { isAuthed: boolean; onClose: () => void }) {
  const t = useT();
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] bg-black/30 lg:hidden"
      onClick={onClose}
    >
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ duration: 0.35, ease: EASE }}
        onClick={(e) => e.stopPropagation()}
        className="absolute inset-y-0 right-0 flex w-[min(340px,90vw)] flex-col gap-1 overflow-y-auto bg-[#f6f7f9] p-5"
      >
        <div className="mb-4 flex items-center justify-between">
          <Logo />
          <button type="button" onClick={onClose} aria-label="Close menu" className="flex size-10 items-center justify-center rounded-full bg-white">
            <X className="size-5" />
          </button>
        </div>
        <Link href="/legion-race" className="pill-legion mb-2 rounded-full px-4 py-3 text-[#55400d]">
          {t("nav.legion")}
        </Link>
        <MobileLink href="/">{t("nav.main")}</MobileLink>
        {PRODUCTS.map((p) => (
          <MobileLink key={p.slug} href={p.href} indent>
            {p.menuLabel}
          </MobileLink>
        ))}
        <MobileLink href="/media">{t("nav.media")}</MobileLink>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {isAuthed ? (
            <Link href="/dashboard" className="btn-brand col-span-2 rounded-full py-3 text-center">
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="btn-ink rounded-full py-3 text-center">
                {t("nav.login")}
              </Link>
              <Link href="/register" className="btn-brand rounded-full py-3 text-center">
                {t("nav.signup")}
              </Link>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function MobileLink({ href, children, indent }: { href: string; children: React.ReactNode; indent?: boolean }) {
  return (
    <Link href={href} className={cn("rounded-lg px-3 py-2.5 text-[16px] hover:bg-white", indent && "pl-7 text-[#7b7e85]")}>
      {children}
    </Link>
  );
}

/* ------------------------------------------------------------------ */
/* Small inline graphics                                              */
/* ------------------------------------------------------------------ */

function SwordsIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="#3b2e08" strokeWidth="1.8" strokeLinecap="round">
      <path d="M4 4l9.5 9.5M4 4h3.5M4 4v3.5M20 4l-9.5 9.5M20 4h-3.5M20 4v3.5" />
      <path d="M13.5 13.5l3 3m-1.5 1.5l3-3M10.5 13.5l-3 3m1.5 1.5l-3-3" />
      <path d="M16.5 16.5L20 20M7.5 16.5L4 20" />
    </svg>
  );
}

export function UkFlag({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" className={cn("size-[26px] rounded-full", className)} aria-hidden>
      <clipPath id="ukc">
        <circle cx="30" cy="30" r="30" />
      </clipPath>
      <g clipPath="url(#ukc)">
        <rect width="60" height="60" fill="#012169" />
        <path d="M0 0L60 60M60 0L0 60" stroke="#fff" strokeWidth="12" />
        <path d="M0 0L60 60M60 0L0 60" stroke="#C8102E" strokeWidth="5" />
        <path d="M30 0v60M0 30h60" stroke="#fff" strokeWidth="18" />
        <path d="M30 0v60M0 30h60" stroke="#C8102E" strokeWidth="10" />
      </g>
    </svg>
  );
}

export function JpFlag({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 60" className={cn("size-[26px] rounded-full", className)} aria-hidden>
      <circle cx="30" cy="30" r="29" fill="#fff" stroke="#e5e7eb" strokeWidth="2" />
      <circle cx="30" cy="30" r="12" fill="#BC002D" />
    </svg>
  );
}
