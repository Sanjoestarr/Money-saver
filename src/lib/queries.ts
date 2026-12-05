import "server-only";
import type { CategoryType } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { monthStart, nextMonthStart, shiftMonth } from "@/lib/format";

// Every function here takes the logged-in user's id and only returns their rows.
// Results are plain objects (numbers and strings) so they can be passed to client components.

export type CategoryDTO = {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  type: CategoryType;
  transactionCount: number;
};

export type TransactionDTO = {
  id: string;
  amount: number;
  date: string; // YYYY-MM-DD
  note: string | null;
  categoryId: string;
  category: { name: string; icon: string | null; color: string | null; type: CategoryType };
};

export type BudgetDTO = {
  id: string | null;
  categoryId: string;
  category: { name: string; icon: string | null; color: string | null };
  limit: number | null;
  spent: number;
};

export type GoalDTO = {
  id: string;
  name: string;
  icon: string | null;
  targetAmount: number;
  saved: number;
  deadline: string | null;
  deposits: { id: string; amount: number; date: string; note: string | null }[];
};

const isoDate = (d: Date) => d.toISOString().slice(0, 10);

export async function getCategories(userId: string): Promise<CategoryDTO[]> {
  const rows = await db.category.findMany({
    where: { userId },
    orderBy: [{ type: "asc" }, { name: "asc" }],
    include: { _count: { select: { transactions: true } } },
  });
  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    icon: c.icon,
    color: c.color,
    type: c.type,
    transactionCount: c._count.transactions,
  }));
}

export async function getTransactions(userId: string, month: string): Promise<TransactionDTO[]> {
  const rows = await db.transaction.findMany({
    where: { userId, date: { gte: monthStart(month), lt: nextMonthStart(month) } },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    include: { category: { select: { name: true, icon: true, color: true, type: true } } },
  });
  return rows.map((t) => ({
    id: t.id,
    amount: Number(t.amount),
    date: isoDate(t.date),
    note: t.note,
    categoryId: t.categoryId,
    category: t.category,
  }));
}

/** Income, expense and per-category totals for one month. */
export async function getMonthTotals(userId: string, month: string) {
  const grouped = await db.transaction.groupBy({
    by: ["categoryId"],
    where: { userId, date: { gte: monthStart(month), lt: nextMonthStart(month) } },
    _sum: { amount: true },
  });
  const categories = await db.category.findMany({
    where: { userId, id: { in: grouped.map((g) => g.categoryId) } },
    select: { id: true, name: true, icon: true, color: true, type: true },
  });
  const byId = new Map(categories.map((c) => [c.id, c]));

  let income = 0;
  let expense = 0;
  const expenseByCategory: { categoryId: string; name: string; icon: string | null; color: string | null; total: number }[] = [];

  for (const g of grouped) {
    const cat = byId.get(g.categoryId);
    if (!cat) continue;
    const total = Number(g._sum.amount ?? 0);
    if (cat.type === "INCOME") income += total;
    else {
      expense += total;
      expenseByCategory.push({ categoryId: cat.id, name: cat.name, icon: cat.icon, color: cat.color, total });
    }
  }
  expenseByCategory.sort((a, b) => b.total - a.total);
  return { income, expense, net: income - expense, expenseByCategory };
}

/** Income vs expense for the last `count` months, oldest first. */
export async function getMonthlyTrend(userId: string, month: string, count = 6) {
  const first = shiftMonth(month, -(count - 1));
  const rows = await db.transaction.findMany({
    where: { userId, date: { gte: monthStart(first), lt: nextMonthStart(month) } },
    select: { amount: true, date: true, category: { select: { type: true } } },
  });
  const months = Array.from({ length: count }, (_, i) => shiftMonth(first, i));
  const totals = new Map(months.map((m) => [m, { income: 0, expense: 0 }]));
  for (const r of rows) {
    const key = isoDate(r.date).slice(0, 7);
    const t = totals.get(key);
    if (!t) continue;
    if (r.category.type === "INCOME") t.income += Number(r.amount);
    else t.expense += Number(r.amount);
  }
  return months.map((m) => ({ month: m, ...totals.get(m)! }));
}

/** Every expense category with its budget (if any) and what was spent this month. */
export async function getBudgets(userId: string, month: string): Promise<BudgetDTO[]> {
  const [categories, budgets, totals] = await Promise.all([
    db.category.findMany({
      where: { userId, type: "EXPENSE" },
      orderBy: { name: "asc" },
      select: { id: true, name: true, icon: true, color: true },
    }),
    db.budget.findMany({ where: { userId, month: monthStart(month) } }),
    getMonthTotals(userId, month),
  ]);
  const budgetByCat = new Map(budgets.map((b) => [b.categoryId, b]));
  const spentByCat = new Map(totals.expenseByCategory.map((e) => [e.categoryId, e.total]));

  return categories.map((c) => {
    const b = budgetByCat.get(c.id);
    return {
      id: b?.id ?? null,
      categoryId: c.id,
      category: { name: c.name, icon: c.icon, color: c.color },
      limit: b ? Number(b.limit) : null,
      spent: spentByCat.get(c.id) ?? 0,
    };
  });
}

export async function getGoals(userId: string): Promise<GoalDTO[]> {
  const goals = await db.savingsGoal.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    include: { deposits: { orderBy: [{ date: "desc" }, { createdAt: "desc" }] } },
  });
  return goals.map((g) => ({
    id: g.id,
    name: g.name,
    icon: g.icon,
    targetAmount: Number(g.targetAmount),
    saved: g.deposits.reduce((sum, d) => sum + Number(d.amount), 0),
    deadline: g.deadline ? isoDate(g.deadline) : null,
    deposits: g.deposits.map((d) => ({
      id: d.id,
      amount: Number(d.amount),
      date: isoDate(d.date),
      note: d.note,
    })),
  }));
}

export async function getRecentTransactions(userId: string, take = 5): Promise<TransactionDTO[]> {
  const rows = await db.transaction.findMany({
    where: { userId },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    take,
    include: { category: { select: { name: true, icon: true, color: true, type: true } } },
  });
  return rows.map((t) => ({
    id: t.id,
    amount: Number(t.amount),
    date: isoDate(t.date),
    note: t.note,
    categoryId: t.categoryId,
    category: t.category,
  }));
}

/** Makes sure older accounts (created before default categories existed) have some. */
export async function ensureCategories(userId: string) {
  const count = await db.category.count({ where: { userId } });
  if (count > 0) return;
  const { DEFAULT_CATEGORIES } = await import("@/lib/categories");
  await db.category.createMany({
    data: DEFAULT_CATEGORIES.map((c) => ({ ...c, userId })),
    skipDuplicates: true,
  });
}
