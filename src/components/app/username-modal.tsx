"use client";

import { useActionState, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

import { setUsernameAction, type UsernameState } from "@/lib/actions/profile-actions";
import { cn } from "@/lib/utils";

/** "Choose a username" prompt shown to accounts without a handle (e.g. Google sign-ups). */
export function UsernameModal() {
  const [open, setOpen] = useState(true);
  const [value, setValue] = useState("");
  const [state, action, pending] = useActionState<UsernameState, FormData>(setUsernameAction, {});
  const show = open && !state.ok;
  const ready = value.trim().length > 0 && !pending;

  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4">
          <motion.form
            action={action}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[520px] rounded-xl bg-white p-8"
            role="dialog"
            aria-modal="true"
            aria-labelledby="username-title"
          >
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="absolute top-4 right-4 flex size-12 items-center justify-center rounded-lg bg-[#f6f7f9]">
              <X className="size-5" />
            </button>
            <h2 id="username-title" className="text-[30px] text-[#252629]">Choose a username</h2>
            <p className="mt-2 text-[17px] text-[#7b7e85]">This name is shown on your profile and in referrals.</p>
            <label htmlFor="username" className="mt-7 block text-[22px] text-[#252629]">
              Username
            </label>
            <input
              id="username"
              name="username"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="e.g. john"
              autoComplete="username"
              autoFocus
              className="mt-3 h-14 w-full rounded-lg border border-transparent bg-[#f6f7f9] px-4 text-[17px] text-[#252629] outline-none placeholder:text-[#9a9da4] focus:border-[#252629]"
            />
            {state.error && <p className="mt-2 text-[14px] text-[#e5484d]">{state.error}</p>}
            <button
              type="submit"
              disabled={!ready}
              className={cn("mt-8 h-14 w-full rounded-lg text-[18px] transition-colors", ready ? "btn-brand" : "bg-[#f6f7f9] text-[#b5b8bd]")}
            >
              {pending ? "Saving…" : "Continue"}
            </button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
