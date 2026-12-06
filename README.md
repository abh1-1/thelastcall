# The Last Call NYE — Wave Productions

Booking site for **The Last Call NYE**, a New Year's Eve party in Hyderabad produced by
**Wave Productions**. Next.js App Router + Tailwind CSS v4.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Deploy (Vercel / Netlify)

The app is a stock Next.js App Router project and needs no host-specific code.

**Vercel** — import the repo and deploy. `vercel.json` pins the framework; no build overrides
needed.

**Netlify** — import the repo; `netlify.toml` sets the build command, Node 20 and the
`@netlify/plugin-nextjs` runtime.

**Storage is the one thing to configure.** Serverless hosts have a read-only filesystem, so
bookings cannot live in `.data/`. Create a free Upstash Redis database and add these environment
variables in the host's dashboard (both hosts, same names):

```
UPSTASH_REDIS_REST_URL=https://…upstash.io
UPSTASH_REDIS_REST_TOKEN=…
```

`.env.example` lists them. Locally, leave both unset and bookings are written to
`.data/bookings.json`. If they are missing on Vercel/Netlify the app fails booking creation
loudly instead of silently losing orders.

## Where things live

| What | File |
| --- | --- |
| All event details, tiers, prices, FAQ, contact, UPI details | `lib/event.ts` |
| UPI intent + WhatsApp link builders | `lib/pay.ts` |
| Booking creation, lookup, payment status, storage | `lib/bookings.ts` |
| Booking API | `app/api/bookings/route.ts` |
| "Screenshot sent" flag | `app/api/payments/claim/route.ts` |
| Home / event page | `app/page.tsx` |
| Ticket selection + checkout | `app/tickets/page.tsx`, `components/TicketPicker.tsx` |
| UPI payment panel (QR, app links, WhatsApp hand-off) | `components/PayPanel.tsx` |
| Order confirmation | `app/booking/[id]/page.tsx` |
| "Find my booking" | `app/bookings/page.tsx` |
| Brand marks (WhatsApp, GPay, PhonePe, Paytm) | `components/BrandIcons.tsx` |

## How payment works

There is no payment gateway and no card data anywhere. Checkout creates the order, then:

1. The order page builds a **UPI intent** (`upi://pay`, plus `tez://`, `phonepe://`, `paytmmp://`)
   with the exact amount, payee and order reference pre-filled, and renders the same intent as a
   **QR code** generated on the server.
2. The guest pays in any UPI app.
3. They tap **Send screenshot on WhatsApp** — the chat opens with the order ID, passes and amount
   already written in — and attach the screenshot.
4. The team verifies the transfer, then marks the order paid.

The UPI ID is **never rendered as text**. It only exists inside the payment intent/QR payload and
lives server-side (`lib/pay.ts` is only imported by server components, so it is not in the client
bundle). To change it, edit `event.payments` in `lib/event.ts`.

Order payment states: `unpaid` → `claimed` (guest says the screenshot is sent — set by the "I've
sent the screenshot" button) → `paid` (set by the organizer after checking the transfer).

To mark an order paid, set `"paymentStatus": "paid"` on it in `.data/bookings.json`:

```js
// .data/bookings.json
{ "id": "TLC-8K3F2A", "paymentStatus": "paid", "paymentRef": "UPI ref 123456789012", ... }
```

## WhatsApp

Every WhatsApp button opens `wa.me/917286838744` with a pre-written message. The booking form builds
the message from the selected passes (tier, quantity, total, name); the order page builds it from
the order ID and amount. Change the number in `event.contact.whatsapp` (digits only, country code
first) and the display number in `event.contact.phone`.

## ⚠️ Placeholder data

Venue (**The Rabbit Hole Lounge, Kokapet**), timings (9 PM Thu 31 Dec 2026 → 12 AM Fri 1 Jan
2027), tier prices, contact details, address and inventory numbers in `lib/event.ts` are
**placeholders** until the client confirms them. Edit that one file — the site, ticket page and
confirmation page all read from it.

## Known gaps (deliberate, for this phase)

- **Payments are verified by hand.** UPI intents and the QR are real, but there is no bank/gateway
  webhook, so someone has to check the screenshot and mark the order `paid`. Add a PSP
  (Razorpay/Cashfree) webhook for automatic confirmation if volume grows.
- **Storage is a single JSON document.** `lib/store.ts` uses Upstash Redis over REST on Vercel and
  Netlify, and a local file in development. That is enough for one NYE event; a busy sale with
  simultaneous checkouts should move to a database with per-order rows and atomic inventory.
- **No QR entry tickets yet.** The booking already stores one unique ticket code per pass, so the
  check-in phase only needs a QR renderer plus an organizer scan page — no schema change.
- **No organizer dashboard.** Orders can be read from `bookings.json`; a verification view would be
  the next thing to build.
- No email delivery is wired; the confirmation page is the source of truth.
