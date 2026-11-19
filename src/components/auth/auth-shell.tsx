"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { motion } from "motion/react";

import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

const STEPS = [
  { n: 1, label: "Sign in to your account", registerLabel: "Create Your Account" },
  { n: 2, label: "Discover Projects" },
  { n: 3, label: "Purchase Tokens" },
  { n: 4, label: "Track Your Portfolio" },
];

/**
 * Split auth layout: brushed-metal panel on the left carrying the
 * onboarding steps, form column on the right.
 */
export function AuthShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isRegister = pathname?.startsWith("/register");

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left panel */}
      <div className="relative hidden overflow-hidden lg:flex lg:flex-col">
        <BrushedMetal />

        <Link
          href="/"
          className="relative z-10 p-8 text-[22px] leading-none font-extrabold tracking-[-0.04em] text-neutral-900"
        >
          {BRAND.wordmark}
        </Link>

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-10 pb-20">
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="text-[40px] leading-tight font-normal text-neutral-900"
          >
            Get started with us
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="mt-2 mb-10 text-[15px] text-neutral-500"
          >
            Get started with {BRAND.name}
          </motion.p>

          <ol className="w-full max-w-[400px] space-y-3">
            {STEPS.map((step, i) => {
              const active = step.n === 1;
              const label =
                isRegister && step.registerLabel ? step.registerLabel : step.label;

              return (
                <motion.li
                  key={step.n}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: 0.12 + i * 0.07,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={cn(
                    "flex items-center gap-4 rounded-2xl px-5 py-4 shadow-sm",
                    active
                      ? "bg-neutral-900 text-white"
                      : "bg-white text-neutral-900",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-medium",
                      active
                        ? "bg-white text-neutral-900"
                        : "bg-neutral-100 text-neutral-500",
                    )}
                  >
                    {step.n}
                  </span>
                  <span className="text-[15px]">{label}</span>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Right column */}
      <div className="flex flex-col bg-white dark:bg-surface-raised">
        <div className="p-6 lg:hidden">
          <Link
            href="/"
            className="text-[20px] leading-none font-extrabold tracking-[-0.04em]"
          >
            {BRAND.wordmark}
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[490px]"
          >
            {children}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/**
 * Brushed-metal backdrop, drawn with layered gradients so it needs no
 * image asset and stays sharp at any size.
 */
function BrushedMetal() {
  return (
    <div
      aria-hidden
      className="absolute inset-0"
      style={{
        background: `
          repeating-linear-gradient(
            90deg,
            rgba(255,255,255,0.22) 0px,
            rgba(214,219,226,0.18) 28px,
            rgba(255,255,255,0.22) 62px
          ),
          linear-gradient(
            92deg,
            #dfe4ea 0%,
            #fcfdfe 9%,
            #eef1f5 17%,
            #ffffff 27%,
            #d7dce3 38%,
            #fbfcfd 49%,
            #e6eaef 61%,
            #ffffff 72%,
            #dde2e9 83%,
            #f7f9fa 93%,
            #e9edf2 100%
          )
        `,
      }}
    />
  );
}
