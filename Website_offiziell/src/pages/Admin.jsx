import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FileText, LogOut, CalendarDays, Star, Eye, Smartphone, Share2, KeyRound, Globe, Phone } from "lucide-react";
import { enableArabic, disableArabic, isArabicPreview, getPreviewLang, setPreviewLang } from "@/lib/i18n";
import { useAuth } from "@/lib/AuthContext";
import { refreshAdminSession, touchAdminSession } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle
} from "@/components/ui/dialog";
import BookingsAdmin from "@/components/admin/BookingsAdmin";
import ReviewsAdmin from "@/components/admin/ReviewsAdmin";
import AdminAssistant from "@/components/admin/AdminAssistant";
import ShareAdmin from "@/components/admin/ShareAdmin";
import PasswordAdmin from "@/components/admin/PasswordAdmin";
import ContactAdmin from "@/components/admin/ContactAdmin";
import Navbar from "@/components/site/Navbar";
import Hero from "@/components/site/Hero";
import Services from "@/components/site/Services";
import Process from "@/components/site/Process";
import Reviews from "@/components/site/Reviews";
import Pricing from "@/components/site/Pricing";
import PriceCalculator from "@/components/site/PriceCalculator";
import BookingCalendar from "@/components/site/BookingCalendar";
import SiteFooter from "@/components/site/SiteFooter";
import { SiteContentProvider } from "@/hooks/useSiteContent";
import { ServicesProvider } from "@/hooks/useServices";
import { AdminEditProvider } from "@/hooks/useAdminEdit";

export default function Admin() {
  const { user, logout } = useAuth();
  const [modal, setModal] = useState(null);
  const [installEvent, setInstallEvent] = useState(null);
  const [previewAr, setPreviewAr] = useState(false); // Anzeige-Zustand der Weltkugel
  const navigate = useNavigate();

  // Weltkugel-Übersetzung: Wenn vor dem Reload „عربي“ aktiv war, sofort
  // wieder einschalten (RTL + Übersetzung der Seiten-Vorschau).
  useEffect(() => {
    if (getPreviewLang() === "ar") {
      enableArabic();
      setPreviewAr(true);
    }
    // Beim Verlassen des Admins (z. B. Klick auf „Webseite“) zurücksetzen,
    // damit die öffentliche Seite wieder normal (LtoR) läuft.
    return () => disableArabic();
  }, []);

  // Weltkugel umschalten: Arabisch sofort aktivieren, zurück = sauberer Reload.
  function togglePreviewLang() {
    if (isArabicPreview()) {
      setPreviewLang("de");
      window.location.reload();
    } else {
      setPreviewLang("ar");
      setPreviewAr(true);
      enableArabic();
    }
  }

  // Admin-App (PWA): eigenes Manifest, eigener Titel, dunkles Theme, Offline-Support.
  // Installierbar über Chrome „App installieren" / „Zum Startbildschirm hinzufügen".
  useEffect(() => {
    const link = document.querySelector('link[rel="manifest"]');
    const prevHref = link?.getAttribute("href");
    if (link) link.setAttribute("href", "/admin-manifest.webmanifest");
    const prevTitle = document.title;
    document.title = "ZM Admin";
    const theme = document.querySelector('meta[name="theme-color"]');
    const prevTheme = theme?.getAttribute("content");
    theme?.setAttribute("content", "#18191d");
    // Augenschutz: /admin soll NICHT in Suchmaschinen auftauchen (noindex).
    let robots = document.querySelector('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.setAttribute("name", "robots");
      document.head.appendChild(robots);
    }
    const prevRobots = robots.getAttribute("content");
    robots.setAttribute("content", "noindex, nofollow, noarchive");
    if ("serviceWorker" in navigator && import.meta.env.PROD) {
      navigator.serviceWorker.register("/sw.js").catch(() => { /* Offline optional */ });
    }
    const onPrompt = (e) => {
      e.preventDefault();
      setInstallEvent(e);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      if (link && prevHref) link.setAttribute("href", prevHref);
      document.title = prevTitle;
      if (theme && prevTheme) theme.setAttribute("content", prevTheme);
      if (prevRobots === null) robots.remove();
      else robots.setAttribute("content", prevRobots);
    };
  }, []);

  // Reiter per Assistent öffnen: AdminAssistant dispatcht "zm-open-panel"
  // (Befehle wie »öffne termine«) → hier den zugehörigen Dialog öffnen.
  useEffect(() => {
    const h = (e) => {
      if (typeof e.detail === "string") setModal(e.detail);
    };
    window.addEventListener("zm-open-panel", h);
    return () => window.removeEventListener("zm-open-panel", h);
  }, []);

  // Nach 60 min Untätigkeit automatisch abmelden; echte Aktionen (Klick/Taste)
  // verlängern die Session. Tabs, die nur offen liegen, loggen sich aus.
  useEffect(() => {
    const onActivity = () => { touchAdminSession(); };
    window.addEventListener("pointerdown", onActivity);
    window.addEventListener("keydown", onActivity);
    const iv = setInterval(() => {
      if (!refreshAdminSession()) {
        logout();
        navigate("/login", { replace: true });
      }
    }, 30_000);
    return () => {
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
      clearInterval(iv);
    };
  }, [logout, navigate]);

  async function installApp() {
    if (!installEvent) return;
    installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice?.outcome === "accepted") setInstallEvent(null);
  }

  return (
    <SiteContentProvider>
      <ServicesProvider>
        <AdminEditProvider>
          <div className="min-h-screen bg-background">
            {/* Admin-Steuerleiste (bleibt immer Deutsch/Links-bündig) */}
            <div data-zm-ltr className="sticky top-0 z-[60] border-b border-primary/40 bg-foreground text-background">
              <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-2.5">
                <div className="flex items-center gap-2 text-sm">
                  <span className="inline-flex h-2 w-2 rounded-full bg-primary" />
                  <span className="font-semibold">Admin-Vorschau</span>
                  <span className="hidden text-background/60 sm:inline">– Inhalte direkt per Stiftsymbol bearbeiten</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a href="/rechnung-app/" className="inline-flex min-h-10 items-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
                    <FileText className="h-4 w-4" aria-hidden="true" /> Rechnungen
                  </a>
                  {installEvent && (
                    <Button size="sm" variant="secondary" onClick={installApp}>
                      <Smartphone className="h-4 w-4" /> App installieren
                    </Button>
                  )}
                  <Button size="sm" variant="secondary" onClick={() => setModal("teilen")}>
                    <Share2 className="h-4 w-4" /> Teilen
                  </Button>
                  <Button size="sm" variant="secondary" onClick={togglePreviewLang}>
                    <Globe className="h-4 w-4" /> {previewAr ? "Deutsch" : "عربي"}
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setModal("termine")}>
                    <CalendarDays className="h-4 w-4" /> Termine
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setModal("bewertungen")}>
                    <Star className="h-4 w-4" /> Bewertungen
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setModal("kontakt")}>
                    <Phone className="h-4 w-4" /> Kontakt
                  </Button>
                  <Link to="/" className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-background/80 transition-colors hover:text-primary">
                    <Eye className="h-4 w-4" /> Webseite
                  </Link>
                  <Button size="sm" variant="secondary" onClick={() => setModal("passwort")}>
                    <KeyRound className="h-4 w-4" /> Passwort
                  </Button>
                  <button onClick={() => { logout(); window.location.href = "/"; }} className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-background/80 transition-colors hover:text-destructive">
                    <LogOut className="h-4 w-4" /> Abmelden
                  </button>
                </div>
              </div>
            </div>

            {/* Seitenvorschau (sieht aus wie die Webseite, mit Stiftsymbolen).
                data-zm-preview: Nur dieser Bereich wird bei „عربي“ übersetzt. */}
            <div data-zm-preview="1">
              <Navbar />
              <main>
                <Hero />
                <Services />
                <Process />
                <Reviews />
                <Pricing />
                <PriceCalculator />
                <BookingCalendar />
              </main>
              <SiteFooter />
            </div>
            <AdminAssistant />

            {/* Termine verwalten */}
            <Dialog open={modal === "termine"} onOpenChange={(o) => !o && setModal(null)}>
              <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
                <DialogHeader>
                  <DialogTitle>Termine verwalten</DialogTitle>
                </DialogHeader>
                <BookingsAdmin />
              </DialogContent>
            </Dialog>

            {/* Bewertungen verwalten */}
            <Dialog open={modal === "bewertungen"} onOpenChange={(o) => !o && setModal(null)}>
              <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
                <DialogHeader>
                  <DialogTitle>Bewertungen verwalten</DialogTitle>
                </DialogHeader>
                <ReviewsAdmin />
              </DialogContent>
            </Dialog>

            {/* Website teilen (Kontakte/Kunden) */}
            <Dialog open={modal === "teilen"} onOpenChange={(o) => !o && setModal(null)}>
              <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Website teilen – an Kontakte &amp; Kunden</DialogTitle>
                </DialogHeader>
                <ShareAdmin />
              </DialogContent>
            </Dialog>

            {/* Kontaktdaten (Telefon, E-Mail, Standort, Website) */}
            <Dialog open={modal === "kontakt"} onOpenChange={(o) => !o && setModal(null)}>
              <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Kontaktdaten</DialogTitle>
                </DialogHeader>
                <ContactAdmin />
              </DialogContent>
            </Dialog>

            {/* Passwort ändern (Sicherheit) */}
            <Dialog open={modal === "passwort"} onOpenChange={(o) => !o && setModal(null)}>
              <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Passwort ändern</DialogTitle>
                </DialogHeader>
                <PasswordAdmin />
              </DialogContent>
            </Dialog>
          </div>
        </AdminEditProvider>
      </ServicesProvider>
    </SiteContentProvider>
  );
}