"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";

/** Slowly rotating dotted globe drawn on a canvas (Roadmap card). */
export function DotSphere({ className, color = "37,38,41" }: { className?: string; color?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const N = 1400;
    const pts: Array<[number, number, number]> = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = golden * i;
      pts.push([Math.cos(t) * r, y, Math.sin(t) * r]);
    }

    let raf = 0;
    let angle = 0;
    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const { width, height } = canvas.getBoundingClientRect();
      if (canvas.width !== width * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const R = Math.min(width, height) * 0.42;
      const cx = width / 2;
      const cy = height / 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      for (const [x, y, z] of pts) {
        const rx = x * cos - z * sin;
        const rz = x * sin + z * cos;
        const depth = (rz + 1) / 2; // 0 back, 1 front
        ctx.fillStyle = `rgba(${color},${0.12 + depth * 0.55})`;
        ctx.beginPath();
        ctx.arc(cx + rx * R, cy + y * R * 0.98, 0.5 + depth * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduce) {
        angle += 0.0025;
        raf = requestAnimationFrame(draw);
      }
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [reduce, color]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
