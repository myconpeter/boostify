import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { getNavProjects, getMediaCount } from "@/lib/queries";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [projects, mediaCount] = await Promise.all([
    getNavProjects(),
    getMediaCount(),
  ]);

  return (
    <>
      <SiteHeader projects={projects} mediaCount={mediaCount} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <ThemeSwitcher />
    </>
  );
}
