import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/**
 * Resolve the signed-in user or redirect to login.
 *
 * Route groups redirect in their layout, but Next renders layouts and
 * pages concurrently, so a page must not assume a session exists. Using
 * a non-null assertion here throws before the redirect lands.
 */
export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return session.user;
}
