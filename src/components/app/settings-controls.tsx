"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { signOut } from "next-auth/react";
import { ChevronDown, Moon, Sun, SunMoon } from "lucide-react";

import { JpFlag, UkFlag } from "@/components/site-header";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const B = "text-[clamp(15px,0.95vw,18px)]";

export function LanguageSelect() {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const c = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", c);
    return () => document.removeEventListener("mousedown", c);
  }, [open]);
  const opts = [
    { v: "en" as const, label: "English", flag: <UkFlag className="size-6" /> },
    { v: "ja" as const, label: "Japanese", flag: <JpFlag className="size-6" /> },
  ];
  const cur = opts.find((o) => o.v === lang)!;
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)} className={cn(B, "flex h-14 w-[200px] items-center gap-2 rounded-lg bg-[#f6f7f9] px-4 text-[#252629]")}>
        {cur.flag} {cur.label} <ChevronDown className="ml-auto size-4" />
      </button>
      {open && (
        <div className="absolute top-[calc(100%+6px)] right-0 z-20 w-[200px] rounded-lg bg-white p-1 shadow-[0_20px_50px_-20px_rgb(0_0_0/.3)]">
          {opts.map((o) => (
            <button
              key={o.v}
              type="button"
              onClick={() => {
                setLang(o.v);
                setOpen(false);
              }}
              className={cn(B, "flex w-full items-center gap-2 rounded-md px-3 py-2.5 hover:bg-[#f6f7f9]")}
            >
              {o.flag} {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function ThemeSegment() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const opts = [
    { v: "light", label: "Light", Icon: Sun },
    { v: "dark", label: "Dark", Icon: Moon },
    { v: "system", label: "System", Icon: SunMoon },
  ];
  return (
    <div className="flex rounded-lg bg-[#f6f7f9] p-1">
      {opts.map(({ v, label, Icon }) => (
        <button
          key={v}
          type="button"
          onClick={() => setTheme(v)}
          className={cn(B, "flex items-center gap-2 rounded-md px-4 py-2.5 text-[#252629]", mounted && theme === v && "bg-[#eceef1]")}
        >
          <Icon className="size-5" fill={v === "dark" ? "currentColor" : "none"} /> {label}
        </button>
      ))}
    </div>
  );
}

export function NotificationsToggle() {
  const [on, setOn] = useState(true);
  return (
    <div className="flex items-center gap-4">
      <span className={cn(B, "text-[#7b7e85]")}>{on ? "On" : "Off"}</span>
      <button type="button" onClick={() => setOn((v) => !v)} className={cn(B, "h-14 w-[200px] rounded-lg bg-[#f6f7f9] text-[#252629] hover:bg-[#eceef1]")}>
        Edit
      </button>
    </div>
  );
}

export function LogoutButton() {
  return (
    <button type="button" onClick={() => signOut({ callbackUrl: "/" })} className={cn(B, "h-14 w-[200px] rounded-lg bg-[#f6f7f9] text-[#252629] hover:bg-[#eceef1]")}>
      Logout
    </button>
  );
}
