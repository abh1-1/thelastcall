import type { Metadata } from "next";
import "./globals.css";
import { event } from "@/lib/event";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Marquee from "@/components/Marquee";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: `${event.name} — ${event.city} | ${event.producer}`,
  description: event.description,
  openGraph: {
    title: `${event.name} — New Year's Eve at The Rabbit Hole Lounge, Kokapet`,
    description: event.tagline,
    images: ["/images/hero.jpg"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=DM+Mono:wght@400;500&family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen">
        <div className="bg-acid text-night">
          <Marquee
            fast
            items={[
              "31 Dec 2026 → 1 Jan 2027",
              "The Rabbit Hole Lounge · Kokapet",
              "9 PM till midnight",
              "21+ only",
              "Wave Productions",
              "Passes going fast",
            ]}
          />
        </div>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
