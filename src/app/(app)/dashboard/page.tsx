import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";
import { DashboardView } from "@/components/app/dashboard-view";
import { DashboardSkeleton } from "@/components/app/skeletons";
import { currentMonth, monthLabel, shiftMonth } from "@/lib/format";
import { getUserContext } from "@/lib/page-data";
import {
  getBudgets,
  getCategories,
  getGoals,
  getMonthTotals,
  getMonthlyTrend,
  getRecentTransactions,
} from "@/lib/queries";

export const metadata: Metadata = { title: "Dashboard · Money Saver" };

async function Content() {
  const user = await getUserContext();
  await io(); // read "today" per request
  const month = currentMonth();
  const [totals, previous, trend, budgets, goals, recent, categories] = await Promise.all([
    getMonthTotals(user.id, month),
    getMonthTotals(user.id, shiftMonth(month, -1)),
    getMonthlyTrend(user.id, month, 6),
    getBudgets(user.id, month),
    getGoals(user.id),
    getRecentTransactions(user.id, 6),
    getCategories(user.id),
  ]);

  return (
    <DashboardView
      data={{
        firstName: user.name.split(" ")[0] || "there",
        currency: user.currency,
        monthLabel: monthLabel(month),
        totals,
        previous: { income: previous.income, expense: previous.expense },
        trend,
        budgets,
        goals,
        recent,
        categories,
      }}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Content />
    </Suspense>
  );
}
