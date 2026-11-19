"use client";

import { useEffect, useRef } from "react";

/**
 * Background pixel field that trails the cursor: a soft circular cloud of
 * small grey squares that shimmer. Sits behind all content (fixed, z-0,
 * pointer-events none), so it only shows on the page background.
 * Disabled on touch-only devices and for prefers-reduced-motion.
 */
export function PixelCursor({ cell = 6, size = 4, radius = 190, color = "120,124,132" }: { cell?: number; size?: number; radius?: number; color?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let w = 0, h = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };
    resize();

    // Target follows the pointer; the drawn position eases toward it.
    const target = { x: w * 0.38, y: h * 0.28 };
    const pos = { ...target };
    let strength = 0; // fades in on first move, out when the pointer leaves
    let active = false;
    let raf = 0;
    let last = performance.now();

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      active = true;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      active = false;
    };

    // Stable per-cell noise so squares shimmer rather than flicker randomly.
    const hash = (x: number, y: number) => {
      const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      return s - Math.floor(s);
    };

    function tick(now: number) {
      const dt = Math.min(64, now - last) / 16.67;
      last = now;
      pos.x += (target.x - pos.x) * 0.09 * dt;
      pos.y += (target.y - pos.y) * 0.09 * dt;
      strength += ((active ? 1 : 0) - strength) * 0.06 * dt;

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, w, h);

      const t = now / 1000;
      const r = radius;
      const x0 = Math.floor((pos.x - r) / cell) * cell;
      const y0 = Math.floor((pos.y - r) / cell) * cell;
      for (let y = y0; y < pos.y + r; y += cell) {
        for (let x = x0; x < pos.x + r; x += cell) {
          const d = Math.hypot(x - pos.x, y - pos.y) / r;
          if (d >= 1) continue;
          const falloff = Math.pow(1 - d, 1.6);
          const n = hash(x / cell, y / cell);
          const shimmer = 0.55 + 0.45 * Math.sin(t * (1.5 + n * 2.5) + n * 6.283);
          const a = falloff * shimmer * strength * (0.25 + n * 0.45);
          if (a < 0.02) continue;
          ctx!.fillStyle = `rgba(${color},${a.toFixed(3)})`;
          ctx!.fillRect(x, y, size, size);
        }
      }

      if (strength > 0.005 || active) raf = requestAnimationFrame(tick);
      else {
        raf = 0;
        ctx!.clearRect(0, 0, w, h);
      }
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      window.removeEventListener("resize", resize);
    };
  }, [cell, size, radius, color]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0" />;
}
