"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { CATEGORY_COLORS, CATEGORY_ICONS } from "@/lib/categories";
import { db } from "@/lib/db";
import { isSupportedCurrency, monthStart } from "@/lib/format";
import { requireUser } from "@/lib/session";

// Every action: 1) checks who is logged in, 2) validates the input,
// 3) only reads/writes rows that belong to that user, 4) refreshes the page.

export type ActionResult = { ok: true } | { ok: false; error: string };

const money = z.coerce
  .number({ error: "Enter an amount" })
  .positive("Amount must be more than 0")
  .max(1_000_000_000, "That amount is too large")
  .transform((n) => Math.round(n * 100) / 100);

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a valid date")
  .refine((s) => !Number.isNaN(Date.parse(`${s}T00:00:00Z`)), "Pick a valid date");

const id = z.string().min(1).max(64);
const note = z.string().trim().max(200, "Keep the note under 200 characters").optional().nullable();

function firstError(error: z.ZodError) {
  return error.issues[0]?.message ?? "Please check your input";
}

function fail(error: unknown): ActionResult {
  console.error(error);
  return { ok: false, error: "Something went wrong. Please try again." };
}

const toDate = (s: string) => new Date(`${s}T00:00:00Z`);

// ---------- Transactions ----------

const transactionSchema = z.object({
  amount: money,
  categoryId: id,
  date: isoDate,
  note,
});

export async function saveTransaction(
  input: z.input<typeof transactionSchema> & { id?: string },
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = transactionSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const { amount, categoryId, date, note } = parsed.data;

  try {
    const category = await db.category.findFirst({ where: { id: categoryId, userId: user.id } });
    if (!category) return { ok: false, error: "Pick a category" };

    const data = { amount, categoryId, date: toDate(date), note: note || null };
    if (input.id) {
      const { count } = await db.transaction.updateMany({
        where: { id: input.id, userId: user.id },
        data,
      });
      if (count === 0) return { ok: false, error: "That transaction no longer exists" };
    } else {
      await db.transaction.create({ data: { ...data, userId: user.id } });
    }
  } catch (e) {
    return fail(e);
  }
  refresh();
  return { ok: true };
}

export async function deleteTransaction(transactionId: string): Promise<ActionResult> {
  const user = await requireUser();
  try {
    await db.transaction.deleteMany({ where: { id: transactionId, userId: user.id } });
  } catch (e) {
    return fail(e);
  }
  refresh();
  return { ok: true };
}

// ---------- Categories ----------

const categorySchema = z.object({
  name: z.string().trim().min(1, "Enter a name").max(40, "Keep the name under 40 characters"),
  icon: z.enum(CATEGORY_ICONS),
  color: z.enum(CATEGORY_COLORS),
  type: z.enum(["INCOME", "EXPENSE"]),
});

export async function saveCategory(
  input: z.input<typeof categorySchema> & { id?: string },
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };

  try {
    if (input.id) {
      const { count } = await db.category.updateMany({
        where: { id: input.id, userId: user.id },
        // type can't change once created, so old transactions stay correct
        data: { name: parsed.data.name, icon: parsed.data.icon, color: parsed.data.color },
      });
      if (count === 0) return { ok: false, error: "That category no longer exists" };
    } else {
      await db.category.create({ data: { ...parsed.data, userId: user.id } });
    }
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return { ok: false, error: "You already have a category with that name" };
    }
    return fail(e);
  }
  refresh();
  return { ok: true };
}

export async function deleteCategory(categoryId: string): Promise<ActionResult> {
  const user = await requireUser();
  try {
    const used = await db.transaction.count({ where: { categoryId, userId: user.id } });
    if (used > 0) {
      return {
        ok: false,
        error: `This category has ${used} transaction${used === 1 ? "" : "s"}. Move or delete them first.`,
      };
    }
    await db.category.deleteMany({ where: { id: categoryId, userId: user.id } });
  } catch (e) {
    return fail(e);
  }
  refresh();
  return { ok: true };
}

// ---------- Budgets ----------

const budgetSchema = z.object({
  categoryId: id,
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  limit: money,
});

export async function saveBudget(input: z.input<typeof budgetSchema>): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = budgetSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const { categoryId, month, limit } = parsed.data;

  try {
    const category = await db.category.findFirst({
      where: { id: categoryId, userId: user.id, type: "EXPENSE" },
    });
    if (!category) return { ok: false, error: "Pick an expense category" };

    const m = monthStart(month);
    await db.budget.upsert({
      where: { userId_categoryId_month: { userId: user.id, categoryId, month: m } },
      create: { userId: user.id, categoryId, month: m, limit },
      update: { limit },
    });
  } catch (e) {
    return fail(e);
  }
  refresh();
  return { ok: true };
}

export async function deleteBudget(budgetId: string): Promise<ActionResult> {
  const user = await requireUser();
  try {
    await db.budget.deleteMany({ where: { id: budgetId, userId: user.id } });
  } catch (e) {
    return fail(e);
  }
  refresh();
  return { ok: true };
}

/** Copies last month's budget limits into this month (skips ones already set). */
export async function copyBudgetsFromMonth(fromMonth: string, toMonth: string): Promise<ActionResult> {
  const user = await requireUser();
  const valid = /^\d{4}-(0[1-9]|1[0-2])$/;
  if (!valid.test(fromMonth) || !valid.test(toMonth)) return { ok: false, error: "Invalid month" };

  try {
    const previous = await db.budget.findMany({ where: { userId: user.id, month: monthStart(fromMonth) } });
    if (previous.length === 0) return { ok: false, error: "No budgets found in the previous month" };
    await db.budget.createMany({
      data: previous.map((b) => ({
        userId: user.id,
        categoryId: b.categoryId,
        month: monthStart(toMonth),
        limit: b.limit,
      })),
      skipDuplicates: true,
    });
  } catch (e) {
    return fail(e);
  }
  refresh();
  return { ok: true };
}

// ---------- Savings goals ----------

const goalSchema = z.object({
  name: z.string().trim().min(1, "Enter a name").max(60, "Keep the name under 60 characters"),
  targetAmount: money,
  deadline: isoDate.optional().nullable().or(z.literal("")),
  icon: z.enum(CATEGORY_ICONS),
});

export async function saveGoal(
  input: z.input<typeof goalSchema> & { id?: string },
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = goalSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const { name, targetAmount, deadline, icon } = parsed.data;
  const data = { name, targetAmount, icon, deadline: deadline ? toDate(deadline) : null };

  try {
    if (input.id) {
      const { count } = await db.savingsGoal.updateMany({ where: { id: input.id, userId: user.id }, data });
      if (count === 0) return { ok: false, error: "That goal no longer exists" };
    } else {
      await db.savingsGoal.create({ data: { ...data, userId: user.id } });
    }
  } catch (e) {
    return fail(e);
  }
  refresh();
  return { ok: true };
}

export async function deleteGoal(goalId: string): Promise<ActionResult> {
  const user = await requireUser();
  try {
    await db.savingsGoal.deleteMany({ where: { id: goalId, userId: user.id } });
  } catch (e) {
    return fail(e);
  }
  refresh();
  return { ok: true };
}

const depositSchema = z.object({
  goalId: id,
  amount: money,
  kind: z.enum(["deposit", "withdraw"]),
  date: isoDate,
  note,
});

export async function addGoalDeposit(input: z.input<typeof depositSchema>): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = depositSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  const { goalId, amount, kind, date, note } = parsed.data;

  try {
    const goal = await db.savingsGoal.findFirst({
      where: { id: goalId, userId: user.id },
      include: { deposits: { select: { amount: true } } },
    });
    if (!goal) return { ok: false, error: "That goal no longer exists" };

    if (kind === "withdraw") {
      const saved = goal.deposits.reduce((s, d) => s + Number(d.amount), 0);
      if (amount > saved + 1e-9) return { ok: false, error: "You can't take out more than you've saved" };
    }
    await db.goalDeposit.create({
      data: {
        goalId,
        amount: kind === "withdraw" ? -amount : amount,
        date: toDate(date),
        note: note || null,
      },
    });
  } catch (e) {
    return fail(e);
  }
  refresh();
  return { ok: true };
}

export async function deleteGoalDeposit(depositId: string): Promise<ActionResult> {
  const user = await requireUser();
  try {
    // The deposit's goal must belong to this user.
    await db.goalDeposit.deleteMany({ where: { id: depositId, goal: { userId: user.id } } });
  } catch (e) {
    return fail(e);
  }
  refresh();
  return { ok: true };
}

// ---------- Settings ----------

const profileSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(60, "Keep your name under 60 characters"),
  currency: z.string().refine(isSupportedCurrency, "Pick a currency from the list"),
});

export async function updateProfile(input: z.input<typeof profileSchema>): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstError(parsed.error) };
  try {
    await db.user.update({ where: { id: user.id }, data: parsed.data });
  } catch (e) {
    return fail(e);
  }
  refresh();
  return { ok: true };
}
