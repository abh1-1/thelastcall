"use client";

import { useState } from "react";
import { BrandMark, WhatsAppIcon } from "./BrandIcons";

export type UpiLink = {
  id: string;
  name: string;
  brand: "upi" | "gpay" | "phonepe" | "paytm";
  href: string;
};

export default function PayPanel({
  ids,
  amountLabel,
  qrSvg,
  links,
  whatsappHref,
  claimed,
  paid,
}: {
  ids: string[];
  amountLabel: string;
  qrSvg: string | null;
  links: UpiLink[];
  whatsappHref: string;
  claimed: boolean;
  paid: boolean;
}) {
  const [isClaimed, setIsClaimed] = useState(claimed);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function markSent() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/payments/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      if (!res.ok) throw new Error("claim failed");
      setIsClaimed(true);
    } catch {
      setError("We couldn't save that just now — send the screenshot on WhatsApp anyway.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      id="pay"
      className="pay-card card overflow-hidden border-acid/25"
      aria-labelledby="pay-heading"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 bg-[radial-gradient(120%_140%_at_0%_0%,rgba(216,255,62,0.13),transparent_60%)] p-6">
        <div>
          <p className="kicker">
            <span className="h-px w-6 bg-acid" /> Pay by UPI
          </p>
          <h2 id="pay-heading" className="display mt-2 text-3xl sm:text-4xl">
            {paid ? (
              <span className="text-acid">Payment received</span>
            ) : isClaimed ? (
              <span className="text-acid">Screenshot sent</span>
            ) : (
              <>
                Scan. Pay. <span className="text-pink">Screenshot.</span>
              </>
            )}
          </h2>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase tracking-[0.2em] text-ash">
            {paid ? "Paid" : isClaimed ? "Sent for verification" : "Amount due"}
          </p>
          <p className="display mt-1 text-4xl text-acid">{amountLabel}</p>
        </div>
      </div>

      {paid ? (
        <div className="p-6">
          <p className="text-sm text-ash">
            We&apos;re all square. Your passes below are confirmed — carry them plus a photo ID to
            the gate.
          </p>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="btn btn-wa mt-5"
          >
            <WhatsAppIcon className="h-4 w-4" /> Chat with the team
          </a>
        </div>
      ) : (
        <>
          <div className="grid gap-7 p-6 sm:grid-cols-[minmax(0,220px)_1fr] sm:items-start">
            <div>
              {qrSvg ? (
                <div className="rounded-2xl bg-white p-3 shadow-[0_20px_60px_-25px_rgba(216,255,62,0.45)]">
                  <div className="pay-qr" dangerouslySetInnerHTML={{ __html: qrSvg }} />
                </div>
              ) : null}
              <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-ash">
                Scan with any UPI app
              </p>
            </div>

            <div>
              <ol className="space-y-3 text-sm">
                {[
                  {
                    n: "01",
                    t: "Pay the exact amount",
                    b: "Use the QR, or tap your app below. The amount and reference are filled in for you.",
                  },
                  {
                    n: "02",
                    t: "Screenshot the confirmation",
                    b: "Any screenshot with the amount, UPI reference and time is fine.",
                  },
                  {
                    n: "03",
                    t: "Send it on WhatsApp",
                    b: "Tap the green button. Your order ID is already written in the message.",
                  },
                ].map((s) => (
                  <li key={s.n} className="flex gap-3">
                    <span className="mt-0.5 font-mono text-[11px] text-acid">{s.n}</span>
                    <span>
                      <span className="block text-[13px] font-semibold text-ink">{s.t}</span>
                      <span className="mt-0.5 block text-[12px] leading-relaxed text-ash">
                        {s.b}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>

              <div className="mt-6 grid grid-cols-2 gap-2">
                {links.map((l) => (
                  <a
                    key={l.id}
                    href={l.href}
                    className={`pay-app ${l.id === "any" ? "pay-app-primary" : ""}`}
                  >
                    <BrandMark brand={l.brand} className="h-4 w-4 shrink-0" />
                    <span className="truncate">{l.name}</span>
                  </a>
                ))}
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-ash">
                Buttons open your UPI app on a phone. On a laptop, scan the QR instead.
              </p>
            </div>
          </div>

          <div className="border-t border-white/10 bg-[#0a140d] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="max-w-md">
                <p className="text-[13px] font-semibold text-ink">
                  {isClaimed ? "Screenshot on its way — we're checking." : "Already paid?"}
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-ash">
                  {isClaimed
                    ? "We usually confirm in a few minutes. Your ticket codes stay reserved until then."
                    : "Send the payment screenshot on WhatsApp with your order ID. We'll confirm it and unlock your passes."}
                </p>
              </div>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="btn btn-wa w-full sm:w-auto"
              >
                <WhatsAppIcon className="h-4 w-4" /> Send screenshot on WhatsApp
              </a>
            </div>

            {!isClaimed && (
              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={markSent}
                  disabled={busy}
                  className="btn btn-ghost !px-5 !py-2.5 !text-[10px] disabled:opacity-50"
                >
                  {busy ? "Saving…" : "I've sent the screenshot"}
                </button>
                <p className="text-[11px] text-ash">
                  Order {ids.join(" · ")} — keep this handy in the chat.
                </p>
              </div>
            )}
            {isClaimed && (
              <p className="mt-3 border-t border-white/10 pt-3 text-[11px] text-ash">
                Order {ids.join(" · ")} marked as sent. Nothing else to do.
              </p>
            )}
            {error && (
              <p role="alert" className="mt-3 text-[12px] text-red-300">
                {error}
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );
}
