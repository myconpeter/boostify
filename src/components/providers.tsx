"use client";

import { ThemeProvider } from "next-themes";
import { SessionProvider } from "next-auth/react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { LangProvider, type Lang } from "@/lib/i18n";

export function Providers({ children, lang = "en" }: { children: React.ReactNode; lang?: Lang }) {
  return (
    <LangProvider initial={lang}>
    <SessionProvider>
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem
        disableTransitionOnChange
      >
        <TooltipProvider delayDuration={200}>
          {children}
          <Toaster position="top-right" richColors />
        </TooltipProvider>
      </ThemeProvider>
    </SessionProvider>
    </LangProvider>
  );
}
