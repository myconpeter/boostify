import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { ThemeSwitcher } from "@/components/theme-switcher";

const STEPS = [
  { n: "1", label: "Sign in" },
  { n: "2", label: "Discover" },
  { n: "3", label: "Take a position" },
  { n: "4", label: "Track it" },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-hairline bg-surface-raised">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center px-4 sm:px-6">
          <Logo />
          <Link
            href="/"
            className="ml-auto text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Back to site
          </Link>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-10 sm:px-6 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[1fr_minmax(0,460px)]">
          {/* Onboarding rail */}
          <div className="hidden lg:block">
            <h1 className="text-[40px] leading-[1.08] font-semibold tracking-tight">
              Get started
              <br />
              with <span className="text-brand">Noble</span>
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              One account for the whole ecosystem: browse projects, join
              collective rounds, stake, and watch it all from a single
              dashboard.
            </p>

            <ol className="mt-10 space-y-px overflow-hidden rounded-2xl border border-hairline bg-hairline">
              {STEPS.map((s) => (
                <li
                  key={s.n}
                  className="flex items-center gap-4 bg-surface-raised px-5 py-4"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-semibold text-brand-foreground">
                    {s.n}
                  </span>
                  <span className="text-sm font-medium">{s.label}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="w-full">{children}</div>
        </div>
      </div>

      <ThemeSwitcher />
    </div>
  );
}
