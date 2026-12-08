import { isAdmin } from "@/lib/admin";
import { bookingStats, listBookings } from "@/lib/bookings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) {
    return Response.json({ error: "Not signed in." }, { status: 401 });
  }
  const bookings = await listBookings();
  return Response.json(
    { bookings, stats: bookingStats(bookings) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
