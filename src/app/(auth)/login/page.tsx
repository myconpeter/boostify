import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; disabled?: string; google?: string }>;
}) {
  const { next, disabled, google } = await searchParams;
  return (
    <>
      {disabled && (
        <p role="alert" className="mx-auto mb-4 max-w-[420px] rounded-lg bg-[#fdecec] px-4 py-3 text-center text-[14px] text-[#b42318]">
          This account has been disabled. Contact support if you think this is a mistake.
        </p>
      )}
      {google === "off" && (
        <p role="status" className="mx-auto mb-4 max-w-[420px] rounded-lg bg-[#fffbe5] px-4 py-3 text-center text-[14px] text-[#252629]">
          Google sign-in is coming soon. Please sign in with your email and password.
        </p>
      )}
      <LoginForm next={next ?? "/dashboard"} />
    </>
  );
}
