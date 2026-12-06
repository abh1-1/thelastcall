import Link from "next/link";
import { tiers, event, seatsLeft } from "@/lib/event";
import { tierAvailability } from "@/lib/bookings";
import { whatsappHref } from "@/lib/pay";
import TicketPicker from "@/components/TicketPicker";
import { BrandMark, WhatsAppIcon } from "@/components/BrandIcons";

export const dynamic = "force-dynamic";

function dateBits() {
  const start = new Date(event.startsAt);
  const format = (opts: Intl.DateTimeFormatOptions) =>
    start.toLocaleDateString("en-IN", { ...opts, timeZone: "Asia/Kolkata" });
  return {
    day: format({ day: "2-digit" }),
    month: format({ month: "short" }),
    weekday: format({ weekday: "short" }),
  };
}

export default async function TicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string }>;
}) {
  const { tier } = await searchParams;
  const booked = await tierAvailability();
  const { day, month, weekday } = dateBits();

  const list = tiers.map((t) => ({
    ...t,
    left: Math.max(0, seatsLeft(t) - (booked[t.id] ?? 0)),
  }));
  const passesLeft = list.reduce((n, t) => n + (t.soldOut ? 0 : t.left), 0);

  const helpHref = whatsappHref(
    "Hi Wave Productions! I need help booking passes for The Last Call NYE.",
  );

  return (
    <div className="relative overflow-hidden pb-28 lg:pb-0">
      <div className="pointer-events-none absolute -left-40 top-0 h-[28rem] w-[28rem] rounded-full bg-acid/[0.08] blur-[130px]" />
      <div className="pointer-events-none absolute -right-40 top-40 h-[28rem] w-[28rem] rounded-full bg-pink/[0.08] blur-[130px]" />

      <div className="container-x relative py-8 sm:py-10">
        {/* breadcrumb */}
        <div className="flex items-center gap-2 text-[11px] text-ash">
          <Link href="/" className="transition-colors hover:text-acid">
            {event.name}
          </Link>
          <span aria-hidden>/</span>
          <span className="text-ink">Tickets</span>
        </div>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="display text-[13vw] leading-[0.88] sm:text-6xl">Book tickets</h1>
            <p className="mt-2 text-sm text-ash">
              {event.dateLabel} · {event.doorsAt} till midnight
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.03] px-2.5 py-1 text-[10px] font-medium text-ash">
              <BrandMark brand="upi" className="text-ink" /> Pay by UPI
            </span>
            <a
              href={helpHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#25D366]/40 bg-[#25D366]/10 px-2.5 py-1 text-[10px] font-semibold text-[#7ff0aa] transition-colors hover:bg-[#25D366]/20"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" /> Book on chat
            </a>
          </div>
        </div>

        {/* event strip */}
        <div className="card mt-5 grid overflow-hidden sm:grid-cols-[auto_1fr_auto]">
          <div className="flex items-center gap-4 border-b border-white/10 px-5 py-4 sm:border-b-0 sm:border-r">
            <div className="text-center leading-none">
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-acid">{month}</p>
              <p className="display mt-1 text-4xl">{day}</p>
              <p className="mt-0.5 text-[9px] uppercase tracking-[0.16em] text-ash">{weekday}</p>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.18em] text-ash">
                {event.producer} presents
              </p>
              <p className="mt-0.5 text-sm font-semibold">{event.name}</p>
              <p className="mt-0.5 text-[11px] text-ash">
                {event.venue.name} · {event.venue.area}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-white/10 px-5 py-4 text-[11px] text-ash sm:border-b-0">
            <span>
              <span className="block text-[9px] uppercase tracking-[0.16em] text-ash/70">Doors</span>
              <span className="font-medium text-ink">{event.doorsAt}</span>
            </span>
            <span>
              <span className="block text-[9px] uppercase tracking-[0.16em] text-ash/70">
                Last call
              </span>
              <span className="font-medium text-ink">12:00 AM</span>
            </span>
            <span>
              <span className="block text-[9px] uppercase tracking-[0.16em] text-ash/70">Age</span>
              <span className="font-medium text-ink">{event.ageLimit}+ only</span>
            </span>
            <span>
              <span className="block text-[9px] uppercase tracking-[0.16em] text-ash/70">
                Availability
              </span>
              <span className="font-medium text-acid">{passesLeft} passes left</span>
            </span>
          </div>

          <a
            href={event.venue.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-1.5 px-5 py-4 text-[11px] font-semibold text-ash transition-colors hover:text-acid"
          >
            Get directions ↗
          </a>
        </div>

        {/* steps */}
        <ol className="mt-5 grid grid-cols-3 gap-2">
          {[
            { n: "1", t: "Pick passes", b: "Pick a tier and quantity" },
            { n: "2", t: "Pay by UPI", b: "QR or one-tap app links" },
            { n: "3", t: "Screenshot", b: "Send it on WhatsApp" },
          ].map((s, i) => (
            <li
              key={s.n}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 ${
                i === 0
                  ? "border-acid/40 bg-acid/[0.06]"
                  : "border-white/10 bg-white/[0.02]"
              }`}
            >
              <span
                className={`grid h-6 w-6 shrink-0 place-items-center rounded-full font-mono text-[10px] font-bold ${
                  i === 0 ? "bg-acid text-night" : "bg-white/10 text-ash"
                }`}
              >
                {s.n}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[12px] font-semibold leading-tight">
                  {s.t}
                </span>
                <span className="hidden truncate text-[10px] text-ash sm:block">{s.b}</span>
              </span>
            </li>
          ))}
        </ol>

        <TicketPicker
          tiers={list}
          initialTier={tier ?? ""}
          maxPerOrder={event.maxPerOrder}
          whatsapp={event.contact.whatsapp}
        />

        {/* good to know */}
        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {[
            { k: "At the gate", v: "Order ID and pass codes, plus a photo ID for every guest." },
            { k: "Refunds", v: "Passes are non-refundable. You can transfer one to a friend." },
            { k: "Entry", v: `${event.ageLimit}+ only. No re-entry once you're inside.` },
          ].map((c) => (
            <div key={c.k} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-acid">{c.k}</p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-ash">{c.v}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
