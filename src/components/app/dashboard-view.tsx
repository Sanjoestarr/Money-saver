"use client";

import {
  ArrowDownRightIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  PiggyBankIcon,
  PlusIcon,
  SparklesIcon,
} from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis } from "recharts";
import { budgetTone } from "@/components/app/budgets-view";
import { ProgressRing } from "@/components/app/goals-view";
import { EmptyState } from "@/components/app/shared";
import { TransactionDialog, type CategoryWithType } from "@/components/app/transaction-dialog";
import { CategoryBadge, CategoryIcon } from "@/components/category-icon";
import { AnimatedBar, AnimatedNumber, Stagger, StaggerItem } from "@/components/motion";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { dateLabel, formatMoney, monthStart } from "@/lib/format";
import type { BudgetDTO, GoalDTO, TransactionDTO } from "@/lib/queries";
import { cn } from "@/lib/utils";

type Totals = {
  income: number;
  expense: number;
  net: number;
  expenseByCategory: { categoryId: string; name: string; icon: string | null; color: string | null; total: number }[];
};

export type DashboardData = {
  firstName: string;
  currency: string;
  monthLabel: string;
  totals: Totals;
  previous: { income: number; expense: number };
  trend: { month: string; income: number; expense: number }[];
  budgets: BudgetDTO[];
  goals: GoalDTO[];
  recent: TransactionDTO[];
  categories: CategoryWithType[];
};

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function Card({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("rounded-3xl border bg-card p-5 sm:p-6", className)} {...props} />;
}

function CardTitle({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="font-semibold">{title}</h2>
      {href && (
        <Link href={href} className="group flex items-center gap-1 text-sm text-primary">
          See all <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

function change(current: number, previous: number) {
  if (previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

export function DashboardView({ data }: { data: DashboardData }) {
  const [open, setOpen] = useState(false);
  const { totals, currency } = data;
  const fmt = (n: number) => formatMoney(n, currency);
  const savingsRate = totals.income > 0 ? (totals.net / totals.income) * 100 : 0;
  const hasAnyData = data.recent.length > 0;

  const spendChange = change(totals.expense, data.previous.expense);

  const pieConfig = Object.fromEntries(
    totals.expenseByCategory.map((c) => [c.categoryId, { label: c.name, color: c.color ?? "#64748b" }]),
  ) satisfies ChartConfig;

  const trendConfig = {
    income: { label: "Income", color: "var(--income)" },
    expense: { label: "Spent", color: "var(--expense)" },
  } satisfies ChartConfig;

  const trendData = data.trend.map((t) => ({
    ...t,
    label: monthStart(t.month).toLocaleDateString("en", { month: "short", timeZone: "UTC" }),
  }));

  const budgets = data.budgets
    .filter((b) => b.limit !== null)
    .sort((a, b) => b.spent / b.limit! - a.spent / a.limit!)
    .slice(0, 4);

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between md:mb-8">
        <div>
          <p className="text-sm text-muted-foreground">{data.monthLabel}</p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {greeting()}, {data.firstName} <span className="inline-block origin-[70%_70%] animate-[wave_2s_ease-in-out_1]">👋</span>
          </h1>
        </div>
        <Button onClick={() => setOpen(true)} className="h-10 rounded-full px-5 shadow-lg shadow-primary/20">
          <PlusIcon /> Add transaction
        </Button>
      </div>

      {!hasAnyData ? (
        <EmptyState
          icon={SparklesIcon}
          title="Welcome to Money Saver!"
          text="Start by adding something you spent today, or your latest salary. Your dashboard fills up as you go."
        >
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button onClick={() => setOpen(true)} className="rounded-full px-5">
              <PlusIcon /> Add first transaction
            </Button>
            <Link
              href="/goals"
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-full border px-5 text-sm font-medium transition-colors hover:bg-muted"
            >
              <PiggyBankIcon className="size-4" /> Create a savings goal
            </Link>
          </div>
        </EmptyState>
      ) : (
        <Stagger className="grid gap-4" step={0.07}>
          {/* Summary */}
          <div className="grid gap-4 sm:grid-cols-3">
            <StaggerItem>
              <Card className="relative overflow-hidden bg-primary text-primary-foreground">
                <PiggyBankIcon className="absolute -right-4 -bottom-4 size-28 opacity-15" />
                <p className="text-sm opacity-90">Saved this month</p>
                <AnimatedNumber value={totals.net} format={fmt} className="mt-1 block text-3xl font-bold tracking-tight" />
                <p className="mt-2 text-sm opacity-90">
                  {totals.income > 0 ? `${Math.round(savingsRate)}% of your income` : "Add income to see your savings rate"}
                </p>
              </Card>
            </StaggerItem>
            <StaggerItem>
              <Card>
                <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <span className="flex size-6 items-center justify-center rounded-full bg-income/15 text-income">
                    <ArrowDownRightIcon className="size-3.5" />
                  </span>
                  Income
                </p>
                <AnimatedNumber value={totals.income} format={fmt} className="mt-1 block text-3xl font-bold tracking-tight" />
              </Card>
            </StaggerItem>
            <StaggerItem>
              <Card>
                <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <span className="flex size-6 items-center justify-center rounded-full bg-expense/15 text-expense">
                    <ArrowUpRightIcon className="size-3.5" />
                  </span>
                  Spent
                </p>
                <AnimatedNumber value={totals.expense} format={fmt} className="mt-1 block text-3xl font-bold tracking-tight" />
                {spendChange !== null && (
                  <p className={cn("mt-2 text-sm", spendChange > 0 ? "text-expense" : "text-income")}>
                    {spendChange > 0 ? "▲" : "▼"} {Math.abs(Math.round(spendChange))}% vs last month
                  </p>
                )}
              </Card>
            </StaggerItem>
          </div>

          {/* Charts */}
          <div className="grid gap-4 lg:grid-cols-2">
            <StaggerItem>
              <Card className="h-full">
                <CardTitle title="Where your money went" href="/transactions" />
                {totals.expenseByCategory.length === 0 ? (
                  <p className="py-16 text-center text-sm text-muted-foreground">No spending this month yet.</p>
                ) : (
                  <div className="flex flex-col items-center gap-6 sm:flex-row">
                    <div className="relative size-48 shrink-0">
                      <ChartContainer config={pieConfig} className="aspect-square size-48">
                        <PieChart>
                          <ChartTooltip
                            content={
                              <ChartTooltipContent
                                hideLabel
                                nameKey="categoryId"
                                formatter={(value, _name, item) => (
                                  <span className="flex w-full justify-between gap-3">
                                    <span>{item.payload.name}</span>
                                    <span className="font-semibold">{fmt(Number(value))}</span>
                                  </span>
                                )}
                              />
                            }
                          />
                          <Pie
                            data={totals.expenseByCategory}
                            dataKey="total"
                            nameKey="categoryId"
                            innerRadius={58}
                            outerRadius={90}
                            paddingAngle={2}
                            cornerRadius={6}
                            strokeWidth={0}
                            animationDuration={900}
                          >
                            {totals.expenseByCategory.map((c) => (
                              <Cell key={c.categoryId} fill={c.color ?? "#64748b"} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ChartContainer>
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-xs text-muted-foreground">Total</span>
                        <span className="font-bold">{fmt(totals.expense)}</span>
                      </div>
                    </div>
                    <ul className="w-full space-y-2.5">
                      {totals.expenseByCategory.slice(0, 5).map((c) => {
                        return (
                          <li key={c.categoryId} className="flex items-center gap-2 text-sm">
                            <span className="size-2.5 rounded-full" style={{ backgroundColor: c.color ?? "#64748b" }} />
                            <CategoryIcon name={c.icon} className="size-4 text-muted-foreground" />
                            <span className="flex-1 truncate">{c.name}</span>
                            <span className="font-medium tabular-nums">{fmt(c.total)}</span>
                            <span className="w-10 text-right text-xs text-muted-foreground">
                              {Math.round((c.total / totals.expense) * 100)}%
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </Card>
            </StaggerItem>
            <StaggerItem>
              <Card className="h-full">
                <CardTitle title="Last 6 months" />
                <ChartContainer config={trendConfig} className="aspect-auto h-60 w-full">
                  <BarChart data={trendData} barGap={4}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                    <ChartTooltip
                      cursor={false}
                      content={
                        <ChartTooltipContent
                          formatter={(value, name) => (
                            <span className="flex w-full justify-between gap-3">
                              <span>{name === "income" ? "Income" : "Spent"}</span>
                              <span className="font-semibold">{fmt(Number(value))}</span>
                            </span>
                          )}
                        />
                      }
                    />
                    <Bar dataKey="income" fill="var(--color-income)" radius={[6, 6, 2, 2]} animationDuration={900} />
                    <Bar dataKey="expense" fill="var(--color-expense)" radius={[6, 6, 2, 2]} animationDuration={900} />
                  </BarChart>
                </ChartContainer>
                <div className="mt-2 flex justify-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-income" /> Income</span>
                  <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-expense" /> Spent</span>
                </div>
              </Card>
            </StaggerItem>
          </div>

          {/* Budgets + goals */}
          <div className="grid gap-4 lg:grid-cols-2">
            <StaggerItem>
              <Card className="h-full">
                <CardTitle title="Budgets" href="/budgets" />
                {budgets.length === 0 ? (
                  <div className="py-8 text-center text-sm text-muted-foreground">
                    No budgets this month.{" "}
                    <Link href="/budgets" className="font-medium text-primary">Set one up</Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {budgets.map((b, i) => {
                      const tone = budgetTone(b.spent, b.limit!);
                      return (
                        <div key={b.categoryId}>
                          <div className="mb-1.5 flex items-center gap-2 text-sm">
                            <CategoryBadge icon={b.category.icon} color={b.category.color} size="sm" />
                            <span className="flex-1 truncate font-medium">{b.category.name}</span>
                            <span className={cn("text-xs font-medium", tone.text)}>
                              {fmt(b.spent)} / {fmt(b.limit!)}
                            </span>
                          </div>
                          <AnimatedBar percent={tone.pct} className={tone.bar} delay={0.3 + i * 0.08} />
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </StaggerItem>
            <StaggerItem>
              <Card className="h-full">
                <CardTitle title="Savings goals" href="/goals" />
                {data.goals.length === 0 ? (
                  <div className="py-8 text-center text-sm text-muted-foreground">
                    No goals yet.{" "}
                    <Link href="/goals" className="font-medium text-primary">Create one</Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {data.goals.slice(0, 3).map((g) => {
                      const pct = g.targetAmount > 0 ? (g.saved / g.targetAmount) * 100 : 0;
                      return (
                        <Link
                          key={g.id}
                          href="/goals"
                          className="flex flex-col items-center gap-2 rounded-2xl p-2 text-center transition-colors hover:bg-muted"
                        >
                          <ProgressRing percent={pct} size={76} stroke={8} done={pct >= 100}>
                            <span className="text-sm font-bold">{Math.floor(pct)}%</span>
                          </ProgressRing>
                          <span className="w-full truncate text-sm font-medium">{g.name}</span>
                          <span className="text-xs text-muted-foreground">{fmt(g.saved)}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </Card>
            </StaggerItem>
          </div>

          {/* Recent */}
          <StaggerItem>
            <Card>
              <CardTitle title="Recent activity" href="/transactions" />
              <ul className="divide-y">
                {data.recent.map((t, i) => (
                  <motion.li
                    key={t.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + i * 0.05 }}
                    className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <CategoryBadge icon={t.category.icon} color={t.category.color} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{t.note || t.category.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {t.category.name} · {dateLabel(t.date)}
                      </p>
                    </div>
                    <span className={cn("font-semibold tabular-nums", t.category.type === "INCOME" && "text-income")}>
                      {t.category.type === "INCOME" ? "+" : "-"}
                      {fmt(t.amount)}
                    </span>
                  </motion.li>
                ))}
              </ul>
            </Card>
          </StaggerItem>
        </Stagger>
      )}

      <TransactionDialog open={open} onOpenChange={setOpen} categories={data.categories} currency={currency} />
    </>
  );
}
