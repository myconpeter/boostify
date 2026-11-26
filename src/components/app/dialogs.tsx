"use client";

import { useActionState, useEffect, useState } from "react";
import { changePasswordAction, type PasswordState } from "@/lib/actions/profile-actions";
import { AnimatePresence, motion } from "motion/react";
import { Gift, X } from "lucide-react";

import { cn } from "@/lib/utils";

const B = "text-[clamp(15px,0.95vw,18px)]";
const EASE = [0.22, 1, 0.36, 1] as const;

/** Shared small modal frame used by the app's dialogs. */
export function Modal({ open, onClose, title, subtitle, children }: { open: boolean; onClose: () => void; title: string; subtitle?: string; children: React.ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4">
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.3, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[520px] rounded-xl bg-white p-8"
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <button type="button" onClick={onClose} aria-label="Close" className="absolute top-4 right-4 flex size-12 items-center justify-center rounded-lg bg-[#f6f7f9]">
              <X className="size-5" />
            </button>
            <h2 className="pr-14 text-[30px] text-[#252629]">{title}</h2>
            {subtitle && <p className={cn(B, "mt-2 text-[#7b7e85]")}>{subtitle}</p>}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="mt-7 block">
      <span className="text-[22px] text-[#252629]">{label}</span>
      <input {...props} className={cn(B, "mt-3 h-14 w-full rounded-lg border border-transparent bg-[#f6f7f9] px-4 text-[#252629] outline-none placeholder:text-[#9a9da4] focus:border-[#252629]")} />
    </label>
  );
}

function Submit({ ready, children, onClick }: { ready: boolean; children: React.ReactNode; onClick?: () => void }) {
  return (
    <button type="button" disabled={!ready} onClick={onClick} className={cn(B, "mt-8 h-14 w-full rounded-lg", ready ? "btn-brand" : "bg-[#f6f7f9] text-[#b5b8bd]")}>
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */

export function GiftButton() {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn(B, "btn-brand inline-flex h-14 items-center gap-2 rounded-lg px-5")}>
        <Gift className="size-5" /> Activate a gift
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Activate a gift" subtitle="Enter the code from the person who bought this pack for you.">
        <Field
          label="Gift code"
          placeholder="ABCD-EFGH-IJKL"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setMsg(null);
          }}
        />
        {msg && <p className="mt-2 text-[14px] text-[#e5484d]">{msg}</p>}
        <Submit ready={code.trim().length > 0} onClick={() => setMsg("This gift code is not valid or has already been used.")}>
          Check code
        </Submit>
      </Modal>
    </>
  );
}

/* Email + account security. Sending verification codes needs an email
   provider, which is not wired yet, so "Send code" reports that. */
export function EmailButton({ email }: { email: string | null }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn(B, "h-14 w-[200px] rounded-lg bg-[#f6f7f9] text-[#252629] hover:bg-[#eceef1]")}>
        {email ? "Change" : "Add"}
      </button>
      <EmailDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function EmailDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [email, setEmail] = useState("");
  const [marketing, setMarketing] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  return (
    <Modal open={open} onClose={onClose} title="Add your email" subtitle="We'll send a code to confirm this address is yours.">
      <Field label="Email" type="email" placeholder="e.g. john@gmail.com" value={email} onChange={(e) => { setEmail(e.target.value); setMsg(null); }} autoComplete="email" />
      <label className="mt-6 flex cursor-pointer gap-3">
        <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="mt-1 size-5 shrink-0 accent-[#252629]" style={{ borderRadius: 6 }} />
        <span>
          <span className={cn(B, "block text-[#7b7e85]")}>I&apos;d like to receive marketing emails from Atom Quantum Vault about product updates, exclusive offers and special purchases. I can unsubscribe at any time.</span>
          <span className="mt-2 block text-[14px] text-[#b5b8bd]">Your choice won&apos;t affect access to your account.</span>
        </span>
      </label>
      {msg && <p className="mt-3 text-[14px] text-[#8a6a00]">{msg}</p>}
      <Submit ready={valid} onClick={() => setMsg("Email verification is not connected yet in this build.")}>
        Send code
      </Submit>
      <button type="button" onClick={onClose} className={cn(B, "mt-4 w-full py-2 text-[#252629]")}>
        Back
      </button>
    </Modal>
  );
}

export function PasswordButton({ email, hasPassword }: { email: string | null; hasPassword: boolean }) {
  const [open, setOpen] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cn(B, "h-14 w-[200px] rounded-lg bg-[#f6f7f9] text-[#252629] hover:bg-[#eceef1]")}>
        {hasPassword ? "Edit" : "Set"}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Account security" subtitle="Email, verification and password for this account.">
        {email ? (
          <>
            <p className={cn(B, "mt-6 text-[#252629]")}>{email}</p>
            <PasswordForm hasPassword={hasPassword} />
          </>
        ) : (
          <>
            <p className={cn(B, "mt-6 text-[#252629]")}>No email linked</p>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setEmailOpen(true);
              }}
              className={cn(B, "mt-4 flex h-14 w-full items-center rounded-lg bg-[#f6f7f9] px-4 text-[#252629] hover:bg-[#eceef1]")}
            >
              Add email
            </button>
            <PasswordForm hasPassword={hasPassword} />
          </>
        )}
      </Modal>
      <EmailDialog open={emailOpen} onClose={() => setEmailOpen(false)} />
    </>
  );
}

function PasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const [state, action, pending] = useActionState<PasswordState, FormData>(changePasswordAction, {});
  const input = cn(B, "mt-2 h-12 w-full rounded-lg border border-transparent bg-[#f6f7f9] px-4 outline-none focus:border-[#252629]");
  if (state.ok) return <p className={cn(B, "mt-6 rounded-lg bg-[#e7f8ee] px-4 py-3 text-[#18a050]")}>Your password has been updated.</p>;
  return (
    <form action={action} className="mt-6 space-y-3 border-t border-[#eceef1] pt-5">
      <p className={cn(B, "text-[#252629]")}>{hasPassword ? "Change password" : "Set a password"}</p>
      {hasPassword && <input name="currentPassword" type="password" autoComplete="current-password" placeholder="Current password" className={input} required />}
      <input name="newPassword" type="password" autoComplete="new-password" placeholder="New password (8+ characters, a letter and a number)" className={input} required />
      <input name="confirmPassword" type="password" autoComplete="new-password" placeholder="Repeat new password" className={input} required />
      {state.error && <p className="text-[14px] text-[#e5484d]">{state.error}</p>}
      <button type="submit" disabled={pending} className={cn(B, "btn-brand h-12 w-full rounded-lg disabled:opacity-60")}>
        {pending ? "Saving…" : "Save password"}
      </button>
    </form>
  );
}
