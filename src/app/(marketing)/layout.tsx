import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FloatingChrome } from "@/components/landing/floating";
import { getActiveEvent, getMediaCount } from "@/lib/queries";
import { ThemedShell } from "@/components/themed-shell";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const [mediaCount, event] = await Promise.all([getMediaCount(), getActiveEvent()]);
  const legions = (event?.legions ?? []).map((l) => ({ name: l.name, votes: Number(l.votes) }));

  return (
    <ThemedShell>
      <SiteHeader mediaCount={mediaCount} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <FloatingChrome legions={legions} />
    </ThemedShell>
  );
}
