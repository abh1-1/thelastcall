import { event } from "./event";

/**
 * UPI + WhatsApp helpers.
 *
 * Server-side only by convention: the VPA is used to build payment intents and
 * the QR payload. It is never rendered as text anywhere in the UI.
 */

export type PayTarget = {
  amount: number;
  /** Shown in the payer's app ("tn" / transaction note). */
  note: string;
  /** Our order reference ("tr"). */
  ref: string;
};

function query({ amount, note, ref }: PayTarget) {
  const params = new URLSearchParams({
    pa: event.payments.upiId,
    pn: event.payments.payeeName,
    am: amount.toFixed(2),
    cu: "INR",
    tn: note.replace(/\s+/g, " ").trim().slice(0, 50),
    tr: ref.slice(0, 35),
  });
  return params.toString();
}

/** The generic UPI intent — opens the app chooser on a phone. */
export function upiUri(target: PayTarget) {
  return `upi://pay?${query(target)}`;
}

export type UpiApp = {
  id: string;
  name: string;
  brand: "upi" | "gpay" | "phonepe" | "paytm";
  href: string;
};

/**
 * App-specific intents. All of them take the same parameters as the generic
 * `upi://` intent; the scheme just jumps straight into that app.
 */
export function upiApps(target: PayTarget): UpiApp[] {
  const q = query(target);
  return [
    { id: "any", name: "Any UPI app", brand: "upi", href: `upi://pay?${q}` },
    { id: "gpay", name: "Google Pay", brand: "gpay", href: `tez://upi/pay?${q}` },
    { id: "phonepe", name: "PhonePe", brand: "phonepe", href: `phonepe://pay?${q}` },
    { id: "paytm", name: "Paytm", brand: "paytm", href: `paytmmp://pay?${q}` },
  ];
}

export function whatsappHref(message: string) {
  return `https://wa.me/${event.contact.whatsapp}?text=${encodeURIComponent(message)}`;
}

/** Generic "I want to book" chat, used by the sitewide WhatsApp buttons. */
export function bookingChatHref() {
  return whatsappHref(
    `Hi Wave Productions! I'd like to book passes for The Last Call NYE — 31 Dec 2026 at ${event.venue.name}, Kokapet. Could you help me with availability?`,
  );
}
