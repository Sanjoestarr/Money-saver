import type { Metadata } from "next";
import { Suspense } from "react";
import { MonthSwitcher, PageHeader } from "@/components/app/shared";
import { TransactionsView } from "@/components/app/transactions-view";
import { ListSkeleton } from "@/components/app/skeletons";
import { getUserContext, resolveMonth, type MonthPageProps } from "@/lib/page-data";
import { getCategories, getTransactions } from "@/lib/queries";

export const metadata: Metadata = { title: "Transactions · Money Saver" };

async function Content({ searchParams }: MonthPageProps) {
  const month = await resolveMonth(searchParams);
  const user = await getUserContext();
  const [transactions, categories] = await Promise.all([
    getTransactions(user.id, month),
    getCategories(user.id),
  ]);

  return (
    <>
      <PageHeader title="Transactions" description="Everything you earned and spent.">
        <MonthSwitcher month={month} />
      </PageHeader>
      <TransactionsView transactions={transactions} categories={categories} currency={user.currency} />
    </>
  );
}

export default function TransactionsPage(props: MonthPageProps) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <Content {...props} />
    </Suspense>
  );
}
