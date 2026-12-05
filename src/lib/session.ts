import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/** Returns the logged-in session, or null. */
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

/**
 * Returns the logged-in user, or sends them to /login.
 * Every server page and action that touches money data must call this
 * and filter by user.id — that is what keeps users' data separate.
 */
export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/login");
  return session.user;
}
