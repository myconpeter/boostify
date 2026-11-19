import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { getHistory } from "@/lib/app-data";
import { HistoryTable } from "@/components/app/history-table";
import { PageTitle, T } from "@/components/app/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "History" };

export default async function HistoryPage() {
  const user = await requireUser();
  const rows = await getHistory(user.id);
  return (
    <div>
      <PageTitle>History</PageTitle>
      <h2 className={cn(T.section, "mt-10 mb-6")}>Transactions</h2>
      <HistoryTable rows={rows} />
    </div>
  );
}
