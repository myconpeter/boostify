import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { JpFlag, UkFlag } from "@/components/site-header";

const RESOURCES = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Cookie Policy", href: "/cookie-policy" },
  { label: "Terms of Use", href: "/terms-of-use" },
];

export function SiteFooter() {
  return (
    <footer className="footer-glow relative mt-auto overflow-hidden">
      <div className="grid gap-10 px-[clamp(16px,2.7vw,52px)] pt-[clamp(40px,5vw,96px)] pb-24 md:grid-cols-[1fr_auto]">
        <Logo className="self-start" />
        <div className="grid grid-cols-2 gap-x-[clamp(40px,10vw,190px)] gap-y-10 text-[clamp(16px,1.3vw,25px)] sm:grid-cols-3">
          <Col title="Resources">
            {RESOURCES.map((r) => (
              <Link key={r.href} href={r.href} className="block text-[#252629] transition-colors hover:text-[#8a6a00]">
                {r.label}
              </Link>
            ))}
          </Col>
          <Col title="Socials">
            <a href="https://t.me/" target="_blank" rel="noreferrer" className="block text-[#252629] hover:text-[#8a6a00]">
              Telegram
            </a>
          </Col>
          <Col title="Language">
            <span className="flex items-center gap-2 text-[#252629]">
              <UkFlag className="size-[1.1em]" /> English
            </span>
            <span className="flex items-center gap-2 text-[#252629]">
              <JpFlag className="size-[1.1em]" /> Japanese
            </span>
          </Col>
        </div>
      </div>

      <div className="absolute bottom-0 left-[clamp(16px,6.6vw,128px)]">
        <ThemeSwitcher />
      </div>
      <p className="absolute right-[clamp(16px,2.7vw,52px)] bottom-3 text-[clamp(13px,1vw,19px)] text-white">
        © 2026 BoostyFi. All rights reserved.
      </p>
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
