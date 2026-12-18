import { lazy, Suspense } from "react";
import Navbar from "@/components/site/Navbar";
import Hero from "@/components/site/Hero";
import ServiceCategories from "@/components/site/ServiceCategories";
import Services from "@/components/site/Services";
import Process from "@/components/site/Process";
import Reviews from "@/components/site/Reviews";
import Pricing from "@/components/site/Pricing";
import SiteFooter from "@/components/site/SiteFooter";
import { SiteContentProvider } from "@/hooks/useSiteContent";
import { ServicesProvider } from "@/hooks/useServices";

// Rechner und Terminkalender liegen unterhalb des sichtbaren Bereichs und
// werden nachgeladen – so bleibt das Start-Bundle klein (schnelleres LCP).
const PriceCalculator = lazy(() => import("@/components/site/PriceCalculator"));
const BookingCalendar = lazy(() => import("@/components/site/BookingCalendar"));

function BereichPlatzhalter({ id, label }) {
  return (
    <section id={id} className="zm-section" aria-busy="true" aria-label={label}>
      <div className="mx-auto max-w-6xl px-5">
        <p className="zm-eyebrow">{label}</p>
        <div className="mt-6 h-40 animate-pulse rounded-xl border border-border bg-card/60" aria-hidden="true" />
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <SiteContentProvider>
      <ServicesProvider>
        <div className="min-h-screen bg-background">
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-lg focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            Zum Inhalt springen
          </a>
          <Navbar />
          <main id="main">
            <Hero />
            <ServiceCategories />
            <Services />
            <Process />
            <Reviews />
            <Pricing />
            <Suspense fallback={<BereichPlatzhalter id="rechner" label="Preisrechner" />}>
              <PriceCalculator />
            </Suspense>
            <Suspense fallback={<BereichPlatzhalter id="termin" label="Termin buchen" />}>
              <BookingCalendar />
            </Suspense>
          </main>
          <SiteFooter />
        </div>
      </ServicesProvider>
    </SiteContentProvider>
  );
}