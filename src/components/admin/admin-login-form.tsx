"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { adminLoginAction, type AdminLoginState } from "@/lib/actions/admin-auth-actions";

const input = "h-12 w-full rounded-lg border border-[#eceef1] bg-[#f6f7f9] px-4 text-[15px] outline-none focus:border-[#252629]";

export function AdminLoginForm() {
  const [state, action, pending] = useActionState<AdminLoginState, FormData>(adminLoginAction, {});
  return (
    <form action={action} className="w-full max-w-[400px] rounded-2xl bg-white p-6 shadow-[0_20px_60px_-30px_rgb(0_0_0/.25)] sm:p-8">
      <div className="flex items-center gap-2">
        <Logo href="/admin/login" />
        <span className="rounded-md bg-[#252629] px-2 py-1 text-[12px] font-semibold tracking-wide text-[#f4cf03] uppercase">Admin</span>
      </div>
      <h1 className="mt-6 text-[24px] text-[#252629]">Sign in</h1>
      <label className="mt-6 block text-[14px] text-[#7b7e85]">
        Email
        <input name="email" type="email" required autoComplete="username" autoFocus className={`${input} mt-1.5`} />
      </label>
      <label className="mt-4 block text-[14px] text-[#7b7e85]">
        Password
        <input name="password" type="password" required autoComplete="current-password" className={`${input} mt-1.5`} />
      </label>
      {state.error && (
        <p role="alert" className="mt-4 rounded-lg bg-[#fdecec] px-3 py-2.5 text-[14px] text-[#c4262e]">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-brand mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg text-[15px] disabled:opacity-60">
        {pending && <Loader2 className="size-4 animate-spin" />} Sign in
      </button>
    </form>
  );
}
