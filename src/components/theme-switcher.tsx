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

/**
 * Floating segmented theme control, pinned bottom-left.
 */
export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Theme is only known client-side; render a stable shell until then
  // so server and client markup match.
  useEffect(() => setMounted(true), []);

  return (
    // bottom-20 clears the sticky purchase bar on pages that have one
    <div className="fixed bottom-20 left-5 z-40 hidden sm:block">
      <div className="flex items-center gap-0.5 rounded-full border border-hairline bg-surface-raised p-1 shadow-lg shadow-black/5">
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
                "flex size-8 items-center justify-center rounded-full transition-colors",
                active
                  ? "bg-ink text-ink-foreground"
                  : "text-muted-foreground hover:bg-accent",
              )}
            >
              <Icon className="size-4" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
