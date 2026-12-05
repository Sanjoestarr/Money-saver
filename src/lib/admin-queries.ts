import "server-only";
import { io } from "next/cache";
import { db } from "@/lib/db";
import { isOwnerEmail } from "@/lib/owner";

// Owner dashboard data. On purpose this only COUNTS things —
// it never reads anyone's amounts, notes, balances or goal names.

const DAY = 24 * 60 * 60 * 1000;
const SIGNUP_DAYS = 30;

export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  joined: string; // ISO
  lastActive: string | null; // ISO
  loginMethods: string[]; // "Email", "Google"
  transactions: number;
  budgets: number;
  goals: number;
  isOwner: boolean;
};

export type AdminOverview = {
  totals: {
    users: number;
    newThisWeek: number;
    newThisMonth: number;
    activeThisWeek: number;
    transactions: number;
    budgets: number;
    goals: number;
  };
  signups: { day: string; count: number }[]; // last 30 days, oldest first
  users: AdminUserRow[];
};

const methodLabel: Record<string, string> = { credential: "Email", google: "Google" };

export async function getAdminOverview(): Promise<AdminOverview> {
  await io(); // "now" must be read per request
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * DAY);
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const chartStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - (SIGNUP_DAYS - 1)),
  );

  const [users, newThisWeek, newThisMonth, activeSessions, transactions, budgets, goals, recentSignups, rows] =
    await Promise.all([
      db.user.count(),
      db.user.count({ where: { createdAt: { gte: weekAgo } } }),
      db.user.count({ where: { createdAt: { gte: monthStart } } }),
      db.session.findMany({
        where: { updatedAt: { gte: weekAgo } },
        select: { userId: true },
        distinct: ["userId"],
      }),
      db.transaction.count(),
      db.budget.count(),
      db.savingsGoal.count(),
      db.user.findMany({ where: { createdAt: { gte: chartStart } }, select: { createdAt: true } }),
      db.user.findMany({
        orderBy: { createdAt: "desc" },
        take: 1000,
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
          accounts: { select: { providerId: true } },
          sessions: { select: { updatedAt: true }, orderBy: { updatedAt: "desc" }, take: 1 },
          _count: { select: { transactions: true, budgets: true, savingsGoals: true } },
        },
      }),
    ]);

  // Sign-ups per day, filling empty days with 0.
  const perDay = new Map<string, number>();
  for (let i = 0; i < SIGNUP_DAYS; i++) {
    perDay.set(new Date(chartStart.getTime() + i * DAY).toISOString().slice(0, 10), 0);
  }
  for (const u of recentSignups) {
    const key = u.createdAt.toISOString().slice(0, 10);
    if (perDay.has(key)) perDay.set(key, perDay.get(key)! + 1);
  }

  return {
    totals: {
      users,
      newThisWeek,
      newThisMonth,
      activeThisWeek: activeSessions.length,
      transactions,
      budgets,
      goals,
    },
    signups: [...perDay].map(([day, count]) => ({ day, count })),
    users: rows.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      joined: u.createdAt.toISOString(),
      lastActive: u.sessions[0]?.updatedAt.toISOString() ?? null,
      loginMethods: [...new Set(u.accounts.map((a) => methodLabel[a.providerId] ?? a.providerId))],
      transactions: u._count.transactions,
      budgets: u._count.budgets,
      goals: u._count.savingsGoals,
      isOwner: isOwnerEmail(u.email),
    })),
  };
}
