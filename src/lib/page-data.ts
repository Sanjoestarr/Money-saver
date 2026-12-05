import "server-only";
import { io } from "next/cache";
import { db } from "@/lib/db";
import { currentMonth, isValidMonth } from "@/lib/format";
import { ensureCategories } from "@/lib/queries";
import { requireUser } from "@/lib/session";

/** Logged-in user plus their currency, for server pages. */
export async function getUserContext() {
  const sessionUser = await requireUser();
  const user = await db.user.findUniqueOrThrow({
    where: { id: sessionUser.id },
    select: { id: true, name: true, email: true, currency: true, image: true },
  });
  await ensureCategories(user.id);
  return user;
}

/** Reads ?month=YYYY-MM, falling back to the current month. */
export async function resolveMonth(searchParams: Promise<Record<string, string | string[] | undefined>>) {
  const { month } = await searchParams;
  if (isValidMonth(month)) return month;
  await io(); // "today" must be read per request, not baked in at build time
  return currentMonth();
}

export type MonthPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
