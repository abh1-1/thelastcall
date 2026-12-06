import Link from "next/link";
import { findBookings } from "@/lib/bookings";
import { event } from "@/lib/event";
import { price, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const results = query ? await findBookings(query) : [];

  return (
    <div className="container-x max-w-3xl py-14">
      <p className="kicker">My booking</p>
      <h1 className="display mt-3 text-5xl leading-[0.88] sm:text-6xl">
        Find your <span className="text-acid">tickets</span>
      </h1>
      <p className="mt-3 max-w-lg text-sm text-ash">
        Enter the order ID from your confirmation (for example TLC-8K3F2A) or the email you booked
        with.
      </p>

      <form method="get" className="mt-7 flex flex-col gap-3 sm:flex-row">
        <input
          name="q"
          defaultValue={query}
          className="field"
          placeholder="Order ID or email"
          aria-label="Order ID or email"
        />
        <button type="submit" className="btn btn-acid shrink-0">
          Find booking
        </button>
      </form>

      {query && (
        <div className="mt-8">
          {results.length === 0 ? (
            <div className="card p-6 text-sm text-ash">
              No booking found for <span className="text-ink">{query}</span>. Check the order ID or
              try the email you booked with. Still stuck? Write to{" "}
              <a className="text-acid hover:underline" href={`mailto:${event.contact.email}`}>
                {event.contact.email}
              </a>
              .
            </div>
          ) : (
            <ul className="space-y-3">
              {results.map((b) => (
                <li key={b.id}>
                  <Link
                    href={`/booking/${b.id}`}
                    className="card flex flex-wrap items-center justify-between gap-4 p-5 transition-all hover:-translate-y-0.5 hover:border-acid/60"
                  >
                    <div>
                      <p className="font-mono text-sm tracking-wider text-acid">{b.id}</p>
                      <p className="mt-1 text-sm">
                        {b.quantity} × {b.tierName} · {b.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-ash">
                        Booked {formatDate(b.createdAt)} · {b.status}
                      </p>
                    </div>
                    <span className="text-sm font-medium">{price(b.amount)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
