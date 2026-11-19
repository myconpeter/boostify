import Link from "next/link";
import { ArrowLeft, Hammer } from "lucide-react";

/**
 * Holding screen for app sections whose reference screens have not been
 * supplied yet. Keeps every link in the product resolving (no 404s).
 */
export function ComingSoon({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-lg rounded-xl bg-white p-8 text-center shadow-[0_1px_0_#eceef1]">
        <span className="mx-auto flex size-12 items-center justify-center rounded-lg bg-[#fffbe5]">
          <Hammer className="size-5 text-[#8a6a00]" />
        </span>
        <h1 className="mt-5 text-[28px] text-[#252629]">{title}</h1>
        <p className="mt-2 text-[15px] leading-[1.5] text-[#7b7e85]">{body}</p>
        <Link href="/dashboard" className="btn-brand mt-7 inline-flex h-11 items-center gap-2 rounded-md px-6 text-[15px]">
          <ArrowLeft className="size-4" /> Back to Overview
        </Link>
      </div>
    </div>
  );
}
