import type { NextRequest } from "next/server";
import { isAdmin } from "@/lib/admin";
import { updateBookingStatus, type BookingAction } from "@/lib/bookings";

export const runtime = "nodejs";

const ACTIONS: BookingAction[] = ["paid", "unpaid", "cancel", "restore"];

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) {
    return Response.json({ error: "Not signed in." }, { status: 401 });
  }

  const { id } = await ctx.params;

  let action = "";
  let paymentRef: string | undefined;
  try {
    const body = (await req.json()) as { action?: unknown; paymentRef?: unknown };
    action = typeof body.action === "string" ? body.action : "";
    paymentRef =
      typeof body.paymentRef === "string" ? body.paymentRef.slice(0, 120).trim() : undefined;
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!ACTIONS.includes(action as BookingAction)) {
    return Response.json({ error: "Unknown action." }, { status: 400 });
  }

  const booking = await updateBookingStatus(id, action as BookingAction, paymentRef);
  if (!booking) {
    return Response.json({ error: "No booking with that order ID." }, { status: 404 });
  }

  return Response.json(
    { ok: true, booking },
    { headers: { "Cache-Control": "no-store" } },
  );
}
