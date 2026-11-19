"use client";

import { usePathname } from "next/navigation";
import { productForPath, themeVars } from "@/content/products";

/** Applies the current product's accent palette to everything inside. */
export function ThemedShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="flex min-h-full flex-col bg-[#f6f7f9]" style={themeVars(productForPath(pathname))}>
      {children}
    </div>
  );
}
