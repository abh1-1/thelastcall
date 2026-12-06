import Link from "next/link";
import { event } from "@/lib/event";
import { bookingChatHref } from "@/lib/pay";
import Marquee from "./Marquee";
import { BrandMark, WhatsAppIcon } from "./BrandIcons";

export default function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-white/10 bg-night-2">
      <div className="container-x grid gap-10 py-16 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="display text-4xl">
            The Last Call <span className="text-acid">NYE</span>
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ash">
            {event.dateLabel} · {event.timeLabel} · {event.venue.name}, {event.venue.area}.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-ash">
            Produced by <span className="text-ink">{event.producer}</span>.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-acid/30 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-acid">
            {event.ageLimit}+ only · Photo ID required
          </p>
        </div>

        <div>
          <p className="kicker mb-4 text-[10px]">Tickets</p>
          <ul className="space-y-2.5 text-sm text-ash">
            <li>
              <Link href="/tickets" className="hover:text-acid">
                Buy tickets
              </Link>
            </li>
            <li>
              <Link href="/bookings" className="hover:text-acid">
                Find my booking
              </Link>
            </li>
            <li>
              <Link href="/#faq" className="hover:text-acid">
                Entry rules & FAQ
              </Link>
            </li>
            <li>
              <Link href="/#venue" className="hover:text-acid">
                Getting there
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="kicker mb-4 text-[10px]">Talk to us</p>
          <ul className="space-y-2.5 text-sm text-ash">
            <li>
              <a href={`mailto:${event.contact.email}`} className="hover:text-acid">
                {event.contact.email}
              </a>
            </li>
            <li>
              <a
                href={bookingChatHref()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-ink hover:text-acid"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                {event.contact.phone}
              </a>
            </li>
            <li>
              <a href={`tel:${event.contact.phone.replace(/\s/g, "")}`} className="hover:text-acid">
                Call {event.contact.phone}
              </a>
            </li>
            <li>
              <a
                href={event.contact.instagram}
                target="_blank"
                rel="noreferrer"
                className="hover:text-acid"
              >
                Instagram
              </a>
            </li>
          </ul>
        </div>
      </div>

      <Marquee
        tone="plain"
        reverse
        items={["Wave Productions", "Hyderabad", "31.12.26 → 01.01.27", "The Rabbit Hole Lounge"]}
      />

      <div className="container-x flex flex-col gap-3 py-6 text-[10px] font-medium uppercase tracking-[0.18em] text-ash sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} {event.producer}. All rights reserved.
        </p>
        <p className="flex items-center gap-2 normal-case tracking-normal">
          <span className="uppercase tracking-[0.18em]">Payments by</span>
          <BrandMark brand="gpay" className="h-4 w-4 text-ink/80" />
          <BrandMark brand="phonepe" className="h-4 w-4 text-ink/80" />
          <BrandMark brand="paytm" className="h-4 w-4 text-ink/80" />
          <BrandMark brand="upi" className="text-ink/80" />
        </p>
        <p>Kokapet · Hyderabad · Telangana</p>
      </div>
    </footer>
  );
}
