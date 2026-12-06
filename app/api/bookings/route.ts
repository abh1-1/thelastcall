import type { NextRequest } from "next/server";
import { createBooking, BookingError } from "@/lib/bookings";
import { event } from "@/lib/event";

export const runtime = "nodejs";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[0-9+\-\s()]{10,16}$/;

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const tierId = String(body.tierId ?? "");
  const quantity = Number(body.quantity ?? 0);
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const phone = String(body.phone ?? "").trim();

  if (name.length < 2) {
    return Response.json({ error: "Please enter the name for the booking." }, { status: 400 });
  }
  if (!EMAIL.test(email)) {
    return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (!PHONE.test(phone)) {
    return Response.json({ error: "Please enter a valid mobile number." }, { status: 400 });
  }
  if (quantity > event.maxPerOrder) {
    return Response.json(
      { error: `Up to ${event.maxPerOrder} passes per booking. Email us for larger groups.` },
      { status: 400 },
    );
  }

  try {
    const booking = await createBooking({ tierId, quantity, name, email, phone });
    return Response.json({ id: booking.id, amount: booking.amount }, { status: 201 });
  } catch (err) {
    if (err instanceof BookingError) {
      return Response.json({ error: err.message }, { status: 400 });
    }
    console.error("booking failed", err);
    return Response.json(
      { error: "Something went wrong creating your booking. Please try again." },
      { status: 500 },
    );
  }
}
