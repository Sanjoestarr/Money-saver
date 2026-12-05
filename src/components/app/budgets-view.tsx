"use client";

import { CopyIcon, PencilIcon, PlusIcon, Trash2Icon, WalletIcon } from "lucide-react";
import { motion } from "motion/react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { EmptyState, MoneyInput, currencySymbol } from "@/components/app/shared";
import { CategoryBadge } from "@/components/category-icon";
import { AnimatedBar, AnimatedNumber } from "@/components/motion";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { copyBudgetsFromMonth, deleteBudget, saveBudget } from "@/lib/actions";
import { formatMoney, monthLabel, shiftMonth } from "@/lib/format";
import type { BudgetDTO } from "@/lib/queries";
import { cn } from "@/lib/utils";

/** Colour of a budget bar: green → amber at 75% → red when over. */
export function budgetTone(spent: number, limit: number) {
  const pct = limit > 0 ? (spent / limit) * 100 : 0;
  if (pct > 100) return { pct, bar: "bg-destructive", text: "text-destructive", label: "Over budget" };
  if (pct >= 75) return { pct, bar: "bg-warning", text: "text-warning", label: "Almost there" };
  return { pct, bar: "bg-primary", text: "text-primary", label: "On track" };
}

export function BudgetsView({
  budgets,
  month,
  currency,
}: {
  budgets: BudgetDTO[];
  month: string;
  currency: string;
}) {
  const [editing, setEditing] = useState<BudgetDTO | null>(null);
  const [pending, startTransition] = useTransition();
  const fmt = (n: number) => formatMoney(n, currency);

  const withLimit = budgets.filter((b) => b.limit !== null);
  const withoutLimit = budgets.filter((b) => b.limit === null);
  const totalLimit = withLimit.reduce((s, b) => s + (b.limit ?? 0), 0);
  const totalSpent = withLimit.reduce((s, b) => s + b.spent, 0);
  const overall = budgetTone(totalSpent, totalLimit);
  const prevMonth = shiftMonth(month, -1);

  function copyLastMonth() {
    startTransition(async () => {
      const res = await copyBudgetsFromMonth(prevMonth, month);
      if (!res.ok) toast.error(res.error);
      else toast.success(`Copied budgets from ${monthLabel(prevMonth)}`);
    });
  }

  return (
    <>
      {withLimit.length > 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border bg-card p-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-sm text-muted-foreground">Total spent of budget</p>
              <p className="text-3xl font-bold tracking-tight">
                <AnimatedNumber value={totalSpent} format={fmt} />
                <span className="text-lg font-medium text-muted-foreground"> / {fmt(totalLimit)}</span>
              </p>
            </div>
            <span className={cn("rounded-full bg-muted px-3 py-1 text-sm font-medium", overall.text)}>
              {totalLimit - totalSpent >= 0
                ? `${fmt(totalLimit - totalSpent)} left`
                : `${fmt(totalSpent - totalLimit)} over`}
            </span>
          </div>
          <div className="mt-4">
            <AnimatedBar percent={overall.pct} className={overall.bar} />
          </div>
        </motion.div>
      ) : (
        <EmptyState
          icon={WalletIcon}
          title="No budgets for this month yet"
          text="Pick a category below and set how much you want to spend at most. We'll warn you when you get close."
        >
          <Button variant="outline" className="rounded-full" onClick={copyLastMonth} disabled={pending}>
            <CopyIcon /> Copy from {monthLabel(prevMonth)}
          </Button>
        </EmptyState>
      )}

      {withLimit.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 font-semibold">Your budgets</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {withLimit.map((b, i) => {
              const tone = budgetTone(b.spent, b.limit!);
              return (
                <motion.button
                  key={b.categoryId}
                  type="button"
                  onClick={() => setEditing(b)}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  whileHover={{ y: -3 }}
                  className="group rounded-3xl border bg-card p-5 text-left transition-shadow hover:shadow-lg hover:shadow-primary/5"
                >
                  <div className="flex items-center gap-3">
                    <CategoryBadge icon={b.category.icon} color={b.category.color} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{b.category.name}</p>
                      <p className={cn("text-xs font-medium", tone.text)}>{tone.label}</p>
                    </div>
                    <PencilIcon className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                  <div className="mt-4 flex items-baseline justify-between text-sm">
                    <span className="font-semibold">{fmt(b.spent)}</span>
                    <span className="text-muted-foreground">of {fmt(b.limit!)}</span>
                  </div>
                  <div className="mt-2">
                    <AnimatedBar percent={tone.pct} className={tone.bar} delay={0.1 + i * 0.04} />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {b.limit! - b.spent >= 0
                      ? `${fmt(b.limit! - b.spent)} left`
                      : `${fmt(b.spent - b.limit!)} over your limit`}
                  </p>
                </motion.button>
              );
            })}
          </div>
        </section>
      )}

      {withoutLimit.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 font-semibold">No budget set</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {withoutLimit.map((b) => (
              <button
                key={b.categoryId}
                type="button"
                onClick={() => setEditing(b)}
                className="flex items-center gap-3 rounded-2xl border border-dashed bg-card/50 px-4 py-3 text-left transition-colors hover:border-primary hover:bg-card"
              >
                <CategoryBadge icon={b.category.icon} color={b.category.color} size="sm" />
                <span className="flex-1 truncate text-sm font-medium">{b.category.name}</span>
                {b.spent > 0 && <span className="text-xs text-muted-foreground">{fmt(b.spent)} spent</span>}
                <PlusIcon className="size-4 text-primary" />
              </button>
            ))}
          </div>
        </section>
      )}

      <BudgetDialog
        budget={editing}
        month={month}
        currency={currency}
        onClose={() => setEditing(null)}
      />
    </>
  );
}

function BudgetDialog({
  budget,
  month,
  currency,
  onClose,
}: {
  budget: BudgetDTO | null;
  month: string;
  currency: string;
  onClose: () => void;
}) {
  return (
    <Dialog open={budget !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="rounded-3xl p-6 sm:max-w-sm">
        {budget && (
          <BudgetForm key={budget.categoryId} budget={budget} month={month} currency={currency} onDone={onClose} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function BudgetForm({
  budget,
  month,
  currency,
  onDone,
}: {
  budget: BudgetDTO;
  month: string;
  currency: string;
  onDone: () => void;
}) {
  const [limit, setLimit] = useState(budget.limit !== null ? String(budget.limit) : "");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!limit || Number(limit) <= 0) return setError("Enter a limit more than 0");
    startTransition(async () => {
      const res = await saveBudget({ categoryId: budget.categoryId, month, limit });
      if (!res.ok) return setError(res.error);
      toast.success(`${budget.category.name} budget saved`);
      onDone();
    });
  }

  function remove() {
    if (!budget.id) return;
    startTransition(async () => {
      const res = await deleteBudget(budget.id!);
      if (!res.ok) return setError(res.error);
      toast.success("Budget removed");
      onDone();
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <DialogHeader>
        <div className="flex items-center gap-3">
          <CategoryBadge icon={budget.category.icon} color={budget.category.color} />
          <div>
            <DialogTitle className="text-xl">{budget.category.name}</DialogTitle>
            <DialogDescription>Monthly limit for {monthLabel(month)}</DialogDescription>
          </div>
        </div>
      </DialogHeader>
      <div className="flex flex-col gap-2">
        <Label htmlFor="budget-limit">Spend at most</Label>
        <MoneyInput
          id="budget-limit"
          value={limit}
          onChange={setLimit}
          currencySymbol={currencySymbol(currency)}
          autoFocus
          large
        />
        <p className="text-xs text-muted-foreground">
          Spent so far this month: {formatMoney(budget.spent, currency)}
        </p>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <DialogFooter className="-mx-6 -mb-6 gap-2 rounded-b-3xl sm:justify-between">
        {budget.id ? (
          <Button type="button" variant="destructive" className="rounded-full" onClick={remove} disabled={pending}>
            <Trash2Icon /> Remove
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" className="h-10 rounded-full px-6" disabled={pending}>
          {pending ? "Saving..." : "Save budget"}
        </Button>
      </DialogFooter>
    </form>
  );
}
