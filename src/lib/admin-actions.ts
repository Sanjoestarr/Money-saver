"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/lib/actions";
import { db } from "@/lib/db";
import { isOwnerEmail, requireOwner } from "@/lib/owner";

/** Owner only: permanently removes a user and everything they saved. */
export async function deleteUserAsOwner(userId: string): Promise<ActionResult> {
  const owner = await requireOwner();
  const parsed = z.string().min(1).max(64).safeParse(userId);
  if (!parsed.success) return { ok: false, error: "Unknown user" };
  if (parsed.data === owner.id) return { ok: false, error: "You can't delete your own owner account here" };

  try {
    const target = await db.user.findUnique({ where: { id: parsed.data }, select: { email: true } });
    if (!target) return { ok: false, error: "That user no longer exists" };
    if (isOwnerEmail(target.email)) return { ok: false, error: "Owner accounts can't be deleted here" };

    // Transactions block category deletion, so remove them first.
    await db.$transaction([
      db.transaction.deleteMany({ where: { userId: parsed.data } }),
      db.user.delete({ where: { id: parsed.data } }),
    ]);
  } catch (e) {
    console.error(e);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
  refresh();
  return { ok: true };
}
