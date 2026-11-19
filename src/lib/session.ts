import "server-only";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";

import { auth } from "@/lib/auth";
import { db } from "@/db";
import { users } from "@/db/schema";

/**
 * Resolve the signed-in user or redirect to login.
 *
 * Route groups redirect in their layout, but Next renders layouts and
 * pages concurrently, so a page must not assume a session exists. The
 * database is checked too, so a disabled account loses access at once
 * even though its session token is still valid.
 */
export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const [row] = await db
    .select({ disabledAt: users.disabledAt, isAdmin: users.isAdmin })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);
  if (!row || row.disabledAt) redirect("/account-disabled");
  return { ...session.user, isAdmin: row.isAdmin };
}

/** Same as requireUser, for server actions: returns null instead of redirecting. */
export async function currentActiveUser() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const [row] = await db
    .select({ id: users.id, disabledAt: users.disabledAt, isAdmin: users.isAdmin, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.id, session.user.id))
    .limit(1);
  if (!row || row.disabledAt) return null;
  return row;
}

/** Admin-only pages: non-admins get a 404 so the area isn't advertised. */
export async function requireAdmin() {
  const user = await requireUser();
  if (!user.isAdmin) {
    const { notFound } = await import("next/navigation");
    notFound();
  }
  return user;
}
