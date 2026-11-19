import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { getProfile } from "@/lib/app-data";
import Link from "next/link";
import { LanguageSelect, LogoutButton, ThemeSegment } from "@/components/app/settings-controls";
import { EmailButton, PasswordButton } from "@/components/app/dialogs";
import { Card, PageTitle, T } from "@/components/app/ui";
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
        <Row label="Email" value={me.email ?? "-"} action={<EmailButton email={me.email} />} />
        <Row label="Password" value={me.hasPassword ? "*********" : "-"} action={<PasswordButton email={me.email} hasPassword={me.hasPassword} />} last />
      </Card>
      <h2 className={cn(T.section, "mt-12 mb-6")}>Preferences</h2>
      <Card className="px-6">
        <Row label="Language" action={<LanguageSelect />} />
        <Row label="Theme" action={<ThemeSegment />} />
        <Row
          label="Notifications"
          value="On"
          action={
            <Link href="/dashboard/settings/notifications" className={cn(T.body, "flex h-14 w-[200px] items-center justify-center rounded-lg bg-[#f6f7f9] text-[#252629] hover:bg-[#eceef1]")}>
              Edit
            </Link>
          }
          last
        />
      </Card>
      <Card className="mt-10 px-6">
        <Row label="Logout" action={<LogoutButton />} last />
      </Card>
    </div>
  );
}

function Row({ label, value, action, last }: { label: string; value?: string; action?: React.ReactNode; last?: boolean }) {
  return (
    <div className={cn("flex min-h-[104px] flex-col items-stretch justify-between gap-3 py-5 sm:flex-row sm:items-center sm:gap-4 sm:py-6", !last && "border-b border-[#eceef1]")}>
      <span className={cn(T.body, "text-[#252629]")}>{label}</span>
      <span className="flex flex-wrap items-center justify-between gap-3 sm:justify-end sm:gap-4">
        {value !== undefined && <span className={cn(T.body, "text-[#7b7e85]")}>{value}</span>}
        {action}
      </span>
    </div>
  );
}
