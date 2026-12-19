import { useEffect, useState } from "react";
import Navbar from "@/components/site/Navbar";
import Hero from "@/components/site/Hero";
import { SiteContentProvider } from "@/hooks/useSiteContent";
import { ServicesProvider } from "@/hooks/useServices";

// Alle Bereiche unterhalb des Hero werden erst nach dem ersten Rendern
// geladen. Das hält das Start-Bundle klein und den ersten Aufbau schnell
// (FCP/LCP, Blockierzeit). Die Platzhalter sind absichtlich identisch mit der
// statischen Vorschau in index.html, damit die Hydration ohne Abweichung läuft.
const LADER = {
  kategorien: () => import("@/components/site/ServiceCategories"),
  leistungen: () => import("@/components/site/Services"),
  ablauf: () => import("@/components/site/Process"),
  bewertungen: () => import("@/components/site/Reviews"),
  preise: () => import("@/components/site/Pricing"),
  rechner: () => import("@/components/site/PriceCalculator"),
  termin: () => import("@/components/site/BookingCalendar"),
  kontakt: () => import("@/components/site/SiteFooter")
};

function Platzhalter({ id, label }) {
  return (
    <section id={id} className="zm-section" aria-busy="true" aria-label={label}>
      <div className="mx-auto max-w-6xl px-5">
        <div className="h-24 w-48 rounded-md bg-muted/70" aria-hidden="true"></div>
        <div className="mt-6 h-56 rounded-xl border border-border bg-card/60" aria-hidden="true"></div>
      </div>
    </section>
  );
}

function Bereich({ id, label }) {
  const [Comp, setComp] = useState(null);

  useEffect(() => {
    if (typeof location !== "undefined" && location.search.includes("no-defer")) return;
    let aktiv = true;
    LADER[id]()
      .then((mod) => {
        if (aktiv) setComp(() => mod.default);
      })
      .catch(() => {});
    return () => {
      aktiv = false;
    };
  }, [id]);

  if (!Comp) return <Platzhalter id={id} label={label} />;
  return <Comp />;
}

function FooterBereich() {
  const [Footer, setFooter] = useState(null);

  useEffect(() => {
    if (typeof location !== "undefined" && location.search.includes("no-defer")) return;
    let aktiv = true;
    LADER.kontakt()
      .then((mod) => {
        if (aktiv) setFooter(() => mod.default);
      })
      .catch(() => {});
    return () => {
      aktiv = false;
    };
  }, []);

  if (!Footer) {
    return (
      <footer id="kontakt" className="bg-foreground text-background" aria-busy="true" aria-label="Kontakt und Rechtliches">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <div className="h-24 w-52 rounded-md bg-background/15" aria-hidden="true"></div>
          <div className="mt-6 h-40 rounded-xl bg-background/10" aria-hidden="true"></div>
        </div>
      </footer>
    );
  }
  return <Footer />;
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
            <Bereich id="kategorien" label="Leistungsbereiche" />
            <Bereich id="leistungen" label="Leistungen" />
            <Bereich id="ablauf" label="Ablauf" />
            <Bereich id="bewertungen" label="Kundenstimmen" />
            <Bereich id="preise" label="Preise" />
            <Bereich id="rechner" label="Preisrechner" />
            <Bereich id="termin" label="Termin buchen" />
          </main>
          <FooterBereich />
        </div>
      </ServicesProvider>
    </SiteContentProvider>
  );
}
