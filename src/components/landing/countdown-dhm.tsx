"use client";

import { useEffect, useState } from "react";

/** "11d:18h:19m" with faint separators, as on the reference pack card. */
export function CountdownDHM({ to, className }: { to: string | Date; className?: string }) {
  const target = new Date(to).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);

  if (now === null) return <span className={className}>--d:--h:--m</span>;

  const ms = Math.max(0, target - now);
  const d = Math.floor(ms / 86_400_000);
  const h = Math.floor((ms / 3_600_000) % 24);
  const m = Math.floor((ms / 60_000) % 60);
  const sep = <span className="text-[#d9c98a]">:</span>;

  return (
    <span className={className ?? "tabular-nums"}>
      {d}d{sep}
      {h}h{sep}
      {m}m
    </span>
  );
}
