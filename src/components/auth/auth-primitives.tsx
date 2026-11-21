"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";

import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Field primitives                                                   */
/* ------------------------------------------------------------------ */

export function FieldLabel({
  htmlFor,
  children,
  required,
  action,
}: {
  htmlFor: string;
  children: React.ReactNode;
  required?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-3">
      <label htmlFor={htmlFor} className="text-[15px] font-semibold">
        {children}
        {required && <span className="text-foreground">*</span>}
      </label>
      {action}
    </div>
  );
}

export const inputClass =
  "w-full rounded-lg bg-[#eff3f8] px-4 py-3 text-[15px] text-foreground placeholder:text-neutral-400 outline-none transition-shadow focus:ring-2 focus:ring-brand dark:bg-accent";

export function TextField({
  id,
  name,
  type = "text",
  placeholder,
  defaultValue,
  autoComplete,
  required,
  onChange,
  value,
}: {
  id: string;
  name: string;
  type?: string;
  placeholder?: string;
  defaultValue?: string;
  autoComplete?: string;
  required?: boolean;
  onChange?: (v: string) => void;
  value?: string;
}) {
  return (
    <input
      id={id}
      name={name}
      type={type}
      placeholder={placeholder}
      defaultValue={defaultValue}
      value={value}
      onChange={onChange ? (e) => onChange(e.target.value) : undefined}
      autoComplete={autoComplete}
      required={required}
      className={inputClass}
    />
  );
}

export function PasswordField({
  id,
  name,
  placeholder = "Enter your password",
  autoComplete = "current-password",
  value,
  onChange,
}: {
  id: string;
  name: string;
  placeholder?: string;
  autoComplete?: string;
  value?: string;
  onChange?: (v: string) => void;
}) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={show ? "text" : "password"}
        placeholder={placeholder}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        required
        className={cn(inputClass, "pr-12")}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute top-1/2 right-3 -translate-y-1/2 text-neutral-400 transition-colors hover:text-neutral-600"
      >
        {show ? <Eye className="size-5" /> : <EyeOff className="size-5" />}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Consent checkboxes                                                 */
/* ------------------------------------------------------------------ */

/**
 * Terms + marketing checkboxes. They sit above the social buttons, outside the
 * email form, so `formId` ties them to that form (HTML form attribute) and
 * they are submitted with it.
 */
export function ConsentBlock({
  accepted,
  onAcceptedChange,
  formId,
}: {
  accepted: boolean;
  onAcceptedChange: (v: boolean) => void;
  formId?: string;
}) {
  return (
    <div className="space-y-4">
      <label className="flex cursor-pointer items-start gap-3">
        <SquareCheckbox
          name="acceptTerms"
          form={formId}
          checked={accepted}
          onChange={onAcceptedChange}
        />
        <span className="text-[15px] leading-snug text-neutral-500">
          I agree to {BRAND.name}&apos;s{" "}
          <Link
            href="/terms-of-use"
            className="font-medium text-foreground underline-offset-2 hover:underline"
          >
            Terms of Use
          </Link>{" "}
          and acknowledge its{" "}
          <Link
            href="/privacy-policy"
            className="font-medium text-foreground underline-offset-2 hover:underline"
          >
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      <div>
        <label className="flex cursor-pointer items-start gap-3">
          <SquareCheckbox name="marketingOptIn" form={formId} />
          <span className="text-[15px] leading-snug text-neutral-500">
            I&apos;d like to receive marketing emails from {BRAND.name} about
            product updates, exclusive offers and special purchases. I can
            unsubscribe at any time.
          </span>
        </label>
        <p className="mt-1.5 pl-8 text-[13px] text-neutral-400">
          Your choice won&apos;t affect access to your account.
        </p>
      </div>
    </div>
  );
}

export function SquareCheckbox({
  name,
  checked,
  onChange,
  form,
}: {
  name: string;
  form?: string;
  checked?: boolean;
  onChange?: (v: boolean) => void;
}) {
  const controlled = checked !== undefined;

  return (
    <input
      type="checkbox"
      name={name}
      form={form}
      checked={controlled ? checked : undefined}
      onChange={onChange ? (e) => onChange(e.target.checked) : undefined}
      value="on"
      className={cn(
        "mt-0.5 size-5 shrink-0 cursor-pointer appearance-none border border-neutral-300 bg-white",
        "transition-colors checked:border-brand checked:bg-brand",
        "focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1 focus-visible:outline-none",
      )}
      style={{
        // Set explicitly: a global base style was rounding these to circles.
        borderRadius: "6px",
        backgroundSize: "13px",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundImage: checked
          ? "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23161616' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='20 6 9 17 4 12'/%3E%3C/svg%3E\")"
          : undefined,
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Social providers                                                   */
/* ------------------------------------------------------------------ */

export function SocialButton({
  children,
  icon,
  onClick,
  type = "submit",
}: {
  children: React.ReactNode;
  icon: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-[#f4f6f9] py-3.5 text-[15px] font-medium transition-colors hover:bg-[#e9edf2] dark:bg-accent dark:hover:bg-accent/70"
    >
      {icon}
      {children}
    </button>
  );
}

export function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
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

export function WalletGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#1565D8" />
      <path
        d="M6 7.5 18 6l-5.2 12.2a.55.55 0 0 1-1-.05L9.4 12.2 6 7.5Z"
        fill="#fff"
        fillOpacity="0.95"
      />
      <path d="M18 6 9.4 12.2 18 6Z" stroke="#1565D8" strokeWidth="0.6" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Primary submit                                                     */
/* ------------------------------------------------------------------ */

export function PrimaryButton({
  children,
  disabled,
  pending,
}: {
  children: React.ReactNode;
  disabled?: boolean;
  pending?: boolean;
}) {
  const inert = disabled || pending;

  return (
    <button
      type="submit"
      disabled={inert}
      className={cn(
        "w-full rounded-lg py-3.5 text-[15px] font-semibold transition-colors",
        inert
          ? "cursor-not-allowed bg-[#f4f6f9] text-neutral-400 dark:bg-accent dark:text-muted-foreground"
          : "bg-brand text-brand-foreground hover:brightness-95",
      )}
    >
      {pending ? "Just a moment..." : children}
    </button>
  );
}

export function OrDivider({ children }: { children: React.ReactNode }) {
  return (
    <p className="py-1 text-center text-[15px] text-neutral-500">{children}</p>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="rounded-lg bg-negative/10 px-4 py-2.5 text-sm text-negative">
      {message}
    </p>
  );
}
