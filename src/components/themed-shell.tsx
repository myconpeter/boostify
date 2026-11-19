"use client";

import { usePathname } from "next/navigation";
import { productForPath, themeVars } from "@/content/products";
import { PixelCursor } from "@/components/motion/pixel-cursor";

/** Applies the current product's accent palette to everything inside. */
export function ThemedShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="relative flex min-h-full flex-col bg-[#f6f7f9]" style={themeVars(productForPath(pathname))}>
      {/* Cursor pixel field paints the page background only; content sits above it. */}
      <PixelCursor />
      <div className="relative z-[1] flex min-h-full flex-1 flex-col">{children}</div>
    </div>
  );
}
