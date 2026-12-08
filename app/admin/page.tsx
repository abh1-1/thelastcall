import type { Metadata } from "next";
import { adminConfigured, isAdmin } from "@/lib/admin";
import { bookingStats, listBookings } from "@/lib/bookings";
import AdminDashboard from "./AdminDashboard";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bookings — The Last Call NYE",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  if (!adminConfigured()) {
    return (
      <div className="container-x max-w-2xl py-14">
        <p className="kicker">Organizer</p>
        <h1 className="display mt-3 text-5xl leading-[0.9]">
          Set the <span className="text-acid">password</span>
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-ash">
          The bookings dashboard is locked until an organizer password exists. Add an environment
          variable named <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-ink">ADMIN_PASSWORD</code>{" "}
          with the password the team will use, then reload this page.
        </p>
        <div className="card mt-6 space-y-3 p-5 text-[13px] leading-relaxed text-ash">
          <p>
            <strong className="text-ink">Freebuff Sites:</strong> Sites → Secrets →{" "}
            <span className="font-mono text-ink">ADMIN_PASSWORD</span>, then redeploy.
          </p>
          <p>
            <strong className="text-ink">Vercel / Netlify:</strong> add it under the project&apos;s
            environment variables.
          </p>
          <p>
            <strong className="text-ink">Locally:</strong> put{" "}
            <span className="font-mono text-ink">ADMIN_PASSWORD=your-password</span> in{" "}
            <span className="font-mono text-ink">.env.local</span> and restart{" "}
            <span className="font-mono text-ink">npm run dev</span>.
          </p>
        </div>
      </div>
    );
  }

  if (!(await isAdmin())) {
    return <LoginForm />;
  }

  const bookings = await listBookings();
  return <AdminDashboard bookings={bookings} stats={bookingStats(bookings)} />;
}
