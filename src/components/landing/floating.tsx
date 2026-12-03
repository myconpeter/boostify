"use client";

import { LINKS } from "@/lib/brand";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from "motion/react";
import { ChevronRight, MessageSquare, X } from "lucide-react";

import { productForPath } from "@/content/products";
import { HourUpdate, type HourLegion } from "@/components/landing/hour-update";
import { useT } from "@/lib/i18n";

const EASE = [0.22, 1, 0.36, 1] as const;

/** iXo launcher, Contact Us chat, sticky pack CTA and cookie banner. */
export function FloatingChrome({ legions = [] }: { legions?: HourLegion[] }) {
  const pathname = usePathname();
  const product = productForPath(pathname);
  const accent = product?.accent ?? "#f4cf03";
  const accentFg = product?.accentForeground ?? "#252629";
  const isYellow = accent === "#f4cf03";

  return (
    <>
      <IxoLauncher />
      <ContactWidget accent={accent} accentFg={accentFg} isYellow={isYellow} />
      {(pathname === "/" || pathname === "/tokens/expo") && <StickyPackCta />}
      <CookieBanner />
      {legions.length > 0 && <HourUpdate legions={legions} />}
    </>
  );
}

function IxoLauncher() {
  return (
    <Link
      href="/assistant"
      className="fixed bottom-5 left-5 z-40 hidden h-[64px] items-center gap-2 rounded-full bg-[#252629] px-4 text-[18px] text-[#f4cf03] shadow-[0_10px_30px_-10px_rgb(0_0_0/.5)] transition-transform hover:-translate-y-0.5 sm:inline-flex"
      aria-label="Open iXo assistant"
    >
      <svg viewBox="0 0 48 24" className="h-7 w-auto" aria-hidden>
        <circle cx="10" cy="12" r="9" fill="none" stroke="#f4cf03" strokeWidth="3" />
        <rect x="8.5" y="7" width="3" height="10" rx="1.2" fill="#f4cf03" />
        <path d="M20 4 L28 20 M28 4 L20 20" stroke="#f4cf03" strokeWidth="3" strokeLinecap="round" />
        <circle cx="38" cy="12" r="8" fill="none" stroke="#f4cf03" strokeWidth="3" />
      </svg>
      iXo
    </Link>
  );
}

export function ContactWidget({ accent = "#f4cf03", accentFg = "#252629", isYellow = true, hideLauncher }: { accent?: string; accentFg?: string; isYellow?: boolean; hideLauncher?: boolean }) {
  const t = useT();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("open-contact", onOpen);
    return () => window.removeEventListener("open-contact", onOpen);
  }, []);

  const bg = isYellow ? "linear-gradient(180deg,#f4cf03 0%,#f4cf03 52%,#f7dc45 100%)" : accent;

  return (
    <div className="fixed right-5 bottom-5 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.32, ease: EASE }}
            className="flex h-[min(600px,calc(100vh-120px))] w-[min(400px,calc(100vw-40px))] origin-bottom-right flex-col rounded-2xl bg-[#f8f9fb] p-4 shadow-[0_30px_80px_-20px_rgb(0_0_0/.35)]"
          >
            <p className="px-1 pt-1 text-[24px] text-[#252629]">{t("contact.welcome")}</p>
            <p className="mt-2 px-1 text-[17px] leading-[1.6] text-[#6b6e75]">
              {t("contact.body")}
            </p>
            <div className="mt-auto rounded-xl border border-[#e8eaee] bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[16px] font-semibold text-[#252629]">{t("contact.online")}</p>
                  <p className="mt-1 text-[16px] leading-[1.45] text-[#6b6e75]">{t("contact.replies")}</p>
                </div>
                <div className="flex -space-x-2 pt-1">
                  {["#c2763a", "#6d3a22", "#e3542a"].map((c) => (
                    <span key={c} className="size-9 rounded-full border-2 border-white" style={{ background: `radial-gradient(circle at 35% 35%, #f3c49b, ${c})` }} />
                  ))}
                  <span className="flex size-9 items-center justify-center rounded-full border-2 border-white bg-[#fde2ef] text-[13px] text-[#c0306d]">D</span>
                </div>
              </div>
              <a
                href={LINKS.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1 text-[16px]"
                style={{ color: isYellow ? "#e2bd00" : accent }}
              >
                {t("contact.start")} <ChevronRight className="size-4" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {(!hideLauncher || open) && <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        layout
        transition={{ duration: 0.3, ease: EASE }}
        className="inline-flex size-14 items-center justify-center gap-2 rounded-full text-[17px] shadow-[0_12px_30px_-10px_rgb(0_0_0/.35)] sm:h-[64px] sm:w-auto sm:px-6"
        style={{ background: bg, color: accentFg, width: open ? 64 : undefined, paddingInline: open ? 0 : undefined }}
        aria-expanded={open}
      >
        {open ? (
          <X className="size-6" />
        ) : (
          <>
            <MessageSquare className="size-5 fill-current" />
            <span className="sr-only sm:not-sr-only">{t("contact.us")}</span>
          </>
        )}
      </motion.button>}
    </div>
  );
}

function StickyPackCta() {
  const t = useT();
  const { scrollY } = useScroll();
  const [show, setShow] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setShow(y > 520));

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="fixed bottom-5 left-4 right-[88px] z-40 sm:right-auto sm:bottom-4 sm:left-1/2 sm:-translate-x-1/2"
        >
          <Link href="/tokens/expo" className="btn-brand flex h-14 w-full items-center justify-center rounded-md px-6 text-[17px] shadow-[0_12px_30px_-12px_rgb(0_0_0/.35)] sm:inline-flex sm:w-auto sm:px-10">
            {t("sticky.buy")}
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const COOKIE_KEY = "atomquantumvault-cookie-consent";

export function CookieBanner() {
  const t = useT();
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(COOKIE_KEY)) {
        const t = setTimeout(() => setShow(true), 900);
        return () => clearTimeout(t);
      }
    } catch {
      /* storage blocked: show nothing */
    }
  }, []);

  const decide = (v: string) => {
    try {
      localStorage.setItem(COOKIE_KEY, v);
    } catch {}
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="fixed bottom-24 left-5 z-[70] w-[min(580px,calc(100vw-40px))] rounded-lg bg-white p-6 pr-10 text-[#252629] shadow-[0_20px_60px_-15px_rgb(0_0_0/.35)]"
          role="dialog"
          aria-label="Cookie consent"
        >
          <button type="button" onClick={() => decide("dismissed")} aria-label="Close" className="absolute top-4 right-4">
            <X className="size-5" />
          </button>
          <p className="text-[15px] leading-[1.45]">
            {t("cookie.a")}{" "}
            <Link href="/privacy-policy" className="text-[#1a62d6] underline">{t("cookie.privacy")}</Link> {t("cookie.and")}{" "}
            <Link href="/privacy-policy" className="text-[#1a62d6] underline">{t("cookie.faq")}</Link> {t("cookie.b")}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Link href="/cookie-policy" className="border-b border-[#252629] text-[16px] font-semibold">
              {t("cookie.customize")}
            </Link>
            <div className="flex gap-2">
              <button type="button" onClick={() => decide("declined")} className="h-10 rounded-lg border border-[#c9ccd1] px-3 text-[16px] font-semibold">
                {t("cookie.decline")}
              </button>
              <button type="button" onClick={() => decide("accepted")} className="h-10 rounded-lg bg-black px-3 text-[16px] font-semibold text-white">
                {t("cookie.accept")}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
