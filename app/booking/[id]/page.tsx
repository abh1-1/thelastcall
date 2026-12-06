import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { getBooking, type Booking } from "@/lib/bookings";
import { event } from "@/lib/event";
import { price, formatDate } from "@/lib/format";
import { upiApps, upiUri, whatsappHref } from "@/lib/pay";
import PayPanel from "@/components/PayPanel";
import { WhatsAppIcon } from "@/components/BrandIcons";

export const dynamic = "force-dynamic";

function badge(b: Booking) {
  const s = b.paymentStatus ?? "unpaid";
  if (s === "paid") return { label: "Paid", cls: "border-acid/50 bg-acid/10 text-acid" };
  if (s === "claimed")
    return { label: "Verifying", cls: "border-gold/50 bg-gold/10 text-gold" };
  return { label: "Awaiting UPI", cls: "border-pink/50 bg-pink/10 text-pink" };
}

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ extra?: string }>;
}) {
  const { id } = await params;
  const { extra } = await searchParams;

  const ids = Array.from(
    new Set(
      [id, ...(extra ?? "").split(",")]
        .map((s) => decodeURIComponent(s).trim().toUpperCase())
        .filter(Boolean),
    ),
  );

  const bookings = (await Promise.all(ids.map((x) => getBooking(x)))).filter(
    (b): b is Booking => b !== null,
  );
  if (bookings.length === 0) notFound();

  const total = bookings.reduce((n, b) => n + b.amount, 0);
  const unpaid = bookings.filter((b) => (b.paymentStatus ?? "unpaid") === "unpaid");
  const unpaidTotal = unpaid.reduce((n, b) => n + b.amount, 0);
  const allPaid = bookings.every((b) => b.paymentStatus === "paid");
  const claimed = !allPaid && unpaid.length === 0;
  const passCount = bookings.reduce((n, b) => n + b.quantity, 0);
  const orderRefs = bookings.map((b) => b.id);

  const payTarget = {
    amount: unpaidTotal,
    note: `${event.name} · ${orderRefs.join(" + ")}`,
    ref: orderRefs[0] ?? "TLC",
  };

  const qrSvg =
    unpaidTotal > 0
      ? await QRCode.toString(upiUri(payTarget), {
          type: "svg",
          margin: 0,
          width: 320,
          errorCorrectionLevel: "M",
          color: { dark: "#08080c", light: "#ffffff" },
        })
      : null;

  const whatsappHrefForOrder = whatsappHref(
    `Hi Wave Productions! I've paid ${price(total)} for ${passCount} pass${
      passCount > 1 ? "es" : ""
    } to The Last Call NYE.\n\nOrder: ${orderRefs.join(", ")}\n${bookings
      .map((b) => `${b.quantity} × ${b.tierName}`)
      .join("\n")}\n\nSending the payment screenshot here.`,
  );

  return (
    <div className="container-x max-w-5xl py-8 sm:py-12">
      <Link
        href="/tickets"
        className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ash transition-colors hover:text-acid"
      >
        ← Back to tickets
      </Link>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">
            {allPaid ? "Booking confirmed" : claimed ? "Awaiting verification" : "Almost there"}
          </p>
          <h1 className="display mt-2 text-[11vw] leading-[0.9] sm:text-5xl">
            {allPaid ? (
              <>
                You&apos;re on <span className="text-acid">the list</span>
              </>
            ) : claimed ? (
              <>
                Payment <span className="text-acid">sent</span>
              </>
            ) : (
              <>
                One step <span className="text-acid">left</span>
              </>
            )}
          </h1>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-[10px] uppercase tracking-[0.2em] text-ash">
            {allPaid ? "Paid" : "Amount due"}
          </p>
          <p className="display mt-1 text-4xl tabular-nums text-acid">
            {price(allPaid ? total : unpaidTotal || total)}
          </p>
        </div>
      </div>

      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ash">
        {allPaid
          ? `Booked on ${formatDate(bookings[0].createdAt)}. Keep this page — these are your entry passes.`
          : claimed
            ? "We've got your screenshot and we're checking it. Your passes are held; we'll confirm on WhatsApp in a few minutes."
            : `${passCount} pass${passCount > 1 ? "es" : ""} held for ${bookings[0].name}. Pay the exact amount below, then send the screenshot on WhatsApp to lock them in.`}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        {/* ── main column ──────────────────────────────────────── */}
        <div className="space-y-6">
          {!allPaid && (
            <PayPanel
              ids={orderRefs}
              amountLabel={price(unpaidTotal || total)}
              qrSvg={qrSvg}
              links={upiApps(payTarget)}
              whatsappHref={whatsappHrefForOrder}
              claimed={claimed}
              paid={false}
            />
          )}

          {allPaid && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-acid/40 bg-acid/[0.07] p-5">
              <p className="text-[13px] text-ink">
                <span className="text-acid">Paid in full.</span> Nothing else to do — see you at{" "}
                {event.venue.name}.
              </p>
              <a
                href={whatsappHrefForOrder}
                target="_blank"
                rel="noreferrer"
                className="btn btn-wa !px-5 !py-2.5 !text-[10px]"
              >
                <WhatsAppIcon className="h-4 w-4" /> Chat with us
              </a>
            </div>
          )}

          <section aria-labelledby="passes-heading">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="passes-heading" className="display text-2xl">
                Your passes
              </h2>
              <p className="text-[11px] text-ash">
                {passCount} pass{passCount > 1 ? "es" : ""} · {orderRefs.length} order
                {orderRefs.length > 1 ? "s" : ""}
              </p>
            </div>

            <div className="mt-3 space-y-4">
              {bookings.map((booking) => {
                const st = badge(booking);
                return (
                  <div key={booking.id} className="card overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[linear-gradient(120deg,rgba(255,255,255,0.05),transparent_60%)] px-5 py-4">
                      <div>
                        <p className="text-[9px] uppercase tracking-[0.2em] text-ash">Order ID</p>
                        <p className="display mt-0.5 text-2xl text-acid">{booking.id}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-[11px] text-ash">
                            {booking.quantity} × {booking.tierName}
                          </p>
                          <p className="text-sm font-semibold">{price(booking.amount)}</p>
                        </div>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] ${st.cls}`}
                        >
                          {st.label}
                        </span>
                      </div>
                    </div>

                    <ul className="grid gap-2 p-4 sm:grid-cols-2">
                      {booking.tickets.map((t, i) => (
                        <li
                          key={t.code}
                          className="pass-stub flex items-center justify-between rounded-lg border border-dashed border-white/20 bg-black/30 px-4 py-2.5"
                        >
                          <div>
                            <p className="text-[9px] uppercase tracking-[0.14em] text-ash">
                              Pass {i + 1}
                            </p>
                            <p className="mt-0.5 font-mono text-sm tracking-wider text-acid">
                              {t.code}
                            </p>
                          </div>
                          <span className="text-[9px] uppercase tracking-[0.1em] text-ash">
                            Admits {t.admits}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <p className="mt-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-[11px] leading-relaxed text-ash">
              <strong className="text-ink">At the gate:</strong> order ID and pass codes, plus a
              government photo ID for each guest. {event.ageLimit}+, no re-entry, non-refundable.
            </p>
          </section>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={whatsappHrefForOrder}
              target="_blank"
              rel="noreferrer"
              className="btn btn-wa"
            >
              <WhatsAppIcon className="h-4 w-4" /> WhatsApp the team
            </a>
            <Link href="/bookings" className="btn btn-ghost">
              Find a booking
            </Link>
            <Link href="/" className="btn btn-ghost">
              Back to event
            </Link>
          </div>
        </div>

        {/* ── sticky order summary ─────────────────────────────── */}
        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="card p-5">
            <p className="text-[9px] uppercase tracking-[0.2em] text-ash">You&apos;re booking</p>
            <p className="display mt-1.5 text-2xl leading-none">{event.name}</p>
            <dl className="mt-4 space-y-2 text-[12px]">
              <div className="flex justify-between gap-3">
                <dt className="text-ash">Date</dt>
                <dd className="text-right font-medium">{event.dateLabel}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ash">Time</dt>
                <dd className="text-right font-medium">{event.timeLabel}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ash">Venue</dt>
                <dd className="text-right font-medium">
                  {event.venue.name}
                  <span className="block text-[11px] font-normal text-ash">{event.venue.area}</span>
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ash">Age</dt>
                <dd className="text-right font-medium">{event.ageLimit}+ with photo ID</dd>
              </div>
            </dl>
            <a
              href={event.venue.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex text-[11px] font-semibold text-acid hover:underline"
            >
              Open in Maps ↗
            </a>
          </div>

          <div className="card p-5">
            <p className="text-[9px] uppercase tracking-[0.2em] text-ash">Order summary</p>
            <ul className="mt-3 space-y-3">
              {bookings.map((b) => (
                <li key={b.id} className="flex items-start justify-between gap-3 text-[12px]">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">
                      {b.quantity} × {b.tierName}
                    </span>
                    <span className="font-mono text-[10px] text-ash">{b.id}</span>
                  </span>
                  <span className="shrink-0 tabular-nums">{price(b.amount)}</span>
                </li>
              ))}
            </ul>
            <div className="hairline mt-3 flex items-baseline justify-between pt-3">
              <span className="text-[10px] uppercase tracking-[0.16em] text-ash">Total</span>
              <span className="display text-2xl tabular-nums">{price(total)}</span>
            </div>
            <p className="mt-1 text-[10px] text-ash">Inclusive of GST · no convenience fee</p>

            {!allPaid && (
              <a href="#pay" className="btn btn-acid mt-4 w-full !py-3 !text-[10px]">
                {claimed ? "View payment status" : "Pay by UPI"}
              </a>
            )}
            {allPaid && (
              <p className="mt-4 rounded-lg border border-acid/40 bg-acid/[0.08] px-3 py-2 text-center text-[10px] font-bold uppercase tracking-[0.12em] text-acid">
                Payment confirmed
              </p>
            )}
            <p className="mt-2 text-center text-[10px] leading-relaxed text-ash">
              Need a change? Message us with your order ID.
            </p>
          </div>

          <div className="rounded-xl border border-[#25D366]/25 bg-[#25D366]/[0.06] p-4">
            <p className="text-[12px] font-semibold text-ink">Help at any hour</p>
            <p className="mt-1 text-[11px] leading-relaxed text-ash">
              Payment issues, group bookings or table requests — we reply on WhatsApp.
            </p>
            <a
              href={whatsappHrefForOrder}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#7ff0aa] hover:underline"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" /> {event.contact.phone}
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
