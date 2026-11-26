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
        // React 19 warns about <script> rendered on the client. The theme script
        // already ran from the server HTML, so on the client mark it inert.
        scriptProps={typeof window === "undefined" ? undefined : { type: "application/json" }}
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
