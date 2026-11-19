import Link from "next/link";
import { Logo } from "@/components/brand/logo";

const RESOURCES = [
  { label: "Privacy Policy", href: "/legal/privacy" },
  { label: "Cookie Policy", href: "/legal/cookies" },
  { label: "Terms of Use", href: "/legal/terms" },
  { label: "Risk Disclosure", href: "/legal/risk" },
];

const SOCIALS = [
  { label: "Telegram", href: "#" },
  { label: "X", href: "#" },
  { label: "Discord", href: "#" },
];

const LANGUAGES = [
  { label: "English", flag: "EN" },
  { label: "Japanese", flag: "JA" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-hairline bg-surface-raised">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            A discovery platform for early-stage tokenised projects. Browse,
            join collective rounds, stake, and track everything in one place.
          </p>
        </div>

        <FooterColumn title="Resources">
          {RESOURCES.map((r) => (
            <Link
              key={r.label}
              href={r.href}
              className="block py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {r.label}
            </Link>
          ))}
        </FooterColumn>

        <FooterColumn title="Socials">
          {SOCIALS.map((s) => (
            <Link
              key={s.label}
              href={s.href}
              className="block py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {s.label}
            </Link>
          ))}
        </FooterColumn>

        <FooterColumn title="Language">
          {LANGUAGES.map((l) => (
            <button
              key={l.label}
              className="flex items-center gap-2 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <span className="rounded border border-hairline px-1 text-[10px] font-semibold">
                {l.flag}
              </span>
              {l.label}
            </button>
          ))}
        </FooterColumn>
      </div>

      <div className="border-t border-hairline">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            &copy; {new Date().getFullYear()} BoostyFi. All rights reserved.
          </p>
          <p className="max-w-2xl sm:text-right">
            Token purchases carry risk. Nothing here is investment advice.
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h3 className="mb-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {title}
      </h3>
      {children}
    </div>
  );
}
