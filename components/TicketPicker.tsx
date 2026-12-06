"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { price } from "@/lib/format";
import { WhatsAppIcon } from "./BrandIcons";

type Tier = {
  id: string;
  name: string;
  tagline: string;
  price: number;
  doorPrice?: number;
  admits: number;
  perks: string[];
  badge?: string;
  soldOut?: boolean;
  left: number;
};

export default function TicketPicker({
  tiers,
  initialTier,
  maxPerOrder,
  whatsapp,
}: {
  tiers: Tier[];
  initialTier: string;
  maxPerOrder: number;
  /** wa.me number, digits only. */
  whatsapp: string;
}) {
  const router = useRouter();
  const [qty, setQty] = useState<Record<string, number>>(() => {
    const start: Record<string, number> = {};
    const t = tiers.find((x) => x.id === initialTier && !x.soldOut && x.left > 0);
    if (t) start[t.id] = 1;
    return start;
  });
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Lock the page behind the mobile order sheet.
  useEffect(() => {
    if (!sheetOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheetOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [sheetOpen]);

  const lines = useMemo(
    () =>
      tiers
        .filter((t) => (qty[t.id] ?? 0) > 0)
        .map((t) => ({ tier: t, n: qty[t.id], total: t.price * qty[t.id] })),
    [qty, tiers],
  );
  const count = lines.reduce((n, l) => n + l.n, 0);
  const subtotal = lines.reduce((n, l) => n + l.total, 0);
  const fromPrice = Math.min(...tiers.filter((t) => !t.soldOut).map((t) => t.price));

  const waMessage =
    count > 0
      ? [
          "Hi Wave Productions! I'd like to book for The Last Call NYE (31 Dec 2026, The Rabbit Hole Lounge, Kokapet).",
          "",
          ...lines.map((l) => `${l.n} × ${l.tier.name} — ${price(l.total)}`),
          `Total: ${price(subtotal)}`,
          form.name ? `Name: ${form.name}` : "",
        ]
          .filter(Boolean)
          .join("\n")
      : "Hi Wave Productions! I'd like to book passes for The Last Call NYE (31 Dec 2026, The Rabbit Hole Lounge, Kokapet). What's available?";
  const waHref = `https://wa.me/${whatsapp}?text=${encodeURIComponent(waMessage)}`;

  function change(tier: Tier, delta: number) {
    setError("");
    setQty((prev) => {
      const current = prev[tier.id] ?? 0;
      const others = Object.entries(prev).reduce(
        (n, [k, v]) => (k === tier.id ? n : n + v),
        0,
      );
      const next = current + delta;
      if (next < 0) return prev;
      if (next > Math.min(tier.left, maxPerOrder)) return prev;
      if (others + next > maxPerOrder) return prev;
      const copy = { ...prev, [tier.id]: next };
      if (next === 0) delete copy[tier.id];
      return copy;
    });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (count === 0) {
      setError("Pick at least one ticket first.");
      return;
    }
    if (form.name.trim().length < 2) {
      setError("Please enter the name for the booking.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!/^[0-9+\-\s()]{10,16}$/.test(form.phone.trim())) {
      setError("Please enter a valid mobile number.");
      return;
    }

    setBusy(true);
    try {
      // Booking is created one tier at a time so each order maps to one pass type.
      // Mixing tiers creates one booking per tier and takes the guest to the first.
      let firstId = "";
      const created: string[] = [];
      for (const line of lines) {
        const res = await fetch("/api/bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tierId: line.tier.id,
            quantity: line.n,
            ...form,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setError(data.error ?? "Booking failed. Please try again.");
          setBusy(false);
          return;
        }
        if (!firstId) firstId = data.id;
        created.push(data.id);
      }
      setSheetOpen(false);
      const rest = created.slice(1).join(",");
      router.push(`/booking/${firstId}${rest ? `?extra=${rest}` : ""}`);
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
      setBusy(false);
    }
  }

  /* ── Order panel, rendered in the sidebar and in the mobile sheet ── */
  const orderPanel = (prefix: string) => (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-ash">Your order</p>
          <p className="text-sm font-semibold">
            {count > 0
              ? `${count} pass${count > 1 ? "es" : ""} selected`
              : "Nothing selected yet"}
          </p>
        </div>
        {count > 0 && (
          <span className="rounded-full bg-acid/15 px-2.5 py-1 text-[11px] font-bold tabular-nums text-acid">
            {price(subtotal)}
          </span>
        )}
      </div>

      <div className="px-5 py-4">
        {lines.length === 0 ? (
          <p className="text-[12px] leading-relaxed text-ash">
            Tap <span className="font-bold text-ink">ADD</span> on a pass to start. The total
            updates as you go.
          </p>
        ) : (
          <ul className="space-y-3">
            {lines.map((l) => (
              <li key={l.tier.id} className="flex items-start justify-between gap-3 text-[13px]">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{l.tier.name}</span>
                  <span className="text-[11px] text-ash">
                    {l.n} × {price(l.tier.price)}
                  </span>
                </span>
                <span className="shrink-0 tabular-nums">{price(l.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-white/10 px-5 py-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[10px] uppercase tracking-[0.18em] text-ash">Total</span>
          <span className="display text-3xl tabular-nums">{price(subtotal)}</span>
        </div>
        <p className="mt-1 text-[10px] text-ash">Inclusive of GST · no convenience fee</p>
      </div>

      <form onSubmit={submit} className="border-t border-white/10 px-5 py-4">
        <p className="text-[10px] uppercase tracking-[0.18em] text-ash">Your details</p>
        <div className="mt-3 space-y-2.5">
          <div>
            <label htmlFor={`${prefix}-name`} className="sr-only">
              Full name
            </label>
            <input
              id={`${prefix}-name`}
              className="field !py-2.5 text-sm"
              placeholder="Full name"
              autoComplete="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor={`${prefix}-email`} className="sr-only">
              Email
            </label>
            <input
              id={`${prefix}-email`}
              type="email"
              inputMode="email"
              className="field !py-2.5 text-sm"
              placeholder="Email for the confirmation"
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor={`${prefix}-phone`} className="sr-only">
              Mobile number
            </label>
            <input
              id={`${prefix}-phone`}
              type="tel"
              inputMode="tel"
              className="field !py-2.5 text-sm"
              placeholder="Mobile number"
              autoComplete="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-[12px] text-red-200"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy || count === 0}
          className="btn btn-acid mt-4 w-full !py-3.5 !text-[11px] disabled:opacity-50"
        >
          {busy
            ? "Holding your passes…"
            : count > 0
              ? `Continue to payment · ${price(subtotal)}`
              : "Select a pass to continue"}
        </button>
        <p className="mt-2 text-center text-[10px] uppercase tracking-[0.1em] text-ash">
          Passes held now · UPI QR on the next screen
        </p>

        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          className="btn btn-wa mt-2 w-full !py-2.5 !text-[10px]"
        >
          <WhatsAppIcon className="h-4 w-4" /> Book on WhatsApp instead
        </a>
      </form>
    </div>
  );

  return (
    <>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* ── pass list ─────────────────────────────────────────── */}
        <div>
          <div className="flex flex-wrap items-end justify-between gap-2 pb-2">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-ash">Choose your passes</p>
              <p className="text-sm font-semibold">One pass, all three rooms</p>
            </div>
            <p className="text-[11px] text-ash">Up to {maxPerOrder} per booking</p>
          </div>

          <div className="divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
            {tiers.map((t) => {
              const n = qty[t.id] ?? 0;
              const out = t.soldOut || t.left === 0;
              const atCap = n >= Math.min(t.left, maxPerOrder);
              return (
                <article
                  key={t.id}
                  className={`flex gap-4 px-4 py-4 transition-colors sm:px-5 ${
                    out
                      ? "opacity-45"
                      : n > 0
                        ? "bg-acid/[0.055]"
                        : "hover:bg-white/[0.03]"
                  }`}
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[15px] font-semibold leading-tight">{t.name}</h3>
                      {t.badge && (
                        <span className="rounded bg-pink/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-pink">
                          {t.badge}
                        </span>
                      )}
                      {out && (
                        <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-ash">
                          Sold out
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] leading-snug text-ash">{t.tagline}</p>

                    {t.perks.length > 0 && (
                      <p className="mt-0.5 text-[11px] leading-relaxed text-ash/80">
                        {t.perks.join(" · ")}
                      </p>
                    )}

                    {n > 0 && !out && (
                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-acid">
                        {n} in your order
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1.5 text-right">
                    <div className="flex items-baseline gap-1.5">
                      <span className="display text-[22px] leading-none">{price(t.price)}</span>
                      {t.doorPrice && (
                        <span className="price-strike text-[10px] text-ash">
                          {price(t.doorPrice)}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] uppercase tracking-[0.1em] text-ash">
                      {t.admits > 1 ? `admits ${t.admits}` : "per person"}
                    </p>

                    {out ? (
                      <span className="mt-1 rounded-lg border border-white/12 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-ash">
                        Sold out
                      </span>
                    ) : n === 0 ? (
                      <button
                        type="button"
                        onClick={() => change(t, 1)}
                        aria-label={`Add one ${t.name}`}
                        className="add-pill mt-1"
                      >
                        Add
                      </button>
                    ) : (
                      <div className="stepper mt-1">
                        <button
                          type="button"
                          aria-label={`Remove one ${t.name}`}
                          onClick={() => change(t, -1)}
                        >
                          −
                        </button>
                        <span className="tabular-nums">{n}</span>
                        <button
                          type="button"
                          aria-label={`Add one ${t.name}`}
                          onClick={() => change(t, 1)}
                          disabled={atCap}
                          className="disabled:opacity-30"
                        >
                          +
                        </button>
                      </div>
                    )}

                    {!out && (
                      <p
                        className={`text-[10px] ${
                          t.left <= 10 ? "font-semibold text-gold" : "text-ash"
                        }`}
                      >
                        {t.left} left
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ash">
            <p>Prices include GST. No convenience fee at checkout.</p>
            <p className="text-ash/70">Photo ID required for every guest</p>
          </div>
        </div>

        {/* ── desktop order panel ──────────────────────────────── */}
        <aside className="hidden lg:sticky lg:top-24 lg:block">
          {orderPanel("desktop")}
          <p className="mt-3 px-1 text-[11px] leading-relaxed text-ash">
            Non-refundable · {""}
            21+ only · Re-entry not allowed
          </p>
        </aside>
      </div>

      {/* ── mobile action bar ───────────────────────────────────── */}
      <div
        className="fixed inset-x-0 bottom-0 z-[92] border-t border-white/12 bg-night/95 backdrop-blur-xl lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.14em] text-ash">
              {count > 0 ? `${count} pass${count > 1 ? "es" : ""}` : "From"}
            </p>
            <p className="display truncate text-xl tabular-nums">
              {count > 0 ? price(subtotal) : price(fromPrice)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            disabled={count === 0}
            className="btn btn-acid shrink-0 !py-3 !px-5 !text-[11px] disabled:opacity-40"
          >
            {count > 0 ? "Continue" : "Pick a pass"}
          </button>
        </div>
      </div>

      {/* ── mobile order sheet ──────────────────────────────────── */}
      {sheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Your order"
          className="fixed inset-0 z-[100] lg:hidden"
        >
          <button
            type="button"
            aria-label="Close order summary"
            onClick={() => setSheetOpen(false)}
            className="absolute inset-0 h-full w-full bg-black/70 backdrop-blur-sm"
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[90vh] overflow-y-auto rounded-t-2xl border-t border-white/15 bg-night-2 px-4 pb-6 pt-3 shadow-[0_-30px_90px_rgba(0,0,0,0.8)]">
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/25" />
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ash">
                Checkout
              </p>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="rounded-full border border-white/15 px-3 py-1 text-[11px] font-semibold text-ash"
              >
                Close
              </button>
            </div>
            {orderPanel("sheet")}
          </div>
        </div>
      )}
    </>
  );
}
