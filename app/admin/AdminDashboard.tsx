"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Booking, BookingStats } from "@/lib/bookings";
import { price, formatDate } from "@/lib/format";

type Filter = "all" | "unpaid" | "claimed" | "paid" | "cancelled";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All orders" },
  { id: "unpaid", label: "Awaiting UPI" },
  { id: "claimed", label: "To verify" },
  { id: "paid", label: "Paid" },
  { id: "cancelled", label: "Cancelled" },
];

function statusOf(b: Booking): Filter {
  if (b.status === "cancelled") return "cancelled";
  return (b.paymentStatus ?? "unpaid") as Filter;
}

function badge(b: Booking) {
  const s = statusOf(b);
  if (s === "paid") return { label: "Paid", cls: "border-acid/50 bg-acid/10 text-acid" };
  if (s === "claimed") return { label: "To verify", cls: "border-gold/50 bg-gold/10 text-gold" };
  if (s === "cancelled") return { label: "Cancelled", cls: "border-white/20 bg-white/5 text-ash" };
  return { label: "Awaiting UPI", cls: "border-pink/50 bg-pink/10 text-pink" };
}

function waGuest(phone: string, b: Booking) {
  const digits = phone.replace(/\D/g, "");
  const full = digits.length === 10 ? `91${digits}` : digits;
  const text = `Hi ${b.name.split(" ")[0] || "there"}, this is Wave Productions about your booking ${b.id} for The Last Call NYE (${b.quantity} × ${b.tierName}, ${price(b.amount)}).`;
  return `https://wa.me/${full}?text=${encodeURIComponent(text)}`;
}

export default function AdminDashboard({
  bookings,
  stats,
}: {
  bookings: Booking[];
  stats: BookingStats;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [refs, setRefs] = useState<Record<string, string>>({});

  const counts = useMemo(() => {
    const out: Record<Filter, number> = {
      all: bookings.length,
      unpaid: 0,
      claimed: 0,
      paid: 0,
      cancelled: 0,
    };
    for (const b of bookings) out[statusOf(b)] += 1;
    return out;
  }, [bookings]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      if (filter !== "all" && statusOf(b) !== filter) return false;
      if (!q) return true;
      return [b.id, b.name, b.email, b.phone, b.tierName].some((v) =>
        v.toLowerCase().includes(q),
      );
    });
  }, [bookings, filter, query]);

  async function act(id: string, action: "paid" | "unpaid" | "cancel" | "restore") {
    setBusy(`${id}:${action}`);
    setError("");
    try {
      const res = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, paymentRef: refs[id] ?? "" }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not update that order.");
        return;
      }
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Try again.");
    } finally {
      setBusy("");
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <div className="container-x py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Organizer</p>
          <h1 className="display mt-2 text-4xl leading-[0.9] sm:text-5xl">
            Bookings <span className="text-acid">desk</span>
          </h1>
          <p className="mt-1 text-[12px] text-ash">
            {stats.orders} live order{stats.orders === 1 ? "" : "s"} ·{" "}
            {new Date().toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a href="/api/admin/export" className="btn btn-ghost !px-4 !py-2.5 !text-[10px]">
            Export CSV
          </a>
          <button
            type="button"
            onClick={logout}
            className="btn btn-ghost !px-4 !py-2.5 !text-[10px]"
          >
            Sign out
          </button>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { k: "Collected", v: price(stats.collected), note: "Confirmed UPI payments" },
          { k: "Pending", v: price(stats.pending), note: `${stats.toVerify} to verify` },
          { k: "Passes sold", v: String(stats.passes), note: `${stats.orders} orders` },
          { k: "Cancelled", v: String(stats.cancelled), note: "Not counted above" },
        ].map((s) => (
          <div key={s.k} className="card p-4">
            <dt className="text-[9px] font-bold uppercase tracking-[0.18em] text-ash">{s.k}</dt>
            <dd className="display mt-1 text-2xl tabular-nums text-acid">{s.v}</dd>
            <dd className="mt-0.5 text-[10px] text-ash">{s.note}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] transition-colors ${
                filter === f.id
                  ? "border-acid bg-acid text-night"
                  : "border-white/15 text-ash hover:border-acid/60 hover:text-acid"
              }`}
            >
              {f.label} · {counts[f.id]}
            </button>
          ))}
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="field sm:ml-auto sm:max-w-xs !py-2.5 text-sm"
          placeholder="Search order, name, phone or email"
          aria-label="Search bookings"
        />
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-[12px] text-red-200"
        >
          {error}
        </p>
      )}

      {list.length === 0 ? (
        <div className="card mt-4 p-6 text-sm text-ash">
          {bookings.length === 0
            ? "No bookings yet. Orders appear here the moment a guest checks out."
            : "No orders match that search or filter."}
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {list.map((b) => {
            const st = badge(b);
            const cancelled = b.status === "cancelled";
            const paid = b.paymentStatus === "paid";
            return (
              <li key={b.id} className={`card p-4 sm:p-5 ${cancelled ? "opacity-60" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/booking/${b.id}`}
                        className="font-mono text-sm tracking-wider text-acid hover:underline"
                      >
                        {b.id}
                      </Link>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] ${st.cls}`}
                      >
                        {st.label}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold">
                      {b.name}
                      <span className="ml-2 text-[12px] font-normal text-ash">
                        {b.quantity} × {b.tierName}
                      </span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-ash">
                      <a href={`tel:${b.phone.replace(/\s/g, "")}`} className="hover:text-acid">
                        {b.phone}
                      </a>
                      {" · "}
                      <a href={`mailto:${b.email}`} className="hover:text-acid">
                        {b.email}
                      </a>
                    </p>
                    <p className="mt-0.5 text-[10px] text-ash/80">
                      Booked {formatDate(b.createdAt)}
                      {b.paymentRef ? ` · Ref ${b.paymentRef}` : ""}
                      {b.paidAt ? ` · Paid ${formatDate(b.paidAt)}` : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="display text-2xl tabular-nums">{price(b.amount)}</p>
                    <a
                      href={waGuest(b.phone, b)}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-block text-[10px] font-semibold text-[#7ff0aa] hover:underline"
                    >
                      WhatsApp guest ↗
                    </a>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                  {!paid && !cancelled && (
                    <input
                      value={refs[b.id] ?? ""}
                      onChange={(e) => setRefs({ ...refs, [b.id]: e.target.value })}
                      className="field !w-auto min-w-[11rem] flex-1 !py-2 text-[12px]"
                      placeholder="UPI ref / note (optional)"
                      aria-label={`Payment reference for ${b.id}`}
                    />
                  )}
                  {!cancelled && (
                    <>
                      <button
                        type="button"
                        onClick={() => act(b.id, paid ? "unpaid" : "paid")}
                        disabled={busy === `${b.id}:paid` || busy === `${b.id}:unpaid`}
                        className={`btn !px-4 !py-2 !text-[10px] ${
                          paid ? "btn-ghost" : "btn-acid"
                        } disabled:opacity-50`}
                      >
                        {busy === `${b.id}:paid`
                          ? "Saving…"
                          : paid
                            ? "Mark unpaid"
                            : "Confirm payment"}
                      </button>
                      <button
                        type="button"
                        onClick={() => act(b.id, "cancel")}
                        disabled={busy === `${b.id}:cancel`}
                        className="btn btn-ghost !px-4 !py-2 !text-[10px] disabled:opacity-50"
                      >
                        {busy === `${b.id}:cancel` ? "Saving…" : "Cancel order"}
                      </button>
                    </>
                  )}
                  {cancelled && (
                    <button
                      type="button"
                      onClick={() => act(b.id, "restore")}
                      disabled={busy === `${b.id}:restore`}
                      className="btn btn-ghost !px-4 !py-2 !text-[10px] disabled:opacity-50"
                    >
                      {busy === `${b.id}:restore` ? "Saving…" : "Restore order"}
                    </button>
                  )}
                  <details className="ml-auto text-[11px] text-ash">
                    <summary className="cursor-pointer select-none hover:text-acid">
                      {b.tickets.length} pass code{b.tickets.length === 1 ? "" : "s"}
                    </summary>
                    <p className="mt-2 break-all font-mono text-[10px] text-ink">
                      {b.tickets.map((t) => t.code).join(" · ")}
                    </p>
                  </details>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
