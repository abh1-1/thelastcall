import Link from "next/link";
import { event } from "@/lib/event";
import { bookingChatHref } from "@/lib/pay";
import { WhatsAppIcon } from "./BrandIcons";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-night/95 backdrop-blur-xl">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/" className="group flex items-baseline gap-2.5 leading-none">
          <span className="display text-xl tracking-wide transition-colors group-hover:text-acid">
            {event.name}
          </span>
          <span className="hidden text-[9px] font-bold uppercase tracking-[0.22em] text-ash sm:inline">
            by {event.producer}
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-[11px] font-bold uppercase tracking-[0.16em] text-ash md:flex">
          <Link href="/#rooms" className="transition-colors hover:text-acid">
            The Rooms
          </Link>
          <Link href="/#tickets" className="transition-colors hover:text-acid">
            Tickets
          </Link>
          <Link href="/#venue" className="transition-colors hover:text-acid">
            Venue
          </Link>
          <Link href="/bookings" className="transition-colors hover:text-acid">
            My Booking
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={bookingChatHref()}
            target="_blank"
            rel="noreferrer"
            aria-label="Book on WhatsApp"
            className="grid h-10 w-10 place-items-center rounded-full border border-[#25D366]/40 text-[#6ef0a0] transition-colors hover:bg-[#25D366]/15"
          >
            <WhatsAppIcon className="h-5 w-5" />
          </a>
          <Link href="/tickets" className="btn btn-acid !px-5 !py-2.5 !text-[10px] flicker">
            Book tickets →
          </Link>
        </div>
      </div>
    </header>
  );
}
