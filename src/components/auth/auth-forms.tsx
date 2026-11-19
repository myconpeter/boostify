"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  loginAction,
  registerAction,
  googleSignInAction,
  type AuthFormState,
} from "@/lib/actions/auth-actions";
import { cn } from "@/lib/utils";

const initial: AuthFormState = {};

function SubmitButton({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      disabled={pending}
      className="h-11 w-full rounded-xl bg-brand font-semibold text-brand-foreground hover:bg-brand/90"
    >
      {pending ? "Just a moment..." : children}
    </Button>
  );
}

function GoogleButton({ next }: { next: string }) {
  return (
    <form action={googleSignInAction}>
      <input type="hidden" name="next" value={next} />
      <Button
        type="submit"
        variant="outline"
        className="h-11 w-full rounded-xl font-medium"
      >
        <GoogleGlyph />
        Continue with Google
      </Button>
    </form>
  );
}

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.5 5.5 0 0 1-2.4 3.6v3h3.88c2.27-2.09 3.57-5.17 3.57-8.63Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.08 7.94-2.91l-3.88-3c-1.08.72-2.45 1.16-4.06 1.16-3.13 0-5.78-2.11-6.73-4.96H1.27v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.27a12 12 0 0 0 0 10.78l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.61l4 3.1C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs text-negative">{message}</p>;
}

function Divider() {
  return (
    <div className="flex items-center gap-3 py-1">
      <span className="h-px flex-1 bg-hairline" />
      <span className="text-xs text-muted-foreground">
        or continue with email
      </span>
      <span className="h-px flex-1 bg-hairline" />
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function LoginForm({ next = "/dashboard" }: { next?: string }) {
  const [state, action] = useActionState(loginAction, initial);

  return (
    <div className="rounded-2xl border border-hairline bg-surface-raised p-6 sm:p-8">
      <h2 className="text-2xl font-semibold tracking-tight">Welcome back</h2>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Sign in to see your positions and keep going.
      </p>

      <div className="mt-6 space-y-3">
        <GoogleButton next={next} />
        <Divider />
      </div>

      <form action={action} className="space-y-4">
        <input type="hidden" name="next" value={next} />

        <div>
          <Label htmlFor="email" className="mb-1.5">
            Email
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
            className="h-11 rounded-xl"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              href="/reset-password"
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              Forgot password?
            </Link>
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="h-11 rounded-xl"
          />
        </div>

        {state.error && (
          <p className="rounded-lg bg-negative/10 px-3 py-2 text-sm text-negative">
            {state.error}
          </p>
        )}

        <SubmitButton>Sign in</SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        No account yet?{" "}
        <Link href="/register" className="font-medium text-foreground underline">
          Create one
        </Link>
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export function RegisterForm({ referral }: { referral?: string }) {
  const [state, action] = useActionState(registerAction, initial);
  const fe = state.fieldErrors ?? {};

  return (
    <div className="rounded-2xl border border-hairline bg-surface-raised p-6 sm:p-8">
      <h2 className="text-2xl font-semibold tracking-tight">Create account</h2>
      <p className="mt-1.5 text-sm text-muted-foreground">
        It takes about a minute.
      </p>

      <div className="mt-6 space-y-3">
        <GoogleButton next="/dashboard" />
        <Divider />
      </div>

      <form action={action} className="space-y-4">
        <div>
          <Label htmlFor="name" className="mb-1.5">
            Name
          </Label>
          <Input
            id="name"
            name="name"
            required
            autoComplete="name"
            placeholder="Your name"
            className={cn("h-11 rounded-xl", fe.name && "border-negative")}
          />
          <FieldError message={fe.name} />
        </div>

        <div>
          <Label htmlFor="reg-email" className="mb-1.5">
            Email
          </Label>
          <Input
            id="reg-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className={cn("h-11 rounded-xl", fe.email && "border-negative")}
          />
          <FieldError message={fe.email} />
        </div>

        <div>
          <Label htmlFor="reg-password" className="mb-1.5">
            Password
          </Label>
          <Input
            id="reg-password"
            name="password"
            type="password"
            required
            autoComplete="new-password"
            placeholder="At least 8 characters"
            className={cn("h-11 rounded-xl", fe.password && "border-negative")}
          />
          <FieldError message={fe.password} />
        </div>

        <div>
          <Label htmlFor="referralCode" className="mb-1.5">
            Referral code{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </Label>
          <Input
            id="referralCode"
            name="referralCode"
            defaultValue={referral}
            placeholder="NOBLE-XXXX"
            className="h-11 rounded-xl"
          />
        </div>

        <div className="space-y-3 pt-1">
          <label className="flex items-start gap-2.5 text-xs leading-relaxed">
            <Checkbox name="acceptTerms" className="mt-0.5" />
            <span className="text-muted-foreground">
              I accept the{" "}
              <Link href="/legal/terms" className="underline">
                Terms of Use
              </Link>{" "}
              and the{" "}
              <Link href="/legal/privacy" className="underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          <FieldError message={fe.acceptTerms} />

          <label className="flex items-start gap-2.5 text-xs leading-relaxed">
            <Checkbox name="marketingOptIn" className="mt-0.5" />
            <span className="text-muted-foreground">
              Send me occasional updates about new rounds and projects.
            </span>
          </label>
        </div>

        {state.error && (
          <p className="rounded-lg bg-negative/10 px-3 py-2 text-sm text-negative">
            {state.error}
          </p>
        )}

        <SubmitButton>Create account</SubmitButton>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-foreground underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
