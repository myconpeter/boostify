import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FloatingChrome } from "@/components/landing/floating";
import { getMediaCount } from "@/lib/queries";
import { ThemedShell } from "@/components/themed-shell";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const mediaCount = await getMediaCount();

  return (
    <ThemedShell>
      <SiteHeader mediaCount={mediaCount} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <FloatingChrome />
    </ThemedShell>
  );
}
