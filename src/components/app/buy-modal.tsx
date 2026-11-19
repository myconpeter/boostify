"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check, CheckCircle2, ChevronDown, ChevronLeft, Copy, Headphones, Loader2, RefreshCw, Users, X } from "lucide-react";
import qrcode from "qrcode-generator";

import {
  cancelMyOrderAction,
  createPaymentOrderAction,
  getPaymentOrderAction,
  simulatePaymentAction,
  type OrderView,
} from "@/lib/actions/purchase-actions";
import { CURRENCIES, METHODS, type Currency } from "@/lib/payments";
import { TokenIcon } from "@/components/token-icon";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const B = "text-[clamp(15px,0.95vw,18px)]";

export type BuyRequest = {
  product: string;
  pack: string;
  price: number;
  minimum: number;
  roundSlug: string;
  symbol?: string;
};

/** Opens the purchase modal from anywhere: openBuy({...}). */
export function openBuy(req: BuyRequest) {
  window.dispatchEvent(new CustomEvent<BuyRequest>("open-buy", { detail: req }));
}

export function BuyModal(_props: { demoMode?: boolean } = {}) {
  const [req, setReq] = useState<BuyRequest | null>(null);
  const [step, setStep] = useState(1);
  const [method, setMethod] = useState("payx");
  const [cur, setCur] = useState(CURRENCIES[0]);
  const [network, setNetwork] = useState(CURRENCIES[0].networks[0]);
  const [amount, setAmount] = useState("");
  const [codeOpen, setCodeOpen] = useState(false);
  const [order, setOrder] = useState<OrderView | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [creating, startCreate] = useTransition();
  const router = useRouter();

  useEffect(() => {
    const onOpen = (e: Event) => {
      setReq((e as CustomEvent<BuyRequest>).detail);
      setStep(1);
      setAmount("");
      setOrder(null);
      setErr(null);
    };
    window.addEventListener("open-buy", onOpen);
    return () => window.removeEventListener("open-buy", onOpen);
  }, []);

  useEffect(() => {
    if (!req) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setReq(null);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [req]);

  const usd = Number(amount) || 0;
  const tokens = req && req.price > 0 ? Math.floor(usd / req.price) : 0;
  const valid = req ? usd >= req.minimum : false;

  return (
    <AnimatePresence>
      {req && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/30 p-4 backdrop-blur-[3px]"
          onClick={() => setReq(null)}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.35, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[calc(100vh-32px)] w-full max-w-[640px] flex-col gap-2"
            role="dialog"
            aria-modal="true"
            aria-label="Collective purchase"
          >
            <div className="relative min-h-0 overflow-y-auto rounded-xl bg-white px-5 pt-6 pb-6 sm:px-8 sm:pt-8 sm:pb-8">
              <button type="button" onClick={() => setReq(null)} aria-label="Close" className="absolute top-2 right-5 flex size-12 sm:right-8 items-center justify-center rounded-lg bg-[#f6f7f9]">
                <X className="size-5" />
              </button>
              <h2 className="mt-14 text-[clamp(30px,2.2vw,42px)] text-[#252629]">Collective purchase</h2>

              <AnimatePresence mode="wait">
                <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }}>
                  {step === 1 && (
                    <>
                      <SilverBanner onEnter={() => setCodeOpen(true)} className="mt-6" />
                      <StepHead title="Pack details" step={1} />
                      <Summary req={req} />
                      <PrimaryBtn onClick={() => setStep(2)} className="mt-7">
                        Next
                      </PrimaryBtn>
                    </>
                  )}

                  {step === 2 && (
                    <>
                      <StepHead title="Payment details" step={2} className="mt-6" />
                      <SilverBanner onEnter={() => setCodeOpen(true)} className="mt-6" />
                      <p className="mt-8 text-[clamp(19px,1.25vw,24px)] text-[#252629]">Payment details</p>
                      <Select
                        className="mt-4"
                        value={method}
                        onChange={setMethod}
                        options={METHODS.map((m) => ({
                          value: m.id,
                          label: m.label,
                          icon: <MethodIcon id={m.id} />,
                          hint: m.id === "referral" ? "Balance = $0.00" : undefined,
                        }))}
                      />
                      <div className="mt-8 grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-[clamp(19px,1.25vw,24px)] text-[#252629]">Currency</p>
                          <Select
                            className="mt-4"
                            value={cur.code}
                            onChange={(v) => {
                              const c = CURRENCIES.find((x) => x.code === v)!;
                              setCur(c);
                              setNetwork(c.networks[0]);
                            }}
                            options={CURRENCIES.map((c) => ({ value: c.code, label: c.code, icon: <CoinDot c={c} />, badge: c.mult }))}
                          />
                        </div>
                        <div>
                          <p className="text-[clamp(19px,1.25vw,24px)] text-[#252629]">Network</p>
                          <Select className="mt-4" value={network} onChange={setNetwork} options={cur.networks.map((n) => ({ value: n, label: n }))} />
                        </div>
                      </div>
                      <label className="mt-6 flex h-14 items-center rounded-lg border border-[#eceef1] bg-[#f6f7f9] px-4 focus-within:border-[#252629]">
                        <input
                          inputMode="decimal"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))}
                          placeholder="Enter purchase amount"
                          className={cn(B, "flex-1 bg-transparent text-[#252629] outline-none placeholder:text-[#7b7e85]")}
                          aria-label="Purchase amount in USD"
                        />
                        {usd > 0 && (
                          <span className={cn(B, "text-[#252629] tabular-nums")}>
                            = {tokens.toLocaleString("en-US")} <span className="text-[#7b7e85]">{req.symbol ?? "ATQM"}</span>
                          </span>
                        )}
                      </label>
                      <p className={cn(B, "mt-3 text-[#7b7e85]")}>
                        The minimum purchase amount is {req.minimum.toLocaleString("en-US")} USDT for this offer. There is no maximum contribution.
                      </p>
                      {err && <p className="mt-4 rounded-md bg-[#fdecec] px-3 py-2 text-[14px] text-[#c4262e]">{err}</p>}
                      <PrimaryBtn
                        onClick={() =>
                          startCreate(async () => {
                            setErr(null);
                            const res = await createPaymentOrderAction({ roundSlug: req.roundSlug, amountUsd: usd, method, currency: cur.code, network });
                            if ("error" in res) return setErr(res.error);
                            if ("paidFromRewards" in res) {
                              setReq(null);
                              router.push(`/rounds/${res.roundSlug}/receipt?amount=${usd}`);
                              return;
                            }
                            setOrder(res.order);
                            setStep(3);
                          })
                        }
                        disabled={!valid || creating}
                        className="mt-10"
                      >
                        {creating ? "Preparing payment…" : "Next"}
                      </PrimaryBtn>
                      <BackBtn onClick={() => setStep(1)} />
                    </>
                  )}

                  {step === 3 && order && (
                    <PaymentStep req={req} tokens={tokens} cur={cur} order={order} onOrder={setOrder} onBack={() => setStep(2)} onClose={() => setReq(null)} />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3 rounded-xl bg-[#fff6c9] p-4 sm:flex-nowrap sm:gap-4 sm:p-6">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-white sm:size-16">
                <Headphones className="size-7 text-[#252629]" />
              </span>
              <div className="flex-1">
                <p className="text-[clamp(17px,1.25vw,24px)] leading-tight text-[#252629]">
                  Need help? <br className="hidden sm:block" />
                  Ask a manager
                </p>
                <p className={cn(B, "mt-1 text-[#7b7e85]")}>Your personal manager</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setReq(null);
                  window.dispatchEvent(new CustomEvent("open-contact"));
                }}
                className={cn(B, "btn-brand h-12 w-full rounded-full px-16 sm:h-14 sm:w-auto")}
              >
                Connect
              </button>
            </div>
          </motion.div>

          <SilverCodeDialog open={codeOpen} onClose={() => setCodeOpen(false)} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */

function PaymentStep({
  req,
  tokens,
  cur,
  order,
  onOrder,
  onBack,
  onClose,
}: {
  req: BuyRequest;
  tokens: number;
  cur: Currency;
  order: OrderView;
  onOrder: (o: OrderView) => void;
  onBack: () => void;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [busy, startBusy] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);

  // Poll until the payment is confirmed (provider webhook or admin).
  useEffect(() => {
    if (order.status !== "pending") return;
    const id = setInterval(async () => {
      const fresh = await getPaymentOrderAction(order.id);
      if (fresh && fresh.status !== order.status) onOrder(fresh);
    }, 5000);
    return () => clearInterval(id);
  }, [order.id, order.status, onOrder]);

  const paid = order.status === "paid";
  const closed = order.status === "cancelled" || order.status === "expired";

  return (
    <>
      <StepHead title="Payment" step={3} className="mt-6" />
      <Summary req={req} tokens={tokens} />
      <Tile className="mt-2" label="Total to pay" value={`$${order.amountUsd.toLocaleString("en-US")}`} />
      <Tile className="mt-2" label="Order reference" value={<span className="font-mono">{order.reference}</span>} />

      <div className={cn("mt-2 rounded-lg px-4 py-4", paid ? "bg-[#e7f8ee]" : "bg-[#f6f7f9]")}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className={cn(B, "text-[#7b7e85]")}>Payment status</span>
          <span className={cn(B, "flex items-center gap-2 rounded-lg bg-white px-4 py-2", paid ? "text-[#18a050]" : "text-[#7b7e85]")}>
            {paid ? <CheckCircle2 className="size-5" /> : closed ? <X className="size-5" /> : <RefreshCw className="size-5 animate-spin text-[#252629] [animation-duration:2.4s]" />}
            {paid ? "Payment confirmed" : closed ? "Order cancelled" : "Waiting for payment"}
          </span>
        </div>
        <p className={cn(B, "mt-4 max-w-[480px] text-[#7b7e85]")}>
          {paid
            ? "Your payment has been received and your tokens have been added to your balance."
            : closed
              ? "This order was cancelled. Go back to start a new one."
              : "We're waiting for your payment. The transaction status will update automatically once the payment is detected and confirmed."}
        </p>
        {paid && (
          <Link href={`/rounds/${req.roundSlug}/receipt?amount=${order.amountUsd}`} onClick={onClose} className={cn(B, "btn-brand mt-4 inline-flex h-12 items-center rounded-lg px-6")}>
            View receipt
          </Link>
        )}
      </div>

      {!paid && !closed && (
        <>
          <div className="mt-6 flex items-center gap-4">
            <Qr value={order.address} />
            <div className="min-w-0 flex-1">
              <p className="text-[clamp(19px,1.25vw,24px)] text-[#252629]">
                Address {order.currency}-{order.network.split(" ")[0]}
              </p>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(order.address);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  } catch {}
                }}
                className={cn(B, "mt-4 flex h-14 w-full items-center gap-3 rounded-lg bg-[#f6f7f9] px-4 text-left text-[#252629]")}
              >
                <span className="min-w-0 flex-1 truncate">{order.address}</span>
                {copied ? <Check className="size-4 text-[#18c25a]" /> : <Copy className="size-4 text-[#7b7e85]" />}
              </button>
            </div>
          </div>

          <div className="mt-6 rounded-lg bg-[#fffbe5] px-6 py-6">
            <p className={cn(B, "text-[#252629]")}>What do I need to do?</p>
            <ul className={cn(B, "mt-4 space-y-3 text-[#252629]")}>
              {[
                "Copy the wallet address above.",
                `Open your crypto wallet and select ${cur.code}.`,
                `Select the ${order.network} network.`,
                `Enter ${order.payAmount} ${order.currency} and send the payment.`,
                `Add the reference ${order.reference} to the payment note if your wallet allows it.`,
                "Wait for the transaction to be confirmed.",
                `This wallet address is only for receiving ${order.currency}. Sending any other cryptocurrency to this address will result in loss of assets.`,
              ].map((t) => (
                <li key={t} className="flex gap-2">
                  <span className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-[#f4cf03]" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {order.demo && (
            <div className="mt-4 rounded-lg border border-dashed border-[#c4c6cb] p-4">
              <p className="text-[13px] text-[#7b7e85]">Demo mode: no real payments are processed and the address above is a placeholder. Do not send funds. An admin can confirm this order, or simulate it here.</p>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  startBusy(async () => {
                    setMsg(null);
                    const r = await simulatePaymentAction(order.id);
                    if (r.error) return setMsg(r.error);
                    const fresh = await getPaymentOrderAction(order.id);
                    if (fresh) onOrder(fresh);
                  })
                }
                className="mt-3 inline-flex h-11 items-center gap-2 rounded-md bg-[#252629] px-4 text-[14px] text-white disabled:opacity-60"
              >
                {busy && <Loader2 className="size-4 animate-spin" />} Simulate confirmed payment
              </button>
            </div>
          )}
          {msg && <p className="mt-2 text-[13px] text-[#e5484d]">{msg}</p>}
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              startBusy(async () => {
                const r = await cancelMyOrderAction(order.id);
                if (r.error) return setMsg(r.error);
                const fresh = await getPaymentOrderAction(order.id);
                if (fresh) onOrder(fresh);
              })
            }
            className="mt-4 text-[14px] text-[#7b7e85] underline underline-offset-4 hover:text-[#252629]"
          >
            Cancel this order
          </button>
        </>
      )}

      {!paid && <BackBtn onClick={onBack} />}
    </>
  );
}

function Summary({ req, tokens }: { req: BuyRequest; tokens?: number }) {
  return (
    <div className="mt-6 grid gap-2 sm:grid-cols-2">
      <Tile
        label="Product"
        value={
          <span className="flex items-center gap-2">
            <TokenIcon slug="atqm" gradient="radial-gradient(circle at 40% 35%,#d9dade,#6d6f75 60%,#2a2b2f)" className="size-6" /> {req.product}
          </span>
        }
      />
      <Tile label="Pack" value={req.pack} />
      <Tile label="Price per token" value={`$${req.price}`} />
      {tokens === undefined ? <Tile label="Discount" value="0%" /> : <Tile label="Total tokens" value={`${tokens.toLocaleString("en-US")} ${req.symbol ?? "ATQM"}`} />}
    </div>
  );
}

function Tile({ label, value, className }: { label: string; value: React.ReactNode; className?: string }) {
  return (
    <div className={cn(B, "flex h-14 items-center justify-between gap-3 rounded-lg bg-[#f6f7f9] px-4", className)}>
      <span className="text-[#7b7e85]">{label}</span>
      <span className="text-right text-[#252629]">{value}</span>
    </div>
  );
}

function StepHead({ title, step, className }: { title: string; step: number; className?: string }) {
  return (
    <div className={cn("mt-8 flex items-center justify-between", className)}>
      <p className="text-[clamp(19px,1.25vw,24px)] text-[#252629]">{title}</p>
      <p className={cn(B, "text-[#252629]")}>
        Step {step} <span className="text-[#c4c6cb]">/ 3</span>
      </p>
    </div>
  );
}

function SilverBanner({ onEnter, className }: { onEnter: () => void; className?: string }) {
  return (
    <div className={cn("flex items-center justify-between gap-4 rounded-lg bg-[#fffbe5] p-4", className)}>
      <div>
        <p className={cn(B, "text-[#252629]")}>Have a Silver Code?</p>
        <p className="mt-1 text-[clamp(13px,0.85vw,16px)] text-[#c9b25c]">Use your code to apply the multiplier to your final ATQM allocation.</p>
      </div>
      <button type="button" onClick={onEnter} className={cn(B, "btn-brand h-12 shrink-0 rounded-lg px-5")}>
        Enter code
      </button>
    </div>
  );
}

function PrimaryBtn({ children, onClick, disabled, className }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; className?: string }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={cn(B, "h-14 w-full rounded-lg", disabled ? "bg-[#f6f7f9] text-[#b5b8bd]" : "btn-brand", className)}>
      {children}
    </button>
  );
}

function BackBtn({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={cn(B, "mt-4 flex h-14 w-full items-center justify-center gap-1 rounded-lg bg-[#f6f7f9] text-[#252629] hover:bg-[#eceef1]")}>
      <ChevronLeft className="size-4" /> Back
    </button>
  );
}

type Opt = { value: string; label: string; icon?: React.ReactNode; badge?: string; hint?: string };

function Select({ value, onChange, options, className }: { value: string; onChange: (v: string) => void; options: Opt[]; className?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const c = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", c);
    return () => document.removeEventListener("mousedown", c);
  }, [open]);
  const cur = options.find((o) => o.value === value) ?? options[0];
  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={cn(B, "flex h-14 w-full items-center gap-2 rounded-lg px-4 text-[#252629]", open ? "bg-[#eceef1]" : "bg-[#f6f7f9]")}
      >
        {cur.icon}
        {cur.label}
        {cur.badge && <Badge>{cur.badge}</Badge>}
        <ChevronDown className={cn("ml-auto size-5 transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute top-[calc(100%+6px)] z-30 max-h-[300px] w-full overflow-y-auto rounded-lg border border-[#eceef1] bg-white p-1 shadow-[0_20px_50px_-20px_rgb(0_0_0/.25)]"
          >
            {options.map((o) => (
              <li key={o.value} className="border-b border-[#eceef1] last:border-b-0">
                <button
                  type="button"
                  onClick={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  className={cn(B, "flex h-[52px] w-full items-center gap-2 rounded-md px-3 text-left text-[#252629] hover:bg-[#f6f7f9]", o.value === value && "bg-[#f6f7f9]")}
                >
                  {o.icon}
                  {o.label}
                  {o.badge && <Badge>{o.badge}</Badge>}
                  {o.hint && <span className="ml-auto text-[0.9em] text-[#9a9da4]">{o.hint}</span>}
                  {o.value === value && !o.hint && <Check className="ml-auto size-4" />}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full bg-[#f4cf03] px-2 py-0.5 text-[0.75em] text-[#252629]">{children}</span>;
}

function CoinDot({ c }: { c: Currency }) {
  return (
    <span className="flex size-6 items-center justify-center rounded-full text-[11px] font-bold text-white" style={{ background: c.color }}>
      {c.code === "USDT" ? "₮" : c.code === "BTC" ? "₿" : c.code === "ETH" ? "Ξ" : c.code === "USDC" ? "$" : c.code[0]}
    </span>
  );
}

function MethodIcon({ id }: { id: string }) {
  if (id === "referral") return <Users className="size-5 fill-[#252629] text-[#252629]" />;
  if (id === "tronlink")
    return (
      <span className="flex size-6 items-center justify-center rounded-sm bg-[#2b59ff]">
        <svg viewBox="0 0 16 16" className="size-4" fill="white" aria-hidden>
          <path d="M2 3l12 2-6 9z" />
        </svg>
      </span>
    );
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
      <path d="M3 3l7 9-7 9h4l5-6.5L17 21h4l-7-9 7-9h-4l-5 6.5L7 3z" fill="#18c25a" />
    </svg>
  );
}

function Qr({ value }: { value: string }) {
  const svg = useMemo(() => {
    const q = qrcode(0, "M");
    q.addData(value);
    q.make();
    return q.createSvgTag({ cellSize: 3, margin: 0, scalable: true });
  }, [value]);
  return <div className="size-[104px] shrink-0 [&_svg]:size-full" aria-label="Payment address QR code" dangerouslySetInnerHTML={{ __html: svg }} />;
}

function SilverCodeDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(e) => { e.stopPropagation(); onClose(); }} className="fixed inset-0 z-[96] flex items-center justify-center bg-black/30 p-4">
          <motion.div initial={{ scale: 0.97, y: 10 }} animate={{ scale: 1, y: 0 }} onClick={(e) => e.stopPropagation()} className="relative w-full max-w-[520px] rounded-xl bg-white p-8" role="dialog" aria-label="Silver Code">
            <button type="button" onClick={onClose} aria-label="Close" className="absolute top-4 right-4 flex size-12 items-center justify-center rounded-lg bg-[#f6f7f9]">
              <X className="size-5" />
            </button>
            <h3 className="text-[30px] text-[#252629]">Silver Code</h3>
            <p className={cn(B, "mt-2 text-[#7b7e85]")}>Enter the code you received after your silver sale was confirmed.</p>
            <input
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setMsg(null);
              }}
              placeholder="ABCD-EFGH-IJKL"
              className={cn(B, "mt-6 h-14 w-full rounded-lg bg-[#f6f7f9] px-4 outline-none placeholder:text-[#9a9da4]")}
            />
            {msg && <p className="mt-2 text-[14px] text-[#e5484d]">{msg}</p>}
            <button
              type="button"
              disabled={!code.trim()}
              onClick={() => setMsg("This Silver Code is not valid or has already been used.")}
              className={cn(B, "mt-6 h-14 w-full rounded-lg", code.trim() ? "btn-brand" : "bg-[#f6f7f9] text-[#b5b8bd]")}
            >
              Apply code
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
