/**
 * SINGLE SOURCE OF TRUTH for event details.
 *
 * ⚠️ PLACEHOLDER DATA — the venue, timings, ticket tiers and prices below are
 * plausible samples for Hyderabad, not confirmed details. Replace them with the
 * real details from the client; nothing else in the site hardcodes them.
 */

export type TicketTier = {
  id: string;
  name: string;
  tagline: string;
  price: number; // per pass, INR
  doorPrice?: number;
  admits: number; // people per pass
  perks: string[];
  /** Inventory shown/left for this tier. Sample numbers. */
  capacity: number;
  sold: number;
  badge?: string;
  soldOut?: boolean;
};

export const event = {
  name: "The Last Call NYE",
  producer: "Wave Productions",
  tagline: "Down the rabbit hole. One last call before the year runs out.",
  description:
    "Wave Productions takes over The Rabbit Hole Lounge in Kokapet for one night only — three rooms deep, from the terrace upstairs to the basement club. Resident DJs, live percussion, a bar that keeps pouring till midnight and a countdown that lands exactly when the year turns.",
  city: "Hyderabad",
  /** ISO date/time of the event start (IST). */
  startsAt: "2026-12-31T21:00:00+05:30",
  endsAt: "2027-01-01T00:00:00+05:30",
  doorsAt: "9:00 PM",
  dateLabel: "Thu, 31 Dec 2026 → Fri, 1 Jan 2027",
  timeLabel: "9:00 PM – 12:00 AM",
  venue: {
    name: "The Rabbit Hole Lounge",
    area: "Kokapet, Hyderabad",
    address: "The Rabbit Hole Lounge, Kokapet Main Road, Kokapet, Hyderabad, Telangana 500075",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=The+Rabbit+Hole+Lounge+Kokapet+Hyderabad",
    parking: "Valet at the building entrance, self-parking in the basement. Expect a queue after 10 PM.",
    gettingThere: "10 minutes from the Financial District, 20 from Gachibowli. Cabs drop at the lounge entrance.",
  },
  ageLimit: 21,
  dressCode: "Smart casual — no shorts, no flip-flops. The terrace gets cold after midnight.",
  contact: {
    email: "tickets@waveproductions.in",
    phone: "+91 72868 38744",
    /** wa.me needs digits only, with the country code. */
    whatsapp: "917286838744",
    instagram: "https://instagram.com",
  },
  /**
   * UPI collection details. These are read on the server only to build payment
   * intents and the QR payload — the VPA is never printed anywhere on the site.
   */
  payments: {
    upiId: "saiteja12yadav-2@okicici",
    payeeName: "Wave Productions",
  },
  /** Sample capacity-shaping detail shown on the ticket page. */
  totalCapacity: 1200,
  bookingFeeNote: "All prices are per pass and include GST. No convenience fee at checkout.",
  maxPerOrder: 8,
} as const;

export const tiers: TicketTier[] = [
  {
    id: "general",
    name: "General Entry",
    tagline: "Standing, all three rooms, full countdown",
    price: 1499,
    doorPrice: 1999,
    admits: 1,
    perks: ["Entry to all three rooms", "1 welcome drink", "Midnight countdown with the crowd"],
    capacity: 700,
    sold: 486,
  },
  {
    id: "couple",
    name: "Couple Pass",
    tagline: "Two entries, one price, better value",
    price: 2799,
    doorPrice: 3499,
    admits: 2,
    perks: ["Entry for two", "2 welcome drinks each", "Priority entry lane"],
    capacity: 200,
    sold: 141,
    badge: "Best value",
  },
  {
    id: "vip",
    name: "VIP Table",
    tagline: "Reserved table for four, upstairs",
    price: 9999,
    admits: 4,
    perks: [
      "Reserved table on the upper terrace",
      "Bottle of premium spirit + mixers",
      "Dedicated server all night",
      "Skip-the-line entry",
    ],
    capacity: 40,
    sold: 22,
    badge: "Tables limited",
  },
  {
    id: "backstage",
    name: "Backstage",
    tagline: "For the ones who stay for the last song",
    price: 4499,
    admits: 1,
    perks: [
      "Artist-area access with the DJs",
      "Open bar till midnight",
      "Afterparty invite",
      "Limited to 30 passes",
    ],
    capacity: 30,
    sold: 30,
    soldOut: true,
  },
];

export const highlights = [
  {
    title: "Three rooms, one ticket",
    body: "The terrace, the main floor and the basement club — one pass gets you into all of them, all night.",
  },
  {
    title: "Live percussion + resident DJs",
    body: "House and disco early, Bollywood and Telugu hits after midnight, live dhol at the countdown.",
  },
  {
    title: "Midnight balloon drop",
    body: "Countdown on the big screen, confetti over the terrace and a toast on the house.",
  },
  {
    title: "Food till midnight",
    body: "Hyderabadi small plates, a biryani counter and desserts right through the countdown.",
  },
];

export const faqs = [
  {
    q: "What's the age limit?",
    a: "21 and above. Every guest needs a valid government photo ID — Aadhaar, driving licence or passport. No ID, no entry, and tickets are non-refundable in that case.",
  },
  {
    q: "How do I pay?",
    a: "Pick your passes, then pay the exact amount from the UPI app you already use — Google Pay, PhonePe, Paytm, BHIM or any other. The order page has a payment QR and one-tap app links, and the amount is pre-filled for you.",
  },
  {
    q: "How do I get my tickets?",
    a: "After paying, send the payment screenshot to us on WhatsApp with your order ID. We confirm it, usually within a few minutes, and your ticket codes on the order page become your entry pass. Show them at the gate with a photo ID.",
  },
  {
    q: "Can I book over WhatsApp instead?",
    a: "Yes. Tap any WhatsApp button on the site, tell us the pass and how many, and we'll hold them for you and send the payment details on chat.",
  },
  {
    q: "Can I buy at the door?",
    a: "Only if the night isn't sold out, and door prices are higher than online. VIP tables and backstage passes are online only.",
  },
  {
    q: "Is re-entry allowed?",
    a: "No re-entry once you're inside. If you step out you'll need a fresh ticket.",
  },
  {
    q: "Can I cancel or transfer a booking?",
    a: "Bookings are non-refundable. You can transfer a ticket to a friend — just carry the order ID and their ID at the gate.",
  },
  {
    q: "What about parking and cabs?",
    a: "Valet and self-parking at the hotel basement. Cabs are available at the lobby; expect surge pricing after midnight.",
  },
];

export function tierById(id: string) {
  return tiers.find((t) => t.id === id);
}

export function seatsLeft(t: TicketTier) {
  return Math.max(0, t.capacity - t.sold);
}
