import { eq } from "drizzle-orm";

import { requireUser } from "@/lib/session";
import { db } from "@/db";
import { users } from "@/db/schema";
import { AppSidebar, AppTopBar } from "@/components/app/app-shell";
import { UsernameModal } from "@/components/app/username-modal";
import { LanguageButton, NotificationsButton } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ContactWidget } from "@/components/landing/floating";
import { GuideModal } from "@/components/app/guide-modal";
import { BuyModal } from "@/components/app/buy-modal";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [me] = await db.select({ handle: users.handle }).from(users).where(eq(users.id, user.id)).limit(1);

  return (
    <div className="flex min-h-full flex-col bg-[#f6f7f9]">
      <AppTopBar isAdmin={user.isAdmin}>
        <LanguageButton />
        <NotificationsButton />
      </AppTopBar>
      <div className="flex flex-1">
        <AppSidebar />
        <main className="min-w-0 flex-1 px-[clamp(16px,2.5vw,48px)] pt-[clamp(24px,2.5vw,48px)] pb-12">{children}</main>
      </div>
      <SiteFooter plain />
      <ContactWidget hideLauncher />
      <GuideModal />
      <BuyModal demoMode={process.env.SETTLEMENT_MODE !== "live"} />
      {!me?.handle && <UsernameModal />}
    </div>
  );
}
