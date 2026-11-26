"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Maximize, Minus, Plus, Rows3 } from "lucide-react";

import type { LegalDoc } from "@/content/legal";

/** Renders a legal document as stacked paper pages in a dark viewer. */
export function DocViewer({ doc }: { doc: LegalDoc }) {
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const refs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setPage(Number((e.target as HTMLElement).dataset.page));
      },
      { threshold: 0.45 },
    );
    refs.current.forEach((r) => r && obs.observe(r));
    return () => obs.disconnect();
  }, []);

  const total = doc.pages.length;

  return (
    <>
      <div className="sticky top-0 z-30 flex h-12 items-center justify-between border-b border-[#2f6fde] bg-[#1c1c1c] px-4 text-[12px] text-white/70">
        <Link href="/" className="flex items-center gap-2 text-[#5b9bff] hover:text-white">
          <ArrowLeft className="size-4" /> Atom Quantum Vault
        </Link>
        <div className="flex items-center gap-4">
          <span className="tabular-nums">
            {page} / {total}
          </span>
          <Rows3 className="size-4" />
          <span className="mx-2 h-4 w-px bg-white/20" />
          <button type="button" aria-label="Fit" onClick={() => setZoom(1)}>
            <Maximize className="size-4" />
          </button>
          <button type="button" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(1.6, z + 0.1))}>
            <Plus className="size-4" />
          </button>
          <button type="button" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.7, z - 0.1))}>
            <Minus className="size-4" />
          </button>
        </div>
      </div>

      <div className="mx-auto flex flex-col items-center gap-3 px-3 py-6" style={{ fontFamily: '"Times New Roman", Times, "Liberation Serif", serif' }}>
        {doc.pages.map((blocks, i) => (
          <div
            key={i}
            data-page={i + 1}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="relative flex w-full max-w-[1343px] origin-top flex-col bg-white px-[clamp(24px,8.8%,118px)] pt-[clamp(40px,6vw,110px)] pb-[clamp(40px,4vw,70px)] text-[clamp(15px,1.3vw,25px)] leading-[1.55] text-black"
            style={{ minHeight: "min(1740px, 130vw)", zoom }}
          >
            {i === 0 && (
              <>
                <p className="text-center font-sans text-[0.8em] font-bold tracking-wide">{doc.heading}</p>
                {doc.effective && <p className="mt-6 text-right">{doc.effective}</p>}
                <div className="mt-8 space-y-4">
                  {doc.intro.map((l) => (
                    <p key={l}>{l}</p>
                  ))}
                </div>
              </>
            )}
            <div className="mt-6 space-y-5">
              {blocks.map((b, j) =>
                b.h ? (
                  <p key={j} className="pt-2 uppercase">
                    {b.h}
                  </p>
                ) : b.list ? (
                  <ul key={j} className="space-y-4">
                    {b.list.map((li) => (
                      <li key={li}>{/^\d/.test(li) ? li : `• ${li}`}</li>
                    ))}
                  </ul>
                ) : (
                  <p key={j}>{b.p}</p>
                ),
              )}
            </div>
            <p className="mt-auto pt-10 text-[0.62em] text-black/70">
              Atom Quantum Vault — Confidential Document © 2025
            </p>
          </div>
        ))}
      </div>
    </>
  );
}
