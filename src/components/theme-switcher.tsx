"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun, SunMoon } from "lucide-react";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "light", icon: Sun, label: "Light" },
  { value: "dark", icon: Moon, label: "Dark" },
  { value: "system", icon: SunMoon, label: "System" },
] as const;

/** Segmented light / dark / system control that sits in the footer. */
export function ThemeSwitcher({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className={cn("inline-flex items-center rounded-t-xl bg-white p-1 pb-0", className)}>
      {OPTIONS.map(({ value, icon: Icon, label }) => {
        const active = mounted && theme === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            aria-label={`${label} theme`}
            aria-pressed={active}
            className={cn(
              "flex h-[50px] w-[56px] items-center justify-center rounded-t-lg text-[#252629] transition-colors",
              active ? "bg-[#f6f7f9]" : "hover:bg-[#f6f7f9]/70",
            )}
          >
            <Icon className="size-6" fill={value === "dark" ? "currentColor" : "none"} />
          </button>
        );
      })}
    </div>
  );
}
