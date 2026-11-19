import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; disabled?: string }>;
}) {
  const { next, disabled } = await searchParams;
  return (
    <>
      {disabled && (
        <p role="alert" className="mx-auto mb-4 max-w-[420px] rounded-lg bg-[#fdecec] px-4 py-3 text-center text-[14px] text-[#b42318]">
          This account has been disabled. Contact support if you think this is a mistake.
        </p>
      )}
      <LoginForm next={next ?? "/dashboard"} />
    </>
  );
}
