import Image from "next/image";
import Link from "next/link";
import { event, tiers, highlights, faqs, seatsLeft } from "@/lib/event";
import { price } from "@/lib/format";
import Countdown from "@/components/Countdown";
import Marquee from "@/components/Marquee";
import Reveal from "@/components/Reveal";
import { BrandMark, WhatsAppIcon } from "@/components/BrandIcons";
import { bookingChatHref } from "@/lib/pay";

const rooms = [
  {
    no: "01",
    name: "The Terrace",
    time: "9 PM — late",
    body: "Open sky, string lights and the first drink of the night. House and disco while the city lights come on.",
  },
  {
    no: "02",
    name: "The Main Floor",
    time: "10 PM — late",
    body: "The Rabbit Hole's biggest room. Resident DJs, live percussion at 11, and the countdown on the big screen.",
  },
  {
    no: "03",
    name: "The Basement",
    time: "11 PM — late",
    body: "Low ceilings, heavy bass. For the ones who don't want the night to get polite.",
  },
];

const schedule = [
  { time: "9:00 PM", what: "Doors open", note: "Welcome drink on entry. Terrace and main floor live." },
  { time: "10:00 PM", what: "Resident DJ set", note: "House, disco and the first wave of the night." },
  { time: "11:00 PM", what: "Live percussion", note: "Dhol and drums take over the main floor." },
  { time: "11:50 PM", what: "The toast", note: "Glasses up. Countdown on the big screen." },
  { time: "12:00 AM", what: "Happy new year", note: "Balloon drop, confetti and one last call." },
];

export default function HomePage() {
  const from = Math.min(...tiers.filter((t) => !t.soldOut).map((t) => t.price));
  const totalLeft = tiers.reduce((n, t) => n + (t.soldOut ? 0 : seatsLeft(t)), 0);
  const chatHref = bookingChatHref();
  const payMethods = [
    { brand: "gpay", label: "Google Pay" },
    { brand: "phonepe", label: "PhonePe" },
    { brand: "paytm", label: "Paytm" },
    { brand: "upi", label: "Any UPI app" },
  ] as const;

  return (
    <>
      {/* ══ HERO ═════════════════════════════════════════════════ */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <Image
            src="/images/hero.jpg"
            alt="Guests celebrating on a rooftop at night with the Hyderabad skyline behind"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-60"
          />
          <div className="absolute inset-0 bg-night/60" />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/75 to-night/65" />
          {/* tunnel */}
          <div
            className="pulse-glow absolute left-1/2 top-1/2 -z-10 h-[150vmax] w-[150vmax] -translate-x-1/2 -translate-y-1/2 opacity-45 spin-slower"
            style={{
              background:
                "repeating-conic-gradient(from 0deg, rgba(216,255,62,0.22) 0deg 4deg, transparent 4deg 14deg)",
              maskImage:
                "radial-gradient(circle at center, rgba(0,0,0,0.9) 8%, rgba(0,0,0,0.35) 34%, transparent 62%)",
              WebkitMaskImage:
                "radial-gradient(circle at center, rgba(0,0,0,0.9) 8%, rgba(0,0,0,0.35) 34%, transparent 62%)",
            }}
          />
          <div className="absolute -left-40 top-1/3 h-[38rem] w-[38rem] rounded-full bg-pink/20 blur-[120px]" />
          <div className="absolute -right-40 bottom-0 h-[34rem] w-[34rem] rounded-full bg-violet/20 blur-[120px]" />
        </div>

        {/* floating stickers */}
        <div className="pointer-events-none absolute inset-0 hidden lg:block">
          <div
            className="floaty absolute right-[7%] top-32 rounded-full border border-acid/50 bg-acid/10 px-5 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-acid backdrop-blur-md"
            style={{ "--tilt": "-8deg" } as React.CSSProperties}
          >
            21+ only
          </div>
          <div
            className="floaty absolute right-[16%] top-[46%] rotate-6 rounded-2xl border border-pink/50 bg-pink/15 px-4 py-3 text-[10px] font-bold uppercase tracking-[0.18em] text-pink backdrop-blur-md"
            style={{ "--tilt": "6deg", animationDelay: "1.2s" } as React.CSSProperties}
          >
            One night only
          </div>
        </div>

        <div className="container-x flex min-h-[88vh] flex-col justify-end pb-10 pt-20 sm:pb-14">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-acid px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-night">
                {event.producer} presents
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-ash">
                31.12.26 → 01.01.27
              </span>
            </div>

            <h1 className="mt-5">
              <span className="display block text-[19vw] leading-[0.82] sm:text-[9rem] lg:text-[11.5rem]">
                The Last
              </span>
              <span className="display relative block text-[19vw] leading-[0.82] text-acid acid-glow sm:text-[9rem] lg:text-[11.5rem]">
                Call
                <span className="ml-3 inline-block align-baseline text-[5vw] text-ink sm:text-[2.2rem] lg:text-[2.9rem]">
                  NYE
                </span>
              </span>
            </h1>

            <p className="mt-6 max-w-xl border-l-2 border-acid/60 pl-4 text-sm leading-relaxed text-ink/80">
              {event.tagline} Three rooms at <strong className="text-ink">{event.venue.name}</strong>,
              Kokapet — from the terrace down to the basement, 9 PM till midnight.
            </p>
          </div>

          <div>
            <div className="mt-8 flex flex-col gap-6 border-t border-white/12 pt-6 lg:flex-row lg:items-center lg:justify-between">
              <Countdown startsAt={event.startsAt} />
              <div className="flex flex-wrap items-center gap-3">
                <Link href="/tickets" className="btn btn-acid">
                  Book from {price(from)}
                </Link>
                <a
                  href={chatHref}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-wa"
                >
                  <WhatsAppIcon className="h-4 w-4" /> Book on WhatsApp
                </a>
                <Link href="#rooms" className="btn btn-ghost">
                  What's inside ↓
                </Link>
              </div>
            </div>
          </div>

          {totalLeft > 0 && (
            <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.2em] text-ash">
              <span className="mr-2 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-acid align-middle" />
              {totalLeft} passes left · doors {event.doorsAt}
            </p>
          )}
        </div>
      </section>

      <Marquee
        items={[
          "3 rooms",
          "1 ticket",
          "9 PM to midnight",
          "Live percussion + resident DJs",
          "The Rabbit Hole Lounge, Kokapet",
          "21+",
        ]}
      />

      {/* ══ ROOMS ════════════════════════════════════════════════ */}
      <section id="rooms" className="relative scroll-mt-20 overflow-hidden py-20 sm:py-28">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal>
              <p className="kicker">
                <span className="h-px w-8 bg-acid" /> Down the hole
              </p>
              <h2 className="display mt-4 text-[13vw] leading-[0.85] sm:text-[5.5rem]">
                Three rooms.
                <br />
                <span className="outline-text">One ticket.</span>
              </h2>
            </Reveal>
            <Reveal delay={100}>
              <p className="max-w-xs text-sm leading-relaxed text-ash">
                {event.description}
              </p>
            </Reveal>
          </div>

          <div className="mt-14 grid gap-4 lg:grid-cols-3">
            {rooms.map((r, i) => (
              <Reveal key={r.no} delay={i * 90}>
                <article className="group card relative h-full overflow-hidden p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-acid/50">
                  <div
                    className="pointer-events-none absolute -right-6 -top-10 display text-[9rem] leading-none text-white/5 transition-colors duration-300 group-hover:text-acid/15"
                    aria-hidden
                  >
                    {r.no}
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-acid">
                    Room {r.no}
                  </p>
                  <h3 className="display mt-3 text-3xl">{r.name}</h3>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ash">
                    {r.time}
                  </p>
                  <p className="mt-5 text-[13px] leading-relaxed text-ash">{r.body}</p>
                  <div className="mt-6 h-px w-full bg-white/10 transition-colors group-hover:bg-acid/40" />
                  <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-ink/60 group-hover:text-acid">
                    Included with every pass
                  </p>
                </article>
              </Reveal>
            ))}
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {highlights.map((h, i) => (
              <Reveal key={h.title} delay={i * 60}>
                <div className="border-t border-white/15 pt-4">
                  <p className="text-[13px] font-semibold">{h.title}</p>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-ash">{h.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ══ TICKETS ══════════════════════════════════════════════ */}
      <section
        id="tickets"
        className="relative scroll-mt-20 overflow-hidden border-y border-white/10 bg-night-2 py-20 sm:py-28"
      >
        <div className="pointer-events-none absolute -left-32 top-0 h-[30rem] w-[30rem] rounded-full bg-pink/15 blur-[120px]" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-[30rem] w-[30rem] rounded-full bg-acid/10 blur-[120px]" />

        <div className="container-x relative">
          <Reveal>
            <p className="kicker">
              <span className="h-px w-8 bg-acid" /> Tickets
            </p>
            <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
              <h2 className="display text-[14vw] leading-[0.84] sm:text-[6.5rem]">
                Pick your
                <br />
                <span className="text-pink pink-glow">pass</span>
              </h2>
              <div className="max-w-xs">
                <p className="text-sm leading-relaxed text-ash">{event.bookingFeeNote}</p>
                <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-acid">
                  {totalLeft} left across all tiers
                </p>
              </div>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {tiers.map((t, i) => {
              const left = seatsLeft(t);
              const out = t.soldOut || left === 0;
              const highlight = t.badge === "Best value";
              return (
                <Reveal key={t.id} delay={i * 80}>
                  <div
                    className={`group card relative flex h-full flex-col overflow-hidden p-6 transition-all duration-300 hover:-translate-y-2 ${
                      highlight ? "border-pink/60" : "hover:border-acid/50"
                    }`}
                  >
                    {t.badge && (
                      <span
                        className={`absolute right-4 top-4 -rotate-3 rounded-full px-3 py-1 text-[9px] font-extrabold uppercase tracking-[0.14em] ${
                          highlight ? "bg-pink text-night" : "bg-white/10 text-ink"
                        }`}
                      >
                        {t.badge}
                      </span>
                    )}

                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ash">
                      {String(i + 1).padStart(2, "0")} / 04
                    </p>
                    <h3 className="display mt-4 text-2xl leading-tight">{t.name}</h3>
                    <p className="mt-1.5 text-[12px] leading-relaxed text-ash">{t.tagline}</p>

                    <p className="mt-6 flex items-baseline gap-1.5">
                      <span className={`display text-4xl ${highlight ? "text-pink" : ""}`}>
                        {price(t.price)}
                      </span>
                      {t.admits > 1 && (
                        <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-ash">
                          / {t.admits} pax
                        </span>
                      )}
                    </p>
                    {t.doorPrice && (
                      <p className="mt-1 font-mono text-[10px] text-ash line-through">
                        door {price(t.doorPrice)}
                      </p>
                    )}

                    <ul className="mt-5 flex-1 space-y-2 text-[12px] leading-relaxed text-ash">
                      {t.perks.map((p) => (
                        <li key={p} className="flex gap-2">
                          <span className="mt-[6px] text-acid">›</span>
                          {p}
                        </li>
                      ))}
                    </ul>

                    <div className="mt-6">
                      {out ? (
                        <p className="rounded-full border border-white/12 py-3 text-center text-[10px] font-bold uppercase tracking-[0.18em] text-ash">
                          Sold out
                        </p>
                      ) : (
                        <>
                          <Link
                            href={`/tickets?tier=${t.id}`}
                            className={`btn w-full ${highlight ? "btn-pink" : "btn-acid"}`}
                          >
                            Select
                          </Link>
                          <p className="mt-2 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-ash">
                            {left} left
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══ HOW YOU PAY ═════════════════════════════════════════ */}
      <section className="relative overflow-hidden border-b border-white/10 py-20 sm:py-24">
        <div className="pointer-events-none absolute -left-32 top-10 h-[26rem] w-[26rem] rounded-full bg-violet/15 blur-[120px]" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-[26rem] w-[26rem] rounded-full bg-acid/[0.08] blur-[120px]" />

        <div className="container-x relative grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <Reveal>
            <p className="kicker">
              <span className="h-px w-8 bg-acid" /> Zero friction
            </p>
            <h2 className="display mt-4 text-[12vw] leading-[0.86] sm:text-[4.5rem]">
              Pay the way
              <br />
              <span className="text-acid">you already pay</span>
            </h2>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-ash">
              No card forms, no OTP maze. Pay from any UPI app with the amount already filled in,
              then send us the screenshot on WhatsApp. We verify it and your passes go live —
              usually in minutes, even at 2 AM.
            </p>

            <div className="mt-7 flex flex-wrap gap-2">
              {payMethods.map((p) => (
                <span
                  key={p.brand}
                  className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-ink/90"
                >
                  <BrandMark brand={p.brand} className="h-4 w-4" />
                  {p.label}
                </span>
              ))}
            </div>

            <a
              href={chatHref}
              target="_blank"
              rel="noreferrer"
              className="btn btn-wa mt-7"
            >
              <WhatsAppIcon className="h-4 w-4" /> Book on WhatsApp
            </a>
          </Reveal>

          <Reveal delay={110}>
            <ol className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {[
                {
                  n: "01",
                  t: "Pick your passes",
                  b: "Choose a tier and quantity. We hold them for you while you pay — no double selling.",
                },
                {
                  n: "02",
                  t: "Scan or tap, pay by UPI",
                  b: "The QR and app buttons carry the exact amount and your order reference. Nothing to type.",
                },
                {
                  n: "03",
                  t: "Screenshot on WhatsApp",
                  b: "One tap opens the chat with your order ID written in. We confirm and unlock your passes.",
                },
              ].map((s) => (
                <li
                  key={s.n}
                  className="card group flex gap-4 p-5 transition-colors duration-300 hover:border-acid/40"
                >
                  <span className="display text-3xl leading-none text-white/15 transition-colors group-hover:text-acid sm:text-4xl">
                    {s.n}
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold">{s.t}</p>
                    <p className="mt-1 text-[12px] leading-relaxed text-ash">{s.b}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* ══ SCHEDULE ════════════════════════════════════════════ */}
      <section className="container-x py-20 sm:py-28">
        <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr]">
          <Reveal>
            <p className="kicker">
              <span className="h-px w-8 bg-acid" /> Run of show
            </p>
            <h2 className="display mt-4 text-[12vw] leading-[0.86] sm:text-[4.5rem]">
              The clock
              <br />
              <span className="outline-text">is the plan</span>
            </h2>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ash">
              Everything lands at midnight. Doors at 9, the last song at 12. Get in early — the
              queue at Kokapet is real.
            </p>
            <Link href="/tickets" className="btn btn-acid mt-7">
              Book your pass
            </Link>
          </Reveal>

          <Reveal delay={100}>
            <ol className="relative border-l border-white/12 pl-6 sm:pl-8">
              {schedule.map((s) => (
                <li key={s.time} className="group relative pb-8 last:pb-0">
                  <span className="absolute -left-[calc(1.5rem+1px)] top-2 h-2 w-2 -translate-x-1/2 rounded-full bg-acid shadow-[0_0_14px_rgba(216,255,62,0.8)] sm:-left-[calc(2rem+1px)]" />
                  <div className="flex flex-wrap items-baseline gap-x-4">
                    <span className="font-mono text-xs font-medium uppercase tracking-[0.12em] text-acid">
                      {s.time}
                    </span>
                    <h3 className="text-base font-semibold">{s.what}</h3>
                  </div>
                  <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-ash">{s.note}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* ══ VENUE ═══════════════════════════════════════════════ */}
      <section
        id="venue"
        className="relative scroll-mt-20 overflow-hidden border-y border-white/10 py-20 sm:py-24"
      >
        <p
          aria-hidden
          className="display pointer-events-none absolute inset-x-0 top-6 whitespace-nowrap text-center text-[18vw] leading-none text-white/[0.04]"
        >
          Kokapet Kokapet
        </p>

        <div className="container-x relative grid gap-12 lg:grid-cols-[1.05fr_1fr]">
          <Reveal>
            <p className="kicker">
              <span className="h-px w-8 bg-acid" /> The venue
            </p>
            <h2 className="display mt-4 text-[12vw] leading-[0.86] sm:text-[4.5rem]">
              The Rabbit
              <br />
              <span className="text-acid">Hole</span> Lounge
            </h2>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-ash">
              Kokapet, Hyderabad
            </p>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-ash">{event.venue.address}</p>

            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                { k: "Getting there", v: event.venue.gettingThere },
                { k: "Parking", v: event.venue.parking },
                { k: "Dress code", v: event.dressCode },
                { k: "At the gate", v: "Order ID + photo ID for every guest. Re-entry not allowed." },
              ].map((c) => (
                <div
                  key={c.k}
                  className="border-l border-acid/40 pl-4 transition-colors hover:border-pink"
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-acid">
                    {c.k}
                  </p>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-ash">{c.v}</p>
                </div>
              ))}
            </div>

            <a
              href={event.venue.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost mt-8"
            >
              Open in Maps ↗
            </a>
          </Reveal>

          <Reveal delay={120}>
            <div className="relative overflow-hidden rounded-2xl border border-white/12">
              <Image
                src="/images/bar.jpg"
                alt="A cocktail being poured at a dark bar"
                width={1184}
                height={880}
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="h-[300px] w-full object-cover sm:h-[420px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-night via-night/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-acid">
                  Bar open till midnight
                </p>
                <p className="mt-1 max-w-sm text-sm text-ink/90">
                  Signature cocktails, premium spirits, and a bar team that keeps up with the
                  countdown.
                </p>
              </div>
              <div className="checker absolute left-0 top-0 h-16 w-16 opacity-30" />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="card p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ash">Doors</p>
                <p className="display mt-1 text-2xl">{event.doorsAt}</p>
              </div>
              <div className="card p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ash">
                  Last call
                </p>
                <p className="display mt-1 text-2xl">12:00 AM</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══ FAQ ═════════════════════════════════════════════════ */}
      <section id="faq" className="container-x scroll-mt-20 py-20 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <p className="kicker">
              <span className="h-px w-8 bg-acid" /> Good to know
            </p>
            <h2 className="display mt-4 text-[12vw] leading-[0.86] sm:text-[4.5rem]">
              Rules of
              <br />
              <span className="text-pink">the hole</span>
            </h2>
            <p className="mt-5 max-w-sm text-sm text-ash">
              Anything else, write to{" "}
              <a className="text-acid hover:underline" href={`mailto:${event.contact.email}`}>
                {event.contact.email}
              </a>
              .
            </p>
          </Reveal>

          <Reveal delay={100}>
            <div className="divide-y divide-white/10 border-y border-white/10">
              {faqs.map((f) => (
                <details key={f.q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold transition-colors hover:text-acid">
                    {f.q}
                    <span className="font-mono text-lg text-acid transition-transform duration-200 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-ash">{f.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══ CTA ═════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden border-t border-white/10 py-24">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(216,255,62,0.18),transparent_60%)]" />
        <div className="container-x relative text-center">
          <Reveal>
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-acid">
              31.12.2026 · 9 PM · Kokapet
            </p>
            <h2 className="display mx-auto mt-5 max-w-4xl text-[15vw] leading-[0.84] sm:text-[7rem]">
              One last <span className="text-acid acid-glow">call</span>
            </h2>
            <p className="mx-auto mt-5 max-w-md text-sm text-ash">
              {totalLeft > 0
                ? `${totalLeft} passes left. Tables and backstage go first — this is not a walk-in night.`
                : "This one's gone. Email us and we'll put you on the waitlist."}
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Link href="/tickets" className="btn btn-acid !px-8 !py-4 !text-xs">
                Book tickets
              </Link>
              <a
                href={chatHref}
                target="_blank"
                rel="noreferrer"
                className="btn btn-wa !px-8 !py-4 !text-xs"
              >
                <WhatsAppIcon className="h-4 w-4" /> WhatsApp us
              </a>
              <Link href="/bookings" className="btn btn-ghost !px-8 !py-4 !text-xs">
                Find my booking
              </Link>
            </div>
            <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.22em] text-ash">
              An {event.producer} production
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
