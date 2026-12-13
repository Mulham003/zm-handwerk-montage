// Leistungskatalog – Startseiten-Karten. Tarife Stand 10/2026, Endpreise (§ 19 UStG, keine Umsatzsteuer).
import {
  Zap, Droplet, Home, Hammer, Wrench, PaintBucket, UtensilsCrossed,
  Lightbulb, Plug, Brush, Drill, Scissors, Truck, Building2, DoorClosed, ShowerHead
} from "lucide-react";
import { RATES } from "@/lib/pricing";

export const ICON_OPTIONS = [
  { value: "zap", label: "Elektro / Blitz", Comp: Zap },
  { value: "droplet", label: "Wasser / Sanitär", Comp: Droplet },
  { value: "shower", label: "Dusche", Comp: ShowerHead },
  { value: "home", label: "Haus / Hausmeister", Comp: Home },
  { value: "hammer", label: "Hammer / Montage", Comp: Hammer },
  { value: "kitchen", label: "Küche", Comp: UtensilsCrossed },
  { value: "wrench", label: "Schraubenschlüssel", Comp: Wrench },
  { value: "drill", label: "Bohrer", Comp: Drill },
  { value: "paint", label: "Malen / Farbe", Comp: PaintBucket },
  { value: "brush", label: "Pinsel", Comp: Brush },
  { value: "lightbulb", label: "Lampe", Comp: Lightbulb },
  { value: "plug", label: "Stecker", Comp: Plug },
  { value: "scissors", label: "Schere", Comp: Scissors },
  { value: "truck", label: "Transport", Comp: Truck },
  { value: "building", label: "Gebäude", Comp: Building2 },
  { value: "door", label: "Tür", Comp: DoorClosed }
];

const ICON_MAP = Object.fromEntries(ICON_OPTIONS.map((o) => [o.value, o.Comp]));

export function getIcon(name) {
  return ICON_MAP[name] || Wrench;
}

// Service-Karten auf der Startseite. "hourly" ist der Rechenansatz je Bereich.
// seoSlug: Verweis auf die statische SEO-Landingpage unter /services/*.html
export const SERVICES = [
  {
    name: "Montage & Möbelaufbau",
    desc: "Möbel, Regale, Schränke, TV-Halter, Deko und Installationsarbeiten aller Art – sauber und schnell.",
    icon: "hammer",
    price_from: `${RATES.montage} €/h`,
    price_note: "je Monteur, Mindestbuchung 1 h",
    hourly: RATES.montage,
    order: 1,
    seoSlug: "montage-moebelaufbau-berlin"
  },
  {
    name: "Hausmeister-Service",
    desc: "Kleinere Reparaturen, Instandhaltung und zuverlässige Betreuung von Haus & Wohnung.",
    icon: "home",
    price_from: `${RATES.hausmeister} €/h`,
    price_note: "nach Aufwand",
    hourly: RATES.hausmeister,
    order: 2,
    seoSlug: "hausmeisterservice-kleinreparaturen-berlin"
  },
  {
    name: "Elektro & Geräteservice",
    desc: "Lampen, Steckdosen, Wasch-/Spülmaschine, Elektroherd-Anschluss (100 €) – Elektrofachkraft.",
    icon: "zap",
    price_from: `${RATES.elektro} €/h`,
    price_note: "Geräteanschlüsse ab 80 €",
    hourly: RATES.elektro,
    order: 3,
    seoSlug: "elektro-geraeteservice-berlin"
  },
  {
    name: "Küchen- & Arbeitsplattenmontage",
    desc: "Alle Küchen 200 €/lfm, Anschlusspaket Wasser + Elektro 100 €, Platten ab 80 €/lfm.",
    icon: "kitchen",
    price_from: "200 €/lfm",
    price_note: "alle Küchen · Anfahrt kostenlos",
    hourly: RATES.montage,
    order: 4,
    seoSlug: "kuechenmontage-berlin"
  },
  {
    name: "Maler- & Spachtelarbeiten",
    desc: "Wände & Decken streichen und spachteln, Raufasertapeten anbringen oder überarbeiten – deckend und sauber.",
    icon: "paint",
    price_from: "60 €/h",
    price_note: "inkl. Raufaser-Montage, Material extra",
    hourly: 60,
    order: 5,
    seoSlug: "maler-tapezierarbeiten-berlin"
  },
  {
    name: "Zäune & Bodenrückbau",
    desc: "Zaun demontieren inkl. Entsorgung 40 €/lfm, Zaunaufbau 70 €/h, Bodenbelag entfernen ab 8 €/m².",
    icon: "door",
    price_from: "ab 40 €/lfm",
    price_note: "Montage 70 €/h",
    hourly: RATES.montage,
    order: 6,
    seoSlug: "zaun-torbau-berlin"
  },
  {
    name: "Alarm- & Sicherheitstechnik",
    desc: "Alarm- und Sicherheitsanlagen montieren, einrichten und reparieren – Fachtechniker-Tarif.",
    icon: "lightbulb",
    price_from: `${RATES.sicherheit} €/h`,
    price_note: "Material & Komponenten extra",
    hourly: RATES.sicherheit,
    order: 7
    // keine eigene SEO-Seite vorhanden
  }
];

// Alle 8 SEO-Landingpages (für Footer/Navbar-Links)
export const SEO_SERVICE_PAGES = [
  { name: "Montage & Möbelaufbau", slug: "montage-moebelaufbau-berlin" },
  { name: "Elektro & Geräteservice", slug: "elektro-geraeteservice-berlin" },
  { name: "Hausmeister & Kleinreparaturen", slug: "hausmeisterservice-kleinreparaturen-berlin" },
  { name: "Küchenmontage", slug: "kuechenmontage-berlin" },
  { name: "Sanitärarbeiten", slug: "sanitaerarbeiten-berlin" },
  { name: "Fenster & Türen", slug: "fenster-tueren-montage-berlin" },
  { name: "Maler & Tapezierarbeiten", slug: "maler-tapezierarbeiten-berlin" },
  { name: "Zaun- & Torbau", slug: "zaun-torbau-berlin" }
];
