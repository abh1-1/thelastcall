import { isAdmin } from "@/lib/admin";
import { listBookings } from "@/lib/bookings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function cell(value: string | number) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export async function GET() {
  if (!(await isAdmin())) {
    return Response.json({ error: "Not signed in." }, { status: 401 });
  }

  const bookings = await listBookings();
  const header = [
    "Order ID",
    "Created (IST)",
    "Guest",
    "Email",
    "Phone",
    "Tier",
    "Quantity",
    "Amount (INR)",
    "Booking status",
    "Payment status",
    "Payment ref",
    "Pass codes",
  ];

  const rows = bookings.map((b) =>
    [
      b.id,
      new Date(b.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
      b.name,
      b.email,
      b.phone,
      b.tierName,
      b.quantity,
      b.amount,
      b.status,
      b.paymentStatus ?? "unpaid",
      b.paymentRef ?? "",
      b.tickets.map((t) => t.code).join(" "),
    ].map(cell),
  );

  const csv = [header.map(cell), ...rows].map((row) => row.join(",")).join("\r\n");

  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="last-call-bookings-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
