import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { AppSidebar, AppTabBar } from "@/components/app/app-sidebar";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { getNavProjects, getMediaCount } from "@/lib/queries";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const [projects, mediaCount] = await Promise.all([
    getNavProjects(),
    getMediaCount(),
  ]);

  return (
    <>
      <SiteHeader projects={projects} mediaCount={mediaCount} />
      <AppTabBar />
      <div className="mx-auto flex w-full max-w-[1400px] flex-1">
        <AppSidebar />
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
      </div>
      <div className="fixed bottom-5 left-5 z-40 hidden sm:block">
        <ThemeSwitcher className="rounded-xl pb-1 shadow-lg shadow-black/5" />
      </div>
    </>
  );
}
