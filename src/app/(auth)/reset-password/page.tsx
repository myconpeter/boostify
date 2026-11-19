import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const metadata: Metadata = { title: "Reset password" };

export default function ResetPasswordPage() {
  return (
    <div className="rounded-2xl border border-hairline bg-surface-raised p-6 sm:p-8">
      <h2 className="text-2xl font-semibold tracking-tight">Reset password</h2>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Enter your email and we will send you a link to set a new password.
      </p>

      <form className="mt-6 space-y-4">
        <div>
          <Label htmlFor="email" className="mb-1.5">
            Email
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            placeholder="you@example.com"
            className="h-11 rounded-xl"
          />
        </div>

        <Button
          type="submit"
          className="h-11 w-full rounded-xl bg-brand font-semibold text-brand-foreground hover:bg-brand/90"
        >
          Send reset link
        </Button>
      </form>

      <p className="mt-4 rounded-lg bg-accent px-3 py-2 text-xs text-muted-foreground">
        Email delivery is not wired up yet. Connect a mail provider
        (Resend, Postmark, SES) and this form will send a real token.
      </p>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link href="/login" className="font-medium text-foreground underline">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
