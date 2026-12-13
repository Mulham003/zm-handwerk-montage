import {
  Zap, Plug, Home, UtensilsCrossed, Hammer, Wrench, PaintBucket,
  DoorOpen, Lightbulb, Building2, Truck, Droplet,
  Calendar, Sparkles, PhoneCall, ShieldCheck, Tag
} from "lucide-react";

// 20 Produkt-Leistungen (Bild m0065) + 12 USP aus der Kampagne
const CHIPS = [
  // --- Produkt-Leistungen ---
  { label: "Elektroinstallation", icon: Zap },
  { label: "Elektroreparatur", icon: Zap },
  { label: "Geräte Anschluss (auch Hochspannung)", icon: Plug },
  { label: "Hausmeisterservice", icon: Home },
  { label: "Küchenmontage", icon: UtensilsCrossed },
  { label: "Möbelmontage", icon: Hammer },
  { label: "Bodenverlegung", icon: Wrench },
  { label: "Spachtelarbeiten", icon: PaintBucket },
  { label: "Türreparatur", icon: DoorOpen },
  { label: "Fensterreparatur", icon: DoorOpen },
  { label: "Geräteservice", icon: Plug },
  { label: "Smart-Home-Installation", icon: Lightbulb },
  { label: "Möbelaufbau", icon: Hammer },
  { label: "Küchenaufbau", icon: UtensilsCrossed },
  { label: "Zaunmontage", icon: Building2 },
  { label: "Gartenbau", icon: Truck },
  { label: "Schuppenbau", icon: Building2 },
  { label: "Sanitär", icon: Droplet },
  { label: "Sanitärservice", icon: Droplet },
  { label: "Groß- und Kleinaufträge", icon: Truck },

  // --- USP / Vorteile ---
  { label: "Profi Handwerker in Berlin", icon: Hammer },
  { label: "Handwerk jeder Art", icon: Wrench },
  { label: "Kundenorientierter Service", icon: Home },
  { label: "Flexible Termine", icon: Calendar },
  { label: "Saubere Arbeit", icon: Sparkles },
  { label: "Unverbindliche Anfrage", icon: PhoneCall },
  { label: "Alles aus einer Hand", icon: Building2 },
  { label: "Jetzt Termin vereinbaren", icon: Calendar },
  { label: "Ganz neu mit automatischer Preisrechner", icon: Lightbulb },
  { label: "Professioneller Elektroservice", icon: Zap },
  { label: "Zuverlässiger Handwerker", icon: ShieldCheck },
  { label: "Faire Preise", icon: Tag },
];

export default function ServiceCategories() {
  return (
    <section id="kategorien" className="border-t border-border/70 bg-background py-20">
      <div className="mx-auto max-w-6xl px-5">
        <div className="mb-12 max-w-2xl">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">Leistungsspektrum</p>
          <h2 className="font-display text-3xl font-semibold text-foreground sm:text-4xl">
            Alles, was Ihr Zuhause braucht – aus einer Hand
          </h2>
          <p className="mt-4 text-muted-foreground">
            Schnelle und saubere Leistung jeder Art. ZM Handwerk &amp; Montage Berlin – Montage, Elektro, Hausmeister.
            Bereit für kleine und große Projekte. Anfahrt innerhalb Berlins kostenlos.
          </p>
        </div>

        <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
          {CHIPS.map((chip) => {
            const Icon = chip.icon;
            return (
              <a
                key={chip.label}
                href="#termin"
                className="group inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-all hover:border-primary hover:text-primary hover:-translate-y-1 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                aria-label={chip.label}
              >
                <Icon className="h-4 w-4 text-primary group-hover:text-primary-foreground" />
                {chip.label}
              </a>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>
            {CHIPS.length} Kategorien · alle in Berlin-Reinickendorf und Umgebung verfügbar
          </p>
          <a href="#termin" className="inline-flex items-center gap-2 font-medium text-primary hover:text-primary/90 transition-colors">
            Termin vereinbaren
          </a>
        </div>
      </div>
    </section>
  );
}
