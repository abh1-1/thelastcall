import { randomBytes } from "node:crypto";
import { tierById, type TicketTier } from "./event";
import { readKey, writeKey } from "./store";

/**
 * Booking storage.
 *
 * This is a deliberately small seam: everything the app knows about a booking
 * lives in the `Booking` type and goes through the functions below. Today it
 * writes JSON to `.data/bookings.json` on the server. When this ships for real,
 * swap the three functions at the bottom for a database (Postgres/D1/whatever)
 * and nothing else on the site needs to change.
 *
 * Payment is collected over UPI (see lib/pay.ts). An order starts life as
 * `paymentStatus: "unpaid"`; the guest pays by intent/QR, sends the screenshot
 * on WhatsApp, and the organizer marks it `paid`. `claimed` means the guest has
 * told us the screenshot was sent and we still need to eyeball it.
 */

export type TicketCode = {
  code: string;
  tierId: string;
  tierName: string;
  admits: number;
};

export type Booking = {
  id: string;
  createdAt: string;
  tierId: string;
  tierName: string;
  quantity: number;
  amount: number;
  name: string;
  email: string;
  phone: string;
  status: "confirmed" | "cancelled";
  tickets: TicketCode[];
  paymentStatus?: "unpaid" | "claimed" | "paid";
  paymentClaimedAt?: string;
  /** When the organizer confirmed the transfer. */
  paidAt?: string;
  /** When the organizer cancelled the order. */
  cancelledAt?: string;
  /** UPI reference / screenshot note once the organizer verifies the transfer. */
  paymentRef?: string;
};

export type BookingAction = "paid" | "unpaid" | "cancel" | "restore";

export type BookingStats = {
  orders: number;
  passes: number;
  collected: number;
  pending: number;
  toVerify: number;
  cancelled: number;
};

/** Storage key. Locally this maps to `.data/bookings.json`. */
const KEY = "bookings";

async function readAll(): Promise<Booking[]> {
  const data = await readKey<Booking[]>(KEY, []);
  return Array.isArray(data) ? data : [];
}

async function writeAll(bookings: Booking[]) {
  await writeKey(KEY, bookings);
}

function orderId() {
  // Human-readable: TLC-8K3F2A
  return `TLC-${randomBytes(3).toString("hex").toUpperCase()}`;
}

function ticketCode() {
  return `TL-${randomBytes(4).toString("hex").toUpperCase()}`;
}

export type CreateBookingInput = {
  tierId: string;
  quantity: number;
  name: string;
  email: string;
  phone: string;
};

export class BookingError extends Error {}

export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  const tier: TicketTier | undefined = tierById(input.tierId);
  if (!tier) throw new BookingError("That ticket type doesn't exist.");
  if (tier.soldOut) throw new BookingError("That ticket type is sold out.");
  if (!Number.isInteger(input.quantity) || input.quantity < 1) {
    throw new BookingError("Pick at least one ticket.");
  }

  const all = await readAll();
  const sold = all
    .filter((b) => b.tierId === tier.id && b.status === "confirmed")
    .reduce((n, b) => n + b.quantity, 0);
  const left = Math.max(0, tier.capacity - tier.sold - sold);
  if (input.quantity > left) {
    throw new BookingError(
      left === 0 ? "That ticket type just sold out." : `Only ${left} left in this tier.`,
    );
  }

  const booking: Booking = {
    id: orderId(),
    createdAt: new Date().toISOString(),
    tierId: tier.id,
    tierName: tier.name,
    quantity: input.quantity,
    amount: tier.price * input.quantity,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    status: "confirmed",
    paymentStatus: "unpaid",
    tickets: Array.from({ length: input.quantity }, () => ({
      code: ticketCode(),
      tierId: tier.id,
      tierName: tier.name,
      admits: tier.admits,
    })),
  };

  await writeAll([booking, ...all]);
  return booking;
}

/**
 * Flag orders whose payment screenshot the guest says they've sent.
 * Already-paid orders are left alone.
 */
export async function markPaymentClaimed(ids: string[]): Promise<number> {
  const wanted = new Set(ids.map((id) => id.trim().toUpperCase()));
  const all = await readAll();
  let updated = 0;
  const next = all.map((b) => {
    if (!wanted.has(b.id.toUpperCase())) return b;
    if ((b.paymentStatus ?? "unpaid") !== "unpaid") return b;
    updated += 1;
    return { ...b, paymentStatus: "claimed" as const, paymentClaimedAt: new Date().toISOString() };
  });
  if (updated > 0) await writeAll(next);
  return updated;
}

export async function getBooking(id: string): Promise<Booking | null> {
  const all = await readAll();
  return all.find((b) => b.id.toUpperCase() === id.trim().toUpperCase()) ?? null;
}

/** Look up bookings by order ID or by the email used at checkout. */
export async function findBookings(query: string): Promise<Booking[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const all = await readAll();
  return all.filter((b) => b.id.toLowerCase() === q || b.email === q);
}

/** Every booking, newest first — used by the organizer dashboard. */
export async function listBookings(): Promise<Booking[]> {
  const all = await readAll();
  return [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/**
 * Organizer actions from /admin: confirm a UPI transfer, undo that, cancel an
 * order or put a cancelled order back. Returns null when the order is unknown.
 */
export async function updateBookingStatus(
  id: string,
  action: BookingAction,
  paymentRef?: string,
): Promise<Booking | null> {
  const all = await readAll();
  const wanted = id.trim().toUpperCase();
  const index = all.findIndex((b) => b.id.toUpperCase() === wanted);
  if (index === -1) return null;

  const current = all[index];
  const now = new Date().toISOString();
  let next: Booking;

  switch (action) {
    case "paid":
      next = {
        ...current,
        paymentStatus: "paid",
        paidAt: now,
        paymentRef: paymentRef?.trim() || current.paymentRef,
      };
      break;
    case "unpaid":
      next = { ...current, paymentStatus: "unpaid", paidAt: undefined, paymentRef: undefined };
      break;
    case "cancel":
      next = { ...current, status: "cancelled", cancelledAt: now };
      break;
    case "restore":
      next = { ...current, status: "confirmed", cancelledAt: undefined };
      break;
  }

  all[index] = next;
  await writeAll(all);
  return next;
}

export function bookingStats(bookings: Booking[]): BookingStats {
  const live = bookings.filter((b) => b.status === "confirmed");
  const paid = live.filter((b) => b.paymentStatus === "paid");
  return {
    orders: live.length,
    passes: live.reduce((n, b) => n + b.quantity, 0),
    collected: paid.reduce((n, b) => n + b.amount, 0),
    pending: live
      .filter((b) => (b.paymentStatus ?? "unpaid") !== "paid")
      .reduce((n, b) => n + b.amount, 0),
    toVerify: live.filter((b) => b.paymentStatus === "claimed").length,
    cancelled: bookings.length - live.length,
  };
}

export async function tierAvailability(): Promise<Record<string, number>> {
  const all = await readAll();
  const out: Record<string, number> = {};
  for (const b of all) {
    if (b.status !== "confirmed") continue;
    out[b.tierId] = (out[b.tierId] ?? 0) + b.quantity;
  }
  return out;
}
