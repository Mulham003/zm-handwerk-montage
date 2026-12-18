import { lazy, Suspense } from "react";
import Navbar from "@/components/site/Navbar";
import Hero from "@/components/site/Hero";
import SiteFooter from "@/components/site/SiteFooter";
import { SiteContentProvider } from "@/hooks/useSiteContent";
import { ServicesProvider } from "@/hooks/useServices";

// Alle Bereiche unterhalb des Hero werden erst nach dem ersten Zeichnen
// geladen. Das hält das Start-Bundle klein und den ersten Aufbau schnell
// (FCP/LCP, Blockierzeit) – die Besucher sehen den Hero sofort.
const ServiceCategories = lazy(() => import("@/components/site/ServiceCategories"));
const Services = lazy(() => import("@/components/site/Services"));
const Process = lazy(() => import("@/components/site/Process"));
const Reviews = lazy(() => import("@/components/site/Reviews"));
const Pricing = lazy(() => import("@/components/site/Pricing"));
const PriceCalculator = lazy(() => import("@/components/site/PriceCalculator"));
const BookingCalendar = lazy(() => import("@/components/site/BookingCalendar"));

function BereichPlatzhalter({ id, label }) {
  return (
    <section id={id} className="zm-section" aria-busy="true" aria-label={label}>
      <div className="mx-auto max-w-6xl px-5">
        <div className="h-24 w-48 rounded-md bg-muted/70" aria-hidden="true" />
        <div className="mt-6 h-56 rounded-xl border border-border bg-card/60" aria-hidden="true" />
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
            <Suspense fallback={<BereichPlatzhalter id="kategorien" label="Leistungsbereiche" />}>
              <ServiceCategories />
            </Suspense>
            <Suspense fallback={<BereichPlatzhalter id="leistungen" label="Leistungen" />}>
              <Services />
            </Suspense>
            <Suspense fallback={<BereichPlatzhalter id="ablauf" label="Ablauf" />}>
              <Process />
            </Suspense>
            <Suspense fallback={<BereichPlatzhalter id="bewertungen" label="Kundenstimmen" />}>
              <Reviews />
            </Suspense>
            <Suspense fallback={<BereichPlatzhalter id="preise" label="Preise" />}>
              <Pricing />
            </Suspense>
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
