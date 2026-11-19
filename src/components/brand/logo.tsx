import Link from "next/link";
import { assetSrc } from "@/content/assets";
import { cn } from "@/lib/utils";

/** BOOSTYFI wordmark. Uses the supplied logo file when present. */
export function Logo({ className, href = "/" }: { className?: string; href?: string; showMark?: boolean }) {
  const src = assetSrc("logo-boostyfi");
  return (
    <Link href={href} aria-label="BoostyFi home" className={cn("inline-flex items-center text-[#252629] dark:text-white", className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="BoostyFi" className="h-[22px] w-auto dark:invert" />
      ) : (
        <span className="font-wordmark text-[clamp(20px,1.55vw,30px)] leading-none font-[800] tracking-[-0.02em]">
          BOOSTYFI
        </span>
      )}
    </Link>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return <span className={cn("font-wordmark font-[800]", className)}>B</span>;
}
