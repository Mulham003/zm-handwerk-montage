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
          <Navbar />
          <main>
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