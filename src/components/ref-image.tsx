import { assetSrc, type AssetKey } from "@/content/assets";
import { cn } from "@/lib/utils";

/**
 * Renders a manifest asset, or a placeholder of identical geometry when the
 * file has not been supplied yet. `tone` picks the placeholder palette so a
 * dark render slot stays dark and a photo slot reads as a photo slot.
 */
export function RefImage({
  k,
  alt = "",
  className,
  imgClassName,
  tone = "dark",
  label,
  priority,
  video,
}: {
  k: AssetKey;
  alt?: string;
  className?: string;
  imgClassName?: string;
  tone?: "dark" | "light" | "warm" | "green" | "blue" | "red";
  label?: string;
  priority?: boolean;
  /** Render as a muted looping video when the asset is a video file. */
  video?: boolean;
}) {
  const src = assetSrc(k);

  if (src) {
    const isVideo = video || /\.(mp4|webm)$/i.test(src);
    return (
      <div className={cn("relative overflow-hidden", className)}>
        {isVideo ? (
          <video
            src={src}
            autoPlay
            muted
            loop
            playsInline
            className={cn("size-full object-cover", imgClassName)}
          />
        ) : (
          // Plain img: sources are local, already sized, and some are SVG.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            className={cn("size-full object-cover", imgClassName)}
          />
        )}
      </div>
    );
  }

  return (
    <div
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      data-missing-asset={k}
      className={cn("relative overflow-hidden", PLACEHOLDER[tone], className)}
    >
      <div className="absolute inset-0 opacity-60 [background-image:radial-gradient(circle_at_30%_20%,rgb(255_255_255/.18),transparent_45%),radial-gradient(circle_at_75%_80%,rgb(0_0_0/.25),transparent_50%)]" />
      {label && (
        <span className="absolute inset-0 flex items-center justify-center px-4 text-center text-[11px] font-medium tracking-[0.12em] uppercase opacity-50">
          {label}
        </span>
      )}
    </div>
  );
}

const PLACEHOLDER: Record<string, string> = {
  dark: "bg-gradient-to-br from-[#2a2b2f] via-[#17181a] to-[#050505] text-white",
  light: "bg-gradient-to-br from-[#eef0f3] via-[#e3e6ea] to-[#d5d9de] text-[#252629]",
  warm: "bg-gradient-to-br from-[#5b4a1c] via-[#2b2514] to-[#0f0d08] text-[#f4cf03]",
  green: "bg-gradient-to-br from-[#3c5a2b] via-[#1f3318] to-[#0c160a] text-white",
  blue: "bg-gradient-to-br from-[#e7ecf6] via-[#c8d3ea] to-[#8fa3d6] text-[#1b2a55]",
  red: "bg-gradient-to-br from-[#4a1015] via-[#22080b] to-[#0a0203] text-white",
};
