import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { getProfile } from "@/lib/app-data";
import { LanguageSelect, LogoutButton, NotificationsToggle, ThemeSegment } from "@/components/app/settings-controls";
import { Card, GreyButton, PageTitle, T } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser();
  const me = await getProfile(user.id);
  return (
    <div>
      <PageTitle>Settings</PageTitle>
      <h2 className={cn(T.section, "mt-10 mb-6")}>Account Security</h2>
      <Card className="px-6">
        <Row label="Username" value={me.handle ?? "-"} />
        <Row label="Email" value={me.email ?? "-"} action={<GreyButton className="w-[200px]">{me.email ? "Change" : "Add"}</GreyButton>} />
        <Row label="Password" value={me.hasPassword ? "*********" : "-"} action={<GreyButton className="w-[200px]">{me.hasPassword ? "Edit" : "Set"}</GreyButton>} last />
      </Card>
      <h2 className={cn(T.section, "mt-12 mb-6")}>Preferences</h2>
      <Card className="px-6">
        <Row label="Language" action={<LanguageSelect />} />
        <Row label="Theme" action={<ThemeSegment />} />
        <Row label="Notifications" action={<NotificationsToggle />} last />
      </Card>
      <Card className="mt-10 px-6">
        <Row label="Logout" action={<LogoutButton />} last />
      </Card>
    </div>
  );
}

function Row({ label, value, action, last }: { label: string; value?: string; action?: React.ReactNode; last?: boolean }) {
  return (
    <div className={cn("flex min-h-[104px] items-center justify-between gap-4 py-6", !last && "border-b border-[#eceef1]")}>
      <span className={cn(T.body, "text-[#252629]")}>{label}</span>
      <span className="flex items-center gap-4">
        {value !== undefined && <span className={cn(T.body, "text-[#7b7e85]")}>{value}</span>}
        {action}
      </span>
    </div>
  );
}
