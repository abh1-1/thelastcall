import { markPaymentClaimed } from "@/lib/bookings";

export const runtime = "nodejs";

/**
 * Called when the guest says they've sent the payment screenshot on WhatsApp.
 * It does not take money — it flags the order for the organizer to verify.
 */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const ids = Array.isArray((body as { ids?: unknown })?.ids)
    ? ((body as { ids: unknown[] }).ids
        .map((v) => String(v).trim().toUpperCase())
        .filter(Boolean)
        .slice(0, 12) as string[])
    : [];

  if (ids.length === 0) {
    return Response.json({ error: "No order to update." }, { status: 400 });
  }

  const updated = await markPaymentClaimed(ids);
  return Response.json({ ok: true, updated });
}
