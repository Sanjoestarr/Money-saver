"use client";

import { PlusIcon, ReceiptIcon, SearchIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { EmptyState, Segmented } from "@/components/app/shared";
import {
  TransactionDialog,
  type CategoryWithType,
  type EditableTransaction,
} from "@/components/app/transaction-dialog";
import { CategoryBadge } from "@/components/category-icon";
import { AnimatedNumber } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatMoney } from "@/lib/format";
import type { TransactionDTO } from "@/lib/queries";
import { cn } from "@/lib/utils";

type Filter = "ALL" | "EXPENSE" | "INCOME";

function dayHeading(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (same(d, today)) return "Today";
  if (same(d, yesterday)) return "Yesterday";
  return d.toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long" });
}

export function TransactionsView({
  transactions,
  categories,
  currency,
}: {
  transactions: TransactionDTO[];
  categories: CategoryWithType[];
  currency: string;
}) {
  const [filter, setFilter] = useState<Filter>("ALL");
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<EditableTransaction | null>(null);
  const fmt = (n: number) => formatMoney(n, currency);

  const income = transactions.filter((t) => t.category.type === "INCOME").reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter((t) => t.category.type === "EXPENSE").reduce((s, t) => s + t.amount, 0);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const visible = transactions.filter(
      (t) =>
        (filter === "ALL" || t.category.type === filter) &&
        (!q || t.category.name.toLowerCase().includes(q) || (t.note ?? "").toLowerCase().includes(q)),
    );
    const map = new Map<string, TransactionDTO[]>();
    for (const t of visible) map.set(t.date, [...(map.get(t.date) ?? []), t]);
    return [...map.entries()];
  }, [transactions, filter, query]);

  function openNew() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(t: TransactionDTO) {
    setEditing({
      id: t.id,
      amount: t.amount,
      date: t.date,
      note: t.note,
      categoryId: t.categoryId,
      type: t.category.type,
    });
    setDialogOpen(true);
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Income", value: income, className: "text-income" },
          { label: "Spent", value: expense, className: "text-expense" },
          { label: "Left over", value: income - expense, className: income - expense >= 0 ? "" : "text-destructive" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border bg-card p-3 sm:p-4">
            <p className="text-xs text-muted-foreground sm:text-sm">{s.label}</p>
            <AnimatedNumber
              value={s.value}
              format={fmt}
              className={cn("block truncate text-base font-bold sm:text-xl", s.className)}
            />
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Segmented
          value={filter}
          onChange={setFilter}
          options={[
            { value: "ALL", label: "All" },
            { value: "EXPENSE", label: "Expenses" },
            { value: "INCOME", label: "Income" },
          ]}
          className="sm:w-80"
        />
        <div className="flex gap-2">
          <div className="relative flex-1 sm:w-56">
            <SearchIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="h-9 rounded-full pl-9"
              aria-label="Search transactions"
            />
          </div>
          <Button onClick={openNew} className="h-9 rounded-full px-4">
            <PlusIcon /> Add
          </Button>
        </div>
      </div>

      <div className="mt-6">
        {transactions.length === 0 ? (
          <EmptyState
            icon={ReceiptIcon}
            title="No transactions this month"
            text="Add what you spend and earn to see where your money goes."
          >
            <Button onClick={openNew} className="rounded-full px-5">
              <PlusIcon /> Add your first one
            </Button>
          </EmptyState>
        ) : groups.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">Nothing matches your search.</p>
        ) : (
          <div className="flex flex-col gap-6">
            <AnimatePresence initial={false}>
              {groups.map(([date, items]) => {
                const dayTotal = items.reduce(
                  (s, t) => s + (t.category.type === "INCOME" ? t.amount : -t.amount),
                  0,
                );
                return (
                  <motion.section
                    key={date}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    <div className="mb-2 flex items-center justify-between px-1 text-sm">
                      <h2 className="font-medium text-muted-foreground">{dayHeading(date)}</h2>
                      <span className="text-muted-foreground">
                        {dayTotal >= 0 ? "+" : "-"}
                        {fmt(Math.abs(dayTotal))}
                      </span>
                    </div>
                    <ul className="overflow-hidden rounded-2xl border bg-card">
                      <AnimatePresence initial={false}>
                        {items.map((t) => (
                          <motion.li
                            key={t.id}
                            layout
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.25 }}
                            className="border-b last:border-b-0"
                          >
                            <button
                              type="button"
                              onClick={() => openEdit(t)}
                              className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/60"
                            >
                              <CategoryBadge icon={t.category.icon} color={t.category.color} />
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-medium">{t.note || t.category.name}</p>
                                <p className="truncate text-xs text-muted-foreground">{t.category.name}</p>
                              </div>
                              <span
                                className={cn(
                                  "font-semibold tabular-nums",
                                  t.category.type === "INCOME" && "text-income",
                                )}
                              >
                                {t.category.type === "INCOME" ? "+" : "-"}
                                {fmt(t.amount)}
                              </span>
                            </button>
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                  </motion.section>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Floating add button on phones */}
      <motion.button
        type="button"
        onClick={openNew}
        aria-label="Add transaction"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileTap={{ scale: 0.9 }}
        className="fixed right-5 bottom-24 z-30 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl shadow-primary/30 md:hidden"
      >
        <PlusIcon className="size-6" />
      </motion.button>

      <TransactionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        categories={categories}
        currency={currency}
        transaction={editing}
      />
    </>
  );
}
