import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

/** Text wordmark. */
export function Logo({ className, href = "/" }: { className?: string; href?: string; showMark?: boolean }) {
  return (
    <Link href={href} aria-label={`${BRAND.name} home`} className={cn("inline-flex items-center text-[#252629] dark:text-white", className)}>
      <span className="font-wordmark whitespace-nowrap text-[clamp(16px,1.2vw,24px)] leading-none font-[800] tracking-[-0.02em]">
        {BRAND.wordmark}
      </span>
    </Link>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return <span className={cn("font-wordmark font-[800]", className)}>A</span>;
}
