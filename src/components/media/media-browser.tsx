"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Play, Share2, X } from "lucide-react";

import { BRAND, LINKS } from "@/lib/brand";
import { cn } from "@/lib/utils";

export type MediaRow = {
  id: string;
  title: string;
  summary: string | null;
  kind: "news" | "media";
  publishedAt: string;
  projectSlug: string | null;
  projectSymbol: string | null;
  projectName: string | null;
  themeKey: string | null;
};

export type ProductOption = {
  slug: string;
  name: string;
  symbol: string;
  themeKey: string;
};

const TABS = [
  { key: "all", label: "All" },
  { key: "news", label: "News" },
  { key: "media", label: "Media" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function MediaBrowser({
  items,
  products,
}: {
  items: MediaRow[];
  products: ProductOption[];
}) {
  const [tab, setTab] = useState<TabKey>("all");
  const [product, setProduct] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [visible, setVisible] = useState(6);
  const [active, setActive] = useState<MediaRow | null>(null);

  const counts = useMemo(
    () => ({
      all: items.length,
      news: items.filter((i) => i.kind === "news").length,
      media: items.filter((i) => i.kind === "media").length,
    }),
    [items],
  );

  const filtered = useMemo(() => {
    return items.filter((i) => {
      if (tab !== "all" && i.kind !== tab) return false;
      if (product && i.projectSlug !== product) return false;
      return true;
    });
  }, [items, tab, product]);

  const [featured, ...rest] = filtered;
  const shown = rest.slice(0, visible);

  const activeProduct = products.find((p) => p.slug === product);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">
      {/* Filter bar */}
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-xl bg-surface-raised p-1.5">
          {TABS.map((t, i) => (
            <div key={t.key} className="flex items-center">
              {i > 0 && <span className="mx-1 h-5 w-px bg-hairline" />}
              <button
                onClick={() => {
                  setTab(t.key);
                  setVisible(6);
                }}
                className={cn(
                  "relative rounded-lg px-4 py-2 text-[15px] transition-colors",
                  tab === t.key ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {tab === t.key && (
                  <motion.span
                    layoutId="media-tab"
                    className="absolute inset-0 rounded-lg bg-accent"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  />
                )}
                <span className="relative">
                  {t.label}{" "}
                  <span className="tnum text-muted-foreground">
                    {counts[t.key]}
                  </span>
                </span>
              </button>
            </div>
          ))}
        </div>

        {/* Product filter */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-8 rounded-xl bg-surface-raised px-4 py-2.5 text-[15px]"
          >
            {activeProduct ? activeProduct.name : "All products"}
            <ChevronDown
              className={cn(
                "size-4 transition-transform",
                menuOpen && "rotate-180",
              )}
            />
          </button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="absolute top-full left-0 z-30 mt-2 w-[320px] overflow-hidden rounded-xl border border-hairline bg-surface-raised p-2 shadow-xl"
              >
                <MenuRow
                  active={product === null}
                  onClick={() => {
                    setProduct(null);
                    setMenuOpen(false);
                  }}
                >
                  All products
                </MenuRow>
                {products.map((p) => (
                  <MenuRow
                    key={p.slug}
                    active={product === p.slug}
                    onClick={() => {
                      setProduct(p.slug);
                      setMenuOpen(false);
                      setVisible(6);
                    }}
                  >
                    <span
                      className={cn(
                        `theme-${p.themeKey}`,
                        "flex size-7 items-center justify-center rounded-full bg-project text-[9px] font-bold text-project-foreground",
                      )}
                    >
                      {p.symbol.slice(0, 2)}
                    </span>
                    {p.name}
                  </MenuRow>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {filtered.length === 0 && (
        <div className="rounded-2xl border border-hairline bg-surface-raised py-20 text-center">
          <p className="font-medium">Nothing here yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a different filter.
          </p>
        </div>
      )}

      {/* Featured */}
      {featured && (
        <motion.article
          key={featured.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mb-4 grid overflow-hidden rounded-2xl bg-surface-raised lg:grid-cols-[minmax(0,46%)_1fr]"
        >
          <button
            onClick={() => setActive(featured)}
            className="group relative aspect-[16/10] overflow-hidden text-left"
          >
            <Thumb row={featured} />
            <span className="absolute top-4 left-4 rounded-full bg-surface-raised px-3 py-1 text-[13px] font-medium">
              New
            </span>
          </button>

          <div className="flex flex-col justify-between p-7">
            <div>
              <h2 className="text-[28px] leading-tight font-normal">
                {featured.title}
              </h2>
              {featured.summary && (
                <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
                  {featured.summary}
                </p>
              )}
            </div>
            <div className="mt-6 flex items-center justify-between">
              <time className="text-[15px] text-muted-foreground">
                {featured.publishedAt}
              </time>
              <ShareButton />
            </div>
          </div>
        </motion.article>
      )}

      {/* Grid */}
      <motion.div
        layout
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <AnimatePresence mode="popLayout">
          {shown.map((row, i) => (
            <motion.article
              key={row.id}
              layout
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{
                duration: 0.4,
                delay: Math.min(i, 5) * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="overflow-hidden rounded-2xl bg-surface-raised"
            >
              <button
                onClick={() => setActive(row)}
                className="group relative block aspect-[16/10] w-full overflow-hidden"
              >
                <Thumb row={row} />
              </button>
              <div className="p-5">
                <time className="text-[14px] text-muted-foreground">
                  {row.publishedAt}
                </time>
                <h3 className="mt-2 text-[17px] leading-snug">{row.title}</h3>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>

      {rest.length > visible && (
        <div className="mt-6 flex justify-center">
          <button
            onClick={() => setVisible((v) => v + 6)}
            className="rounded-xl bg-surface-raised px-8 py-3.5 text-[15px] font-medium transition-colors hover:bg-accent"
          >
            Show more
          </button>
        </div>
      )}

      {/* Manager band */}
      <div className="relative mt-10 overflow-hidden rounded-2xl bg-ink px-8 py-10 sm:px-12">
        <div
          aria-hidden
          className="absolute inset-y-0 right-0 w-2/3"
          style={{
            background:
              "linear-gradient(90deg, transparent, color-mix(in oklch, var(--brand) 42%, transparent))",
          }}
        />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div>
            <h2 className="text-[30px] leading-tight font-normal text-ink-foreground">
              Need help? Ask a manager
            </h2>
            <p className="mt-1 text-[15px] text-ink-foreground/60">
              Your personal manager
            </p>
          </div>
          <a
            href={LINKS.telegram}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-brand px-10 py-3.5 text-[15px] font-semibold text-brand-foreground transition-[filter] hover:brightness-95"
          >
            Connect
          </a>
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {active && (
          <MediaDialog row={active} onClose={() => setActive(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function MenuRow({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[15px] transition-colors",
        active ? "bg-accent" : "hover:bg-accent/60",
      )}
    >
      {children}
    </button>
  );
}

function ShareButton() {
  return (
    <span className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-[15px] font-medium text-ink-foreground">
      Share
      <Share2 className="size-4" />
    </span>
  );
}

/** Generated thumbnail: no stock imagery, stays crisp at any size. */
function Thumb({ row }: { row: MediaRow }) {
  const theme = row.themeKey ?? "flagship";

  return (
    <span className={cn(`theme-${theme}`, "absolute inset-0 block bg-ink")}>
      <span
        aria-hidden
        className="absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 18%, color-mix(in oklch, var(--accent-project) 55%, transparent), transparent 62%)",
        }}
      />
      <span
        aria-hidden
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "repeating-linear-gradient(118deg, rgba(255,255,255,0.1) 0 2px, transparent 2px 11px)",
        }}
      />
      <span className="absolute inset-x-5 bottom-4 block truncate text-[13px] font-semibold tracking-wide text-white/85 uppercase">
        {row.projectSymbol ?? BRAND.wordmark}
      </span>
      <span className="absolute top-1/2 left-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/18 backdrop-blur transition-transform duration-300 group-hover:scale-110">
        <Play className="size-5 fill-white text-white" />
      </span>
    </span>
  );
}

function MediaDialog({
  row,
  onClose,
}: {
  row: MediaRow;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/45 p-4 backdrop-blur-sm sm:p-10"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[1100px] overflow-hidden rounded-2xl bg-surface-raised"
      >
        <div className="flex items-start gap-4 p-7">
          <div className="flex-1">
            <h2 className="text-[30px] leading-tight font-normal">
              {row.title}
            </h2>
            {row.summary && (
              <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
                {row.summary}
              </p>
            )}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <time className="mr-auto text-[15px] text-muted-foreground">
                {row.publishedAt}
              </time>
              {row.projectSlug && (
                <Link
                  href={`/tokens/${row.projectSlug}`}
                  className="rounded-xl bg-brand px-5 py-2.5 text-[15px] font-medium text-brand-foreground"
                >
                  Go to Product
                </Link>
              )}
              <ShareButton />
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent transition-colors hover:bg-accent/70"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="relative aspect-video">
          <Thumb row={row} />
        </div>
      </motion.div>
    </motion.div>
  );
}
