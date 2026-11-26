import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; disabled?: string; google?: string; verified?: string; reset?: string; email?: string }>;
}) {
  const { next, disabled, google, verified, reset, email } = await searchParams;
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
      {(verified || reset) && (
        <p role="status" className="mx-auto mb-4 max-w-[420px] rounded-lg bg-[#e8f6ee] px-4 py-3 text-center text-[14px] text-[#1e6b43]">
          {reset ? "Your password has been changed. Sign in with your new password." : "Your email is confirmed. Sign in to continue."}
        </p>
      )}
      <LoginForm next={next ?? "/dashboard"} email={email} />
    </>
  );
}
