"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { motion } from "motion/react";

import {
  ConsentBlock,
  FieldLabel,
  FormError,
  GoogleGlyph,
  OrDivider,
  PasswordField,
  PrimaryButton,
  SocialButton,
  TextField,
  WalletGlyph,
  inputClass,
} from "@/components/auth/auth-primitives";
import {
  loginAction,
  registerAction,
  checkReferralCodeAction,
  googleSignInAction,
  type AuthFormState,
} from "@/lib/actions/auth-actions";
import { cn } from "@/lib/utils";

const initial: AuthFormState = {};

function Submit({
  children,
  disabled,
}: {
  children: React.ReactNode;
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <PrimaryButton disabled={disabled} pending={pending}>
      {children}
    </PrimaryButton>
  );
}

function Title({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="mb-7 text-center text-[36px] leading-tight font-normal">
      {children}
    </h1>
  );
}

function SocialRow({ next }: { next: string }) {
  return (
    <div className="space-y-3">
      <form action={googleSignInAction}>
        <input type="hidden" name="next" value={next} />
        <SocialButton icon={<GoogleGlyph />}>Continue with Google</SocialButton>
      </form>

      <SocialButton
        type="button"
        icon={<WalletGlyph />}
        onClick={() =>
          alert(
            "Wallet sign-in is not connected yet. Add a wallet provider to enable it.",
          )
        }
      >
        Continue with Wallet
      </SocialButton>
    </div>
  );
}

/* ================================================================== */
/* Sign in                                                            */
/* ================================================================== */

export function LoginForm({ next = "/dashboard" }: { next?: string }) {
  const [state, action] = useActionState(loginAction, initial);
  const [accepted, setAccepted] = useState(false);

  return (
    <div>
      <Title>Sign in</Title>

      <div className="space-y-6">
        <ConsentBlock accepted={accepted} onAcceptedChange={setAccepted} />

        <SocialRow next={next} />

        <OrDivider>or continue with email and password</OrDivider>

        <form action={action} className="space-y-5">
          <input type="hidden" name="next" value={next} />

          <div>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <TextField
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="e.g. john@gmail.com"
              required
            />
          </div>

          <div>
            <FieldLabel
              htmlFor="password"
              action={
                <Link
                  href="/reset-password"
                  className="text-[14px] text-neutral-500 transition-colors hover:text-foreground"
                >
                  Forgot my password
                </Link>
              }
            >
              Password
            </FieldLabel>
            <PasswordField id="password" name="password" />
          </div>

          <FormError message={state.error} />

          <Submit disabled={!accepted}>Sign in</Submit>
        </form>

        <p className="text-center text-[15px] text-neutral-500">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-semibold text-foreground">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}

/* ================================================================== */
/* Create account                                                     */
/* ================================================================== */

const REQUIREMENTS = [
  { label: "At least 8 characters", test: (v: string) => v.length >= 8 },
  {
    label: "Include uppercase and lowercase letters",
    test: (v: string) => /[a-z]/.test(v) && /[A-Z]/.test(v),
  },
  { label: "Include at least one number", test: (v: string) => /\d/.test(v) },
];

export function RegisterForm({ referral }: { referral?: string }) {
  const [state, action] = useActionState(registerAction, initial);
  const [accepted, setAccepted] = useState(false);
  const [password, setPassword] = useState("");
  const [code, setCode] = useState(referral ?? "");
  const [codeChecked, setCodeChecked] = useState<null | boolean>(null);
  const [checking, setChecking] = useState(false);

  const met = REQUIREMENTS.filter((r) => r.test(password)).length;
  const strength = password.length === 0 ? 0 : Math.max(1, met + (password.length >= 12 ? 2 : 1));

  const fe = state.fieldErrors ?? {};

  return (
    <div>
      <Title>Create account</Title>

      <div className="space-y-6">
        <ConsentBlock accepted={accepted} onAcceptedChange={setAccepted} formId="register-form" />

        <SocialRow next="/dashboard" />

        <OrDivider>or continue with email</OrDivider>

        <form id="register-form" action={action} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="name">Username</FieldLabel>
              <TextField
                id="name"
                name="name"
                autoComplete="username"
                placeholder="e.g. john"
                required
              />
              {fe.name && (
                <p className="mt-1.5 text-xs text-negative">{fe.name}</p>
              )}
            </div>
            <div>
              <FieldLabel htmlFor="reg-email" required>
                Email
              </FieldLabel>
              <TextField
                id="reg-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="e.g. john@gmail.com"
                required
              />
              {fe.email && (
                <p className="mt-1.5 text-xs text-negative">{fe.email}</p>
              )}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <label htmlFor="reg-password" className="text-[15px] font-semibold">
                Password<span>*</span>
              </label>
              <StrengthMeter value={strength} />
            </div>
            <PasswordField
              id="reg-password"
              name="password"
              autoComplete="new-password"
              value={password}
              onChange={setPassword}
            />

            <div className="mt-3">
              <p className="text-[14px] font-medium">Password requirements:</p>
              <ul className="mt-1 space-y-0.5">
                {REQUIREMENTS.map((r) => {
                  const ok = r.test(password);
                  return (
                    <li
                      key={r.label}
                      className={cn(
                        "flex items-center gap-2 text-[14px] transition-colors",
                        ok ? "text-positive" : "text-neutral-500",
                      )}
                    >
                      <span
                        className={cn(
                          "size-1.5 shrink-0 rounded-full",
                          ok ? "bg-positive" : "bg-neutral-400",
                        )}
                      />
                      {r.label}
                    </li>
                  );
                })}
              </ul>
            </div>
            {fe.password && (
              <p className="mt-1.5 text-xs text-negative">{fe.password}</p>
            )}
          </div>

          {/* Referral */}
          <div className="rounded-xl bg-brand-muted p-4">
            <p className="mb-2.5 text-[15px] font-semibold">
              Have a referral code?
            </p>
            <div className="flex gap-2">
              <input
                id="referralCode"
                name="referralCode"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setCodeChecked(null);
                }}
                placeholder="BOOSTY-XXXX"
                className={cn(inputClass, "bg-white dark:bg-surface-raised")}
              />
              <button
                type="button"
                disabled={checking || !code.trim()}
                onClick={async () => {
                  setChecking(true);
                  try {
                    setCodeChecked(await checkReferralCodeAction(code));
                  } finally {
                    setChecking(false);
                  }
                }}
                className="shrink-0 rounded-lg bg-white px-6 text-[15px] font-medium transition-colors hover:bg-neutral-50 dark:bg-surface-raised"
              >
                {checking ? "Checking…" : "Check"}
              </button>
            </div>
            {codeChecked !== null && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "mt-2 text-[13px]",
                  codeChecked ? "text-positive" : "text-negative",
                )}
              >
                {codeChecked
                  ? "Valid code. It will be applied when you create the account."
                  : "We couldn't find that code. Check it, or leave the box empty."}
              </motion.p>
            )}
          </div>

          <FormError message={state.error || fe.acceptTerms} />

          <Submit disabled={!accepted}>Create account</Submit>
        </form>

        <p className="text-center text-[15px] text-neutral-500">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-foreground">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

function StrengthMeter({ value }: { value: number }) {
  return (
    <div className="flex gap-1">
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.span
          key={i}
          animate={{
            backgroundColor:
              i < value
                ? value <= 2
                  ? "var(--negative)"
                  : value <= 3
                    ? "var(--warning)"
                    : "var(--positive)"
                : "var(--hairline)",
          }}
          transition={{ duration: 0.2 }}
          className="h-1 w-5 rounded-full"
        />
      ))}
    </div>
  );
}

/* ================================================================== */
/* Reset password                                                     */
/* ================================================================== */

export function ResetPasswordForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div>
      <Title>Reset password</Title>

      <p className="mx-auto mb-7 max-w-[420px] text-center text-[15px] leading-relaxed text-neutral-500">
        Enter the email address associated with your account, and we&apos;ll
        send you a verification code to reset your password.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
        }}
        className="space-y-5"
      >
        <div>
          <FieldLabel htmlFor="reset-email" required>
            Email
          </FieldLabel>
          <TextField
            id="reset-email"
            name="email"
            type="email"
            placeholder="e.g. john@gmail.com"
            value={email}
            onChange={setEmail}
            required
          />
        </div>

        <PrimaryButton disabled={!email.includes("@")}>Send Code</PrimaryButton>
      </form>

      {sent && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 rounded-lg bg-brand-muted px-4 py-3 text-[14px]"
        >
          Email delivery is not connected yet. Wire a mail provider to send a
          real verification code.
        </motion.p>
      )}

      <p className="mt-7 text-center text-[15px]">
        <Link href="/login" className="font-semibold text-foreground">
          Back to Sign In
        </Link>
      </p>
    </div>
  );
}
