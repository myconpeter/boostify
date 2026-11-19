import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { NotificationPrefs } from "@/components/app/notification-prefs";
import { T } from "@/components/app/ui";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <div>
      <div className="flex items-center gap-6">
        <Link href="/dashboard/settings" aria-label="Back to settings" className="flex size-12 items-center justify-center rounded-lg bg-white hover:bg-[#eceef1]">
          <ChevronLeft className="size-5" />
        </Link>
        <h1 className={T.page}>Notifications</h1>
      </div>
      <NotificationPrefs />
    </div>
  );
}
