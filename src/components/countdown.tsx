"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

function diff(target: number) {
  const ms = Math.max(0, target - Date.now());
  return {
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor((ms / 3_600_000) % 24),
    minutes: Math.floor((ms / 60_000) % 60),
    seconds: Math.floor((ms / 1000) % 60),
    done: ms === 0,
  };
}

/**
 * Live countdown. Renders nothing time-dependent until mounted so the
 * server and client markup agree on first paint.
 */
export function Countdown({
  to,
  className,
  compact = false,
  showSeconds = true,
}: {
  to: Date | string;
  className?: string;
  compact?: boolean;
  showSeconds?: boolean;
}) {
  const target = new Date(to).getTime();
  const [t, setT] = useState(() => diff(target));
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const id = setInterval(() => setT(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (!mounted) {
    return (
      <span className={cn("tnum inline-flex gap-1.5", className)} suppressHydrationWarning>
        --
      </span>
    );
  }

  if (t.done) {
    return <span className={cn("tnum", className)}>Closed</span>;
  }

  const units: Array<[number, string]> = [
    [t.days, "d"],
    [t.hours, "h"],
    [t.minutes, "m"],
  ];
  if (showSeconds) units.push([t.seconds, "s"]);

  if (compact) {
    return (
      <span className={cn("tnum", className)} suppressHydrationWarning>
        {units.map(([v, u]) => `${v}${u}`).join(" ")}
      </span>
    );
  }

  return (
    <span
      className={cn("tnum inline-flex items-baseline gap-2", className)}
      suppressHydrationWarning
    >
      {units.map(([value, unit]) => (
        <span key={unit} className="inline-flex items-baseline gap-0.5">
          <span className="font-semibold">{String(value).padStart(2, "0")}</span>
          <span className="text-[0.75em] text-muted-foreground">{unit}</span>
        </span>
      ))}
    </span>
  );
}

/** Minutes:seconds only, for the rolling Legion Race timer. */
export function ShortTimer({
  to,
  className,
}: {
  to: Date | string;
  className?: string;
}) {
  const target = new Date(to).getTime();
  const [t, setT] = useState(() => diff(target));
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const id = setInterval(() => setT(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (!mounted) {
    return (
      <span className={cn("tnum", className)} suppressHydrationWarning>
        --:--
      </span>
    );
  }

  const totalMinutes = t.days * 1440 + t.hours * 60 + t.minutes;

  return (
    <span className={cn("tnum", className)} suppressHydrationWarning>
      {String(totalMinutes).padStart(2, "0")}:
      {String(t.seconds).padStart(2, "0")}
    </span>
  );
}
