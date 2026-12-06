"use client";

import { usePathname } from "next/navigation";
import { bookingChatHref } from "@/lib/pay";
import { WhatsAppIcon } from "./BrandIcons";

/** Always-there escape hatch: book or ask a question without leaving the page. */
export default function FloatingWhatsApp() {
  const pathname = usePathname();
  // The tickets page has its own sticky action bar on mobile.
  const lift = pathname === "/tickets";

  return (
    <a
      href={bookingChatHref()}
      target="_blank"
      rel="noreferrer"
      aria-label="Book or ask on WhatsApp"
      className={`wa-float fixed right-4 z-[95] flex items-center gap-2.5 rounded-full bg-[#25D366] py-3 pl-3.5 pr-3.5 text-[#052313] shadow-[0_18px_40px_-12px_rgba(37,211,102,0.75)] sm:right-6 sm:pr-5 ${
        lift
          ? "bottom-[5.4rem] lg:bottom-6"
          : "bottom-4 sm:bottom-6"
      }`}
    >
      <WhatsAppIcon className="h-6 w-6" />
      <span className="hidden text-[10px] font-extrabold uppercase tracking-[0.16em] sm:inline">
        Book on WhatsApp
      </span>
    </a>
  );
}
