import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Original wordmark: a stacked-bar glyph suggesting a rising position,
 * set against a geometric sans wordmark. No third-party assets.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={cn("size-7", className)}
    >
      <rect x="1" y="16" width="5.5" height="11" rx="1.5" fill="currentColor" />
      <rect
        x="8.5"
        y="10"
        width="5.5"
        height="17"
        rx="1.5"
        fill="currentColor"
        opacity="0.72"
      />
      <rect
        x="16"
        y="4"
        width="5.5"
        height="23"
        rx="1.5"
        fill="currentColor"
        opacity="0.46"
      />
      <circle cx="24.2" cy="4.4" r="3.2" className="fill-brand" />
    </svg>
  );
}

export function Logo({
  className,
  href = "/",
  showMark = true,
}: {
  className?: string;
  href?: string;
  showMark?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 text-foreground",
        className,
      )}
      aria-label="BoostyFi home"
    >
      {showMark && <LogoMark className="shrink-0" />}
      <span className="wordmark text-[19px] leading-none">BOOSTYFI</span>
    </Link>
  );
}
