"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";

import {
  adjustWalletAction,
  cancelPaymentAction,
  confirmPaymentAction,
  saveWalletAddressAction,
  setEndDateAction,
  deleteUserAction,
  updateUserAction,
  setUserDisabledAction,
  type AdminState,
} from "@/lib/actions/admin-actions";
import { cn } from "@/lib/utils";

const input = "h-11 w-full rounded-lg border border-[#eceef1] bg-[#f6f7f9] px-3 text-[14px] outline-none focus:border-[#252629]";

function Result({ state }: { state: AdminState }) {
  if (state.error) return <p role="alert" className="rounded-md bg-[#fdecec] px-3 py-2 text-[13px] text-[#c4262e]">{state.error}</p>;
  if (state.ok) return <p role="status" className="rounded-md bg-[#e7f8ee] px-3 py-2 text-[13px] text-[#18a050]">{state.ok}</p>;
  return null;
}

function Submit({ pending, children, tone = "brand", className }: { pending: boolean; children: React.ReactNode; tone?: "brand" | "dark" | "danger" | "grey"; className?: string }) {
  const t = { brand: "btn-brand", dark: "bg-[#252629] text-white", danger: "bg-[#c4262e] text-white", grey: "bg-[#f6f7f9] text-[#252629]" }[tone];
  return (
    <button type="submit" disabled={pending} className={cn("inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-[14px] disabled:opacity-60", t, className)}>
      {pending && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

/** Top up or deduct a user's wallet / referral balance, with a required reason. */
export function AdjustWalletForm({ userId }: { userId: string }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(adjustWalletAction, {});
  const [direction, setDirection] = useState<"credit" | "debit">("credit");
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) form.current?.reset();
  }, [state]);
  return (
    <form ref={form} action={action} className="space-y-3 p-5">
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="direction" value={direction} />
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#f6f7f9] p-1 text-[14px]">
        {(["credit", "debit"] as const).map((d) => (
          <button key={d} type="button" onClick={() => setDirection(d)} className={cn("rounded-md py-2", direction === d ? "bg-white text-[#252629] shadow-sm" : "text-[#7b7e85]")}>
            {d === "credit" ? "Top up" : "Deduct"}
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-[13px] text-[#7b7e85]">
          Balance
          <select name="balance" className={cn(input, "mt-1")} defaultValue="available">
            <option value="available">Wallet (available)</option>
            <option value="rewards">Referral balance</option>
          </select>
        </label>
        <label className="block text-[13px] text-[#7b7e85]">
          Amount (USD)
          <input name="amountUsd" inputMode="decimal" required placeholder="e.g. 1000" className={cn(input, "mt-1")} />
        </label>
      </div>
      <label className="block text-[13px] text-[#7b7e85]">
        Reason (saved to the audit log)
        <input name="reason" required minLength={3} placeholder="e.g. Bank transfer received 19 Nov, ref 4471" className={cn(input, "mt-1")} />
      </label>
      <Result state={state} />
      <Submit pending={pending} tone={direction === "credit" ? "brand" : "dark"} className="w-full">
        {direction === "credit" ? "Top up balance" : "Deduct from balance"}
      </Submit>
    </form>
  );
}

export function DisableUserForm({ userId, disabled }: { userId: string; disabled: boolean }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(setUserDisabledAction, {});
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="disable" value={disabled ? "0" : "1"} />
      {!disabled && <input name="reason" placeholder="Reason for disabling" className={input} />}
      <Result state={state} />
      <Submit pending={pending} tone={disabled ? "grey" : "danger"} className="w-full">
        {disabled ? "Enable account" : "Disable account"}
      </Submit>
    </form>
  );
}


/** Confirm / cancel controls for one pending payment order. */
export function PaymentControls({ orderId }: { orderId: string }) {
  const [mode, setMode] = useState<"idle" | "confirm" | "cancel">("idle");
  const [cState, confirmAction, cPending] = useActionState<AdminState, FormData>(confirmPaymentAction, {});
  const [xState, cancelAction, xPending] = useActionState<AdminState, FormData>(cancelPaymentAction, {});
  if (cState.ok || xState.ok) return <Result state={cState.ok ? cState : xState} />;
  if (mode === "idle")
    return (
      <div className="flex gap-2">
        <button type="button" onClick={() => setMode("confirm")} className="btn-brand h-9 rounded-md px-3 text-[13px]">
          Confirm
        </button>
        <button type="button" onClick={() => setMode("cancel")} className="h-9 rounded-md bg-[#f6f7f9] px-3 text-[13px] text-[#252629]">
          Cancel
        </button>
      </div>
    );
  if (mode === "confirm")
    return (
      <form action={confirmAction} className="min-w-[240px] space-y-2">
        <input type="hidden" name="orderId" value={orderId} />
        <input name="txHash" placeholder="Transaction hash (optional)" className={cn(input, "h-9")} />
        <input name="note" placeholder="Note (optional)" className={cn(input, "h-9")} />
        <Result state={cState} />
        <div className="flex gap-2">
          <Submit pending={cPending} className="h-9">Confirm payment</Submit>
          <button type="button" onClick={() => setMode("idle")} className="h-9 px-2 text-[13px] text-[#7b7e85]">Back</button>
        </div>
      </form>
    );
  return (
    <form action={cancelAction} className="min-w-[240px] space-y-2">
      <input type="hidden" name="orderId" value={orderId} />
      <input name="reason" required minLength={3} placeholder="Reason for cancelling" className={cn(input, "h-9")} />
      <Result state={xState} />
      <div className="flex gap-2">
        <Submit pending={xPending} tone="danger" className="h-9">Cancel order</Submit>
        <button type="button" onClick={() => setMode("idle")} className="h-9 px-2 text-[13px] text-[#7b7e85]">Back</button>
      </div>
    </form>
  );
}

/** Edit one receiving address (currency + network) on /admin/wallets. */
export function WalletAddressForm({ currency, network, address, saved, enabled }: { currency: string; network: string; address: string; saved: boolean; enabled: boolean }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(saveWalletAddressAction, {});
  const [value, setValue] = useState(address);
  const [confirmRemove, setConfirmRemove] = useState(false);
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="currency" value={currency} />
      <input type="hidden" name="network" value={network} />
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          name="address"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-label={`${currency} ${network} address`}
          placeholder="Paste the receiving address"
          spellCheck={false}
          autoComplete="off"
          className={cn(input, "font-mono text-[13px] sm:flex-1")}
        />
        <div className="flex gap-2">
          <Submit pending={pending} className="flex-1 sm:flex-none" >
            Save
          </Submit>
          {saved && (
            <button type="submit" name="intent" value="toggle" disabled={pending} className="h-11 rounded-lg bg-[#f6f7f9] px-4 text-[14px] text-[#252629] disabled:opacity-60">
              {enabled ? "Turn off" : "Turn on"}
            </button>
          )}
          {saved &&
            (confirmRemove ? (
              <button type="submit" name="intent" value="remove" disabled={pending} className="h-11 rounded-lg bg-[#c4262e] px-4 text-[14px] text-white disabled:opacity-60">
                Confirm remove
              </button>
            ) : (
              <button type="button" onClick={() => setConfirmRemove(true)} className="h-11 rounded-lg px-3 text-[14px] text-[#c4262e]">
                Remove
              </button>
            ))}
        </div>
      </div>
      <Result state={state} />
    </form>
  );
}

/** Edit a user's name, username, email, verified flag, and optionally set a new password. */
export function EditUserForm({ userId, name, handle, email, emailVerified }: { userId: string; name: string; handle: string; email: string; emailVerified: boolean }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(updateUserAction, {});
  return (
    <form action={action} className="space-y-3 p-5">
      <input type="hidden" name="userId" value={userId} />
      <label className="block text-[13px] text-[#7b7e85]">
        Name
        <input name="name" defaultValue={name} className={cn(input, "mt-1")} />
      </label>
      <label className="block text-[13px] text-[#7b7e85]">
        Username
        <input name="handle" defaultValue={handle} required className={cn(input, "mt-1")} />
      </label>
      <label className="block text-[13px] text-[#7b7e85]">
        Email
        <input name="email" type="email" defaultValue={email} required className={cn(input, "mt-1")} />
      </label>
      <label className="block text-[13px] text-[#7b7e85]">
        Email verified
        <select name="emailVerified" defaultValue={emailVerified ? "1" : "0"} className={cn(input, "mt-1")}>
          <option value="1">Yes</option>
          <option value="0">No</option>
        </select>
      </label>
      <label className="block text-[13px] text-[#7b7e85]">
        New password <span className="text-[#b5b8bd]">(leave empty to keep)</span>
        <input name="newPassword" type="text" autoComplete="off" className={cn(input, "mt-1")} />
      </label>
      <Result state={state} />
      <Submit pending={pending} tone="dark" className="w-full">
        Save details
      </Submit>
    </form>
  );
}

/** Permanently delete a user. Two steps: open the prompt, then type the email to confirm. */
export function DeleteUserForm({ userId, confirmText }: { userId: string; confirmText: string }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(deleteUserAction, {});
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  if (!open)
    return (
      <div className="space-y-3 p-5">
        <p className="text-[13px] text-[#7b7e85]">Removes the account and everything tied to it. This can&apos;t be undone. To only block access, disable the account instead.</p>
        <button type="button" onClick={() => setOpen(true)} className="h-11 w-full rounded-lg border border-[#f3c6c8] text-[14px] text-[#c4262e] hover:bg-[#fdecec]">
          Delete user…
        </button>
      </div>
    );
  return (
    <form action={action} className="space-y-3 p-5" role="alertdialog" aria-label="Confirm delete">
      <input type="hidden" name="userId" value={userId} />
      <div className="rounded-lg bg-[#fdecec] px-3 py-3 text-[13px] text-[#8c1d23]">
        <p className="font-medium">Delete this user permanently?</p>
        <p className="mt-1">Their login, wallet balances, tokens, purchases, payment orders and history will be erased. Round totals stay as they are. A copy of their details is kept in the audit log.</p>
      </div>
      <label className="block text-[13px] text-[#7b7e85]">
        Type <span className="font-mono text-[#252629]">{confirmText}</span> to confirm
        <input name="confirm" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" className={cn(input, "mt-1")} />
      </label>
      <input name="reason" placeholder="Reason (optional)" className={input} />
      <Result state={state} />
      <div className="flex gap-2">
        <Submit pending={pending} tone="danger" className="flex-1">
          {typed.trim().toLowerCase() === confirmText.toLowerCase() ? "Delete forever" : "Type to confirm"}
        </Submit>
        <button type="button" onClick={() => { setOpen(false); setTyped(""); }} className="h-11 rounded-lg bg-[#f6f7f9] px-4 text-[14px] text-[#252629]">
          Keep
        </button>
      </div>
    </form>
  );
}

/** Date picker + Save for a round's closing date or the Legion Race deadline. */
export function EndDateForm({ kind, slug, current, closed }: { kind: "round" | "event"; slug: string; current: string; closed: boolean }) {
  const [state, action, pending] = useActionState<AdminState, FormData>(setEndDateAction, {});
  return (
    <form action={action} className="w-full space-y-1.5 sm:min-w-[240px]">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="slug" value={slug} />
      <div className="flex gap-2">
        <input type="date" name="date" required defaultValue={current.slice(0, 10)} aria-label={kind === "round" ? "Closing date" : "Deadline"} className={cn(input, "h-10 min-w-0 flex-1")} />
        <Submit pending={pending} tone="dark" className="h-10">
          Save
        </Submit>
      </div>
      <p className="text-[12px] text-[#9a9da4]">Ends at the end of this day (UTC).</p>
      {!state.ok && !state.error && closed && <p className="text-[12px] text-[#c4262e]">{kind === "round" ? "Closed: buyers cannot purchase. Pick a later date to reopen." : "Ended. Pick a later date to restart."}</p>}
      <Result state={state} />
    </form>
  );
}
