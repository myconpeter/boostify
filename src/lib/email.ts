import "server-only";

import { BRAND } from "@/lib/brand";

/**
 * Transactional email through Resend's HTTP API.
 *
 * Without RESEND_API_KEY (local dev) nothing is sent: the message, including
 * any code, is printed to the server console instead.
 * A failed send never throws, so an email outage can't break a purchase or login.
 */

const FROM = process.env.EMAIL_FROM ?? `${BRAND.name} <no-reply@atomquantumvault.org>`;

export function appUrl(path = "") {
  const base = (process.env.APP_URL ?? process.env.AUTH_URL ?? "https://atomquantumvault.org").replace(/\/$/, "");
  return `${base}${path}`;
}

type Mail = { to: string; subject: string; html: string; text: string };

export async function sendEmail(mail: Mail): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.info(`\n[email] (not sent, RESEND_API_KEY unset)\nTo: ${mail.to}\nSubject: ${mail.subject}\n${mail.text}\n`);
    return true;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [mail.to], subject: mail.subject, html: mail.html, text: mail.text }),
    });
    if (!res.ok) {
      console.error(`[email] Resend rejected "${mail.subject}" to ${mail.to}: ${res.status} ${await res.text()}`);
      if (process.env.NODE_ENV !== "production") console.info(`[email] dev copy:\n${mail.text}\n`);
      return false;
    }
    return true;
  } catch (err) {
    console.error(`[email] send failed for "${mail.subject}":`, err);
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* Layout                                                              */
/* ------------------------------------------------------------------ */

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Block = { p: string } | { code: string } | { button: { label: string; href: string } } | { rows: [string, string][] };

function render(title: string, blocks: Block[]) {
  const body = blocks
    .map((b) => {
      if ("p" in b) return `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#3a3c40">${esc(b.p)}</p>`;
      if ("code" in b)
        return `<p style="margin:8px 0 24px;font-size:34px;letter-spacing:10px;font-weight:700;color:#111;font-family:ui-monospace,Menlo,monospace">${esc(b.code)}</p>`;
      if ("button" in b)
        return `<p style="margin:8px 0 24px"><a href="${esc(b.button.href)}" style="display:inline-block;background:#111;color:#fff;text-decoration:none;padding:12px 22px;border-radius:8px;font-size:15px">${esc(b.button.label)}</a></p>`;
      return `<table style="width:100%;border-collapse:collapse;margin:0 0 20px;font-size:14px">${b.rows
        .map(([k, v]) => `<tr><td style="padding:8px 0;color:#7b7e85;border-bottom:1px solid #eee">${esc(k)}</td><td style="padding:8px 0;text-align:right;color:#111;border-bottom:1px solid #eee;word-break:break-all">${esc(v)}</td></tr>`)
        .join("")}</table>`;
    })
    .join("");

  const html = `<!doctype html><html><body style="margin:0;background:#f4f5f7;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif">
<div style="max-width:520px;margin:0 auto;padding:32px 16px">
<p style="margin:0 0 20px;font-weight:800;letter-spacing:-0.02em;font-size:16px;color:#111">${esc(BRAND.wordmark)}</p>
<div style="background:#fff;border-radius:12px;padding:28px">
<h1 style="margin:0 0 16px;font-size:22px;font-weight:600;color:#111">${esc(title)}</h1>
${body}
</div>
<p style="margin:20px 0 0;font-size:12px;color:#9a9da3">You're receiving this because of activity on your ${esc(BRAND.name)} account. If this wasn't you, reply to this email or contact support.</p>
</div></body></html>`;

  const text = [
    title,
    "",
    ...blocks.map((b) =>
      "p" in b ? b.p : "code" in b ? `Code: ${b.code}` : "button" in b ? `${b.button.label}: ${b.button.href}` : b.rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
    ),
  ].join("\n\n");

  return { html, text };
}

const mail = (to: string, subject: string, blocks: Block[]) => sendEmail({ to, subject, ...render(subject, blocks) });

const usd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/* ------------------------------------------------------------------ */
/* Messages                                                            */
/* ------------------------------------------------------------------ */

export const emails = {
  verifyCode: (to: string, code: string) =>
    mail(to, `Your ${BRAND.name} verification code`, [
      { p: "Use this code to confirm your email address. It expires in 10 minutes." },
      { code },
      { p: "If you didn't create an account, you can ignore this email." },
    ]),

  welcome: (to: string, name: string | null) =>
    mail(to, `Welcome to ${BRAND.name}`, [
      { p: `Hi ${name || "there"}, your email is confirmed and your account is ready.` },
      { button: { label: "Go to your dashboard", href: appUrl("/dashboard") } },
    ]),

  resetCode: (to: string, code: string) =>
    mail(to, `Reset your ${BRAND.name} password`, [
      { p: "Use this code to set a new password. It expires in 10 minutes." },
      { code },
      { p: "If you didn't ask to reset your password, ignore this email. Your password stays the same." },
    ]),

  passwordChanged: (to: string) =>
    mail(to, "Your password was changed", [
      { p: `The password for your ${BRAND.name} account was just changed.` },
      { p: "If you didn't do this, reset your password now and contact support." },
      { button: { label: "Reset password", href: appUrl("/reset-password") } },
    ]),

  newSignIn: (to: string, when: Date, ua: string | null) =>
    mail(to, `New sign-in to your ${BRAND.name} account`, [
      { p: "Your account was just signed in to." },
      { rows: [["Time (UTC)", when.toISOString().replace("T", " ").slice(0, 16)], ["Device", ua ? ua.slice(0, 120) : "Unknown"]] },
      { p: "If this wasn't you, change your password right away." },
      { button: { label: "Reset password", href: appUrl("/reset-password") } },
    ]),

  orderCreated: (to: string, o: { reference: string; amountUsd: number; payAmount: string; currency: string; network: string; address: string }) =>
    mail(to, `Awaiting payment: order ${o.reference}`, [
      { p: "We've created your order. Send the exact amount below to complete it. We'll email you again as soon as the payment is confirmed." },
      {
        rows: [
          ["Reference", o.reference],
          ["Order total", usd(o.amountUsd)],
          ["Send", `${o.payAmount} ${o.currency}`],
          ["Network", o.network],
          ["Address", o.address],
        ],
      },
      { p: "Only send on the network shown. Payments sent on another network can be lost." },
      { button: { label: "View order", href: appUrl("/dashboard") } },
    ]),

  paymentConfirmed: (to: string, o: { reference: string; amountUsd: number; round?: string | null }) =>
    mail(to, `Payment confirmed: order ${o.reference}`, [
      { p: "Your payment has been confirmed and your tokens have been credited to your account." },
      { rows: [["Reference", o.reference], ["Amount", usd(o.amountUsd)], ...(o.round ? [["Round", o.round] as [string, string]] : [])] },
      { button: { label: "View portfolio", href: appUrl("/dashboard") } },
    ]),

  paymentCancelled: (to: string, o: { reference: string; amountUsd: number; reason: string }) =>
    mail(to, `Order ${o.reference} was cancelled`, [
      { p: "Your payment order has been cancelled." },
      { rows: [["Reference", o.reference], ["Amount", usd(o.amountUsd)], ["Reason", o.reason]] },
      { p: "If you already sent funds for this order, reply to this email with your transaction hash and we'll sort it out." },
    ]),
};
