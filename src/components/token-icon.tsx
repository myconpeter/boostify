import { assetSrc, type AssetKey } from "@/content/assets";
import { cn } from "@/lib/utils";

/** Round token badge. Uses the real logo when supplied, else a glyph. */
export function TokenIcon({
  slug,
  logo,
  gradient,
  className,
}: {
  slug: string;
  logo?: AssetKey;
  gradient?: string;
  className?: string;
}) {
  const src = logo ? assetSrc(logo) : null;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className={cn("size-7 rounded-full object-cover", className)} />;
  }
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-white shadow-[inset_0_-2px_4px_rgb(0_0_0/.2)]",
        className,
      )}
      style={{ background: gradient ?? "#252629" }}
    >
      <Glyph slug={slug} />
    </span>
  );
}

function Glyph({ slug }: { slug: string }) {
  switch (slug) {
    case "jggl": // waveform
      return (
        <svg viewBox="0 0 24 24" className="size-[58%]" fill="currentColor">
          {[4, 7, 10, 13, 16, 19].map((x, i) => (
            <rect key={x} x={x - 1} y={[8, 5, 3, 6, 4, 9][i]} width="2" height={[10, 14, 18, 13, 16, 8][i]} rx="1" />
          ))}
        </svg>
      );
    case "atleta": // pixel A
      return (
        <svg viewBox="0 0 24 24" className="size-[58%]" fill="currentColor">
          <path d="M8 4h8v4h4v12h-5v-4H9v4H4V8h4z M9 9v3h6V9z" fillRule="evenodd" />
        </svg>
      );
    case "arteki": // script k
      return (
        <svg viewBox="0 0 24 24" className="size-[62%]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M8 20c1-6 2-11 4-15 1-2 3-1 2 1-1 3-4 6-5 8 3-2 6-3 7-1 1 2-3 3-5 3 2 1 3 3 5 3" />
        </svg>
      );
    case "imba":
      return <span className="text-[8px] font-black tracking-tighter italic">VIZ</span>;
    case "atqm":
    default:
      return (
        <svg viewBox="0 0 24 24" className="size-[62%]" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3.5" />
        </svg>
      );
  }
}
