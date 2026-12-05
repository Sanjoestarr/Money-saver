import type { Metadata } from "next";
import { Suspense } from "react";
import { BudgetsView } from "@/components/app/budgets-view";
import { MonthSwitcher, PageHeader } from "@/components/app/shared";
import { GridSkeleton } from "@/components/app/skeletons";
import { getUserContext, resolveMonth, type MonthPageProps } from "@/lib/page-data";
import { getBudgets } from "@/lib/queries";

export const metadata: Metadata = { title: "Budgets · Money Saver" };

async function Content({ searchParams }: MonthPageProps) {
  const month = await resolveMonth(searchParams);
  const user = await getUserContext();
  const budgets = await getBudgets(user.id, month);

  return (
    <>
      <PageHeader title="Budgets" description="Set a monthly limit for each kind of spending.">
        <MonthSwitcher month={month} />
      </PageHeader>
      <BudgetsView budgets={budgets} month={month} currency={user.currency} />
    </>
  );
}

export default function BudgetsPage(props: MonthPageProps) {
  return (
    <Suspense fallback={<GridSkeleton />}>
      <Content {...props} />
    </Suspense>
  );
}
