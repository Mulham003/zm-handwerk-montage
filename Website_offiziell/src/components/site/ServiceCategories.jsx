import {
  Zap, Home, UtensilsCrossed, Hammer, PaintBucket, DoorOpen,
  Droplet, Fence, Check, ArrowRight
} from "lucide-react";

// Die 20 Leistungen aus der Anzeigen-Kampagne, gebündelt auf die 8 Detailseiten.
const GROUPS = [
  {
    slug: "montage-moebelaufbau-berlin",
    name: "Montage & Möbelaufbau",
    icon: Hammer,
    tags: ["Möbelmontage", "Möbelaufbau", "Bodenverlegung"]
  },
  {
    slug: "elektro-geraeteservice-berlin",
    name: "Elektro & Geräteservice",
    icon: Zap,
    tags: ["Elektroinstallation", "Elektroreparatur", "Geräteanschluss", "Geräteservice", "Smart-Home"]
  },
  {
    slug: "hausmeisterservice-kleinreparaturen-berlin",
    name: "Hausmeister & Kleinreparaturen",
    icon: Home,
    tags: ["Hausmeisterservice", "Kleinreparaturen", "Groß- und Kleinaufträge"]
  },
  {
    slug: "kuechenmontage-berlin",
    name: "Küchenmontage",
    icon: UtensilsCrossed,
    tags: ["Küchenmontage", "Küchenaufbau", "Arbeitsplatten"]
  },
  {
    slug: "sanitaerarbeiten-berlin",
    name: "Sanitärarbeiten",
    icon: Droplet,
    tags: ["Sanitär", "Sanitärservice", "Armaturen & Dichtungen"]
  },
  {
    slug: "fenster-tueren-montage-berlin",
    name: "Fenster & Türen",
    icon: DoorOpen,
    tags: ["Fensterreparatur", "Türreparatur", "Fenster- & Türmontage"]
  },
  {
    slug: "maler-tapezierarbeiten-berlin",
    name: "Maler & Tapezierarbeiten",
    icon: PaintBucket,
    tags: ["Spachtelarbeiten", "Streichen & Tapezieren", "Lackieren"]
  },
  {
    slug: "zaun-torbau-berlin",
    name: "Zaun- & Torbau",
    icon: Fence,
    tags: ["Zaunmontage", "Gartenbau", "Schuppenbau"]
  }
];

const USPS = [
  "Anfahrt kostenlos in Berlin",
  "Feste Termine",
  "Saubere Arbeit",
  "Faire Preise",
  "Alles aus einer Hand",
  "Unverbindliche Anfrage",
  "Handwerk jeder Art",
  "Kundenorientierter Service"
];

function serviceUrl(slug) {
  return `/services/${slug}.html`;
}

export default function ServiceCategories() {
  return (
    <section id="kategorien" className="zm-section bg-card/40">
      <div className="mx-auto max-w-6xl px-5">
        <header className="mb-12 max-w-2xl">
          <p className="zm-eyebrow">Leistungen in Berlin</p>
          <h2 className="zm-h2">Was wir für Sie erledigen</h2>
          <p className="zm-lead">
            Schnelle und saubere Leistung jeder Art – Montage, Elektro, Hausmeister, Sanitär und mehr.
            Bereit für kleine und große Projekte. Jede Leistung hat ihre eigene Seite mit Preisen und Antworten.
          </p>
        </header>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GROUPS.map((group) => {
            const Icon = group.icon;
            return (
              <a
                key={group.slug}
                href={serviceUrl(group.slug)}
                className="zm-card zm-card-hover group flex flex-col p-5"
              >
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-foreground">
                  {group.name}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {group.tags.join(" · ")}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                  Details
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </a>
            );
          })}
        </div>

        <ul className="mt-12 grid gap-x-6 gap-y-3 border-t border-border/70 pt-8 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {USPS.map((usp) => (
            <li key={usp} className="flex items-center gap-2 text-foreground/85">
              <Check className="h-4 w-4 shrink-0 text-primary" />
              {usp}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
