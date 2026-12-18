import Navbar from "@/components/site/Navbar";
import Hero from "@/components/site/Hero";
import ServiceCategories from "@/components/site/ServiceCategories";
import Services from "@/components/site/Services";
import Process from "@/components/site/Process";
import Reviews from "@/components/site/Reviews";
import Pricing from "@/components/site/Pricing";
import PriceCalculator from "@/components/site/PriceCalculator";
import BookingCalendar from "@/components/site/BookingCalendar";
import SiteFooter from "@/components/site/SiteFooter";
import { SiteContentProvider } from "@/hooks/useSiteContent";
import { ServicesProvider } from "@/hooks/useServices";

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
            <PriceCalculator />
            <BookingCalendar />
          </main>
          <SiteFooter />
        </div>
      </ServicesProvider>
    </SiteContentProvider>
  );
}