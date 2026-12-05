import "server-only";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

/**
 * Who counts as the site owner comes from the OWNER_EMAILS setting
 * (set in Vercel → Settings → Environment Variables). Several emails can be
 * separated with commas. If it is empty, nobody can open the owner area.
 */
function ownerEmails() {
  return (process.env.OWNER_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isOwnerEmail(email: string | null | undefined) {
  if (!email) return false;
  return ownerEmails().includes(email.trim().toLowerCase());
}

/**
 * Every owner page and owner action must call this.
 * Not logged in → login page. Logged in but not the owner → their own dashboard.
 */
export async function requireOwner() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!isOwnerEmail(session.user.email)) redirect("/dashboard");
  return session.user;
}
