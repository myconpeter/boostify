import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { getNavProjects, getMedia } from "@/lib/queries";

export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [projects, media] = await Promise.all([getNavProjects(), getMedia()]);

  return (
    <>
      <SiteHeader projects={projects} mediaCount={media.length} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <ThemeSwitcher />
    </>
  );
}
