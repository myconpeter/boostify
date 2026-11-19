import { signOut } from "@/lib/auth";

/** Ends the session of a disabled account, then shows the login notice. */
export async function GET() {
  await signOut({ redirectTo: "/login?disabled=1" });
}
