"use client";

import { LINKS } from "@/lib/brand";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { JpFlag, UkFlag } from "@/components/site-header";
import { useLang, useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function SiteFooter({ plain }: { plain?: boolean } = {}) {
  const t = useT();
  const { lang, setLang } = useLang();
  const resources = [
    { label: t("footer.privacy"), href: "/privacy-policy" },
    { label: t("footer.cookie"), href: "/cookie-policy" },
    { label: t("footer.terms"), href: "/terms-of-use" },
  ];

  return (
    <footer className={cn("relative mt-auto overflow-hidden", plain ? "border-t border-[#eceef1] bg-white" : "footer-glow")}>
      <div className="grid gap-10 px-[clamp(16px,2.7vw,52px)] pt-[clamp(40px,5vw,96px)] pb-6 sm:pb-24 md:grid-cols-[1fr_auto]">
        <Logo className="self-start" />
        <div className="grid grid-cols-2 gap-x-[clamp(40px,10vw,190px)] gap-y-10 text-[clamp(16px,1.3vw,25px)] sm:grid-cols-3">
          <Col title={t("footer.resources")}>
            {resources.map((r) => (
              <Link key={r.href} href={r.href} className="block text-[#252629] transition-colors hover:text-[var(--pa-text)]">
                {r.label}
              </Link>
            ))}
          </Col>
          <Col title={t("footer.socials")}>
            <a href={LINKS.telegram} target="_blank" rel="noopener noreferrer" className="block text-[#252629] hover:text-[var(--pa-text)]">
              Telegram
            </a>
          </Col>
          <Col title={t("footer.language")}>
            {(
              [
                ["en", t("lang.en"), <UkFlag key="u" className="size-[1.1em]" />],
                ["ja", t("lang.ja"), <JpFlag key="j" className="size-[1.1em]" />],
              ] as const
            ).map(([code, label, flag]) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={cn("flex items-center gap-2 text-left text-[#252629] transition-opacity", lang !== code && "opacity-60 hover:opacity-100")}
                aria-pressed={lang === code}
              >
                {flag} {label}
              </button>
            ))}
          </Col>
        </div>
      </div>

      <div className="flex flex-col-reverse items-start gap-4 px-[clamp(16px,2.7vw,52px)] sm:block sm:px-0">
      <div className="sm:absolute sm:bottom-0 sm:left-[clamp(16px,6.6vw,128px)]">
        <ThemeSwitcher className={plain ? "mb-6 rounded-xl bg-[#f6f7f9] pb-1" : undefined} />
      </div>
      <p className={cn("text-[clamp(13px,1vw,19px)] sm:absolute sm:right-[clamp(16px,2.7vw,52px)] sm:bottom-3", plain ? "text-[#b5b8bd]" : "text-[#7b7e85] sm:text-white")}>{t("footer.rights")}</p>
      </div>
    </footer>
  );
}

function Col({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-[0.9em]">
      <p className="text-[#b5b8bd]">{title}</p>
      {children}
    </div>
  );
}
