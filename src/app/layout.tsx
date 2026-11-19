import type { Metadata } from "next";
import { Geist, Geist_Mono, Unbounded } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { LANG_COOKIE } from "@/lib/lang-cookie";
import { Providers } from "@/components/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const wordmark = Unbounded({
  variable: "--font-wordmark-face",
  subsets: ["latin"],
  weight: ["800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "BoostyFi",
    template: "%s | BoostyFi",
  },
  description:
    "Browse tokenised projects, join collective purchase rounds, stake, and track your portfolio in one place.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const lang = (await cookies()).get(LANG_COOKIE)?.value === "ja" ? "ja" : "en";
  return (
    <html
      lang={lang}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${wordmark.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Providers lang={lang}>{children}</Providers>
      </body>
    </html>
  );
}
