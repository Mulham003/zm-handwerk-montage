import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const BASE = "https://zm-handwerk-und-montage.de";
const PHONE = "+49 176 49622096";
const PHONE_HREF = "tel:+4917649622096";
const EMAIL = "zm.handwerk.montage.berlin@gmail.com";
const ADDRESS = "Märkische Zeile, 13439 Berlin";
const LOGO = `${BASE}/logo.jpg`;

// Kürzt Texte für Meta-Descriptions auf sinnvolle Länge (Google zeigt ca. 155–160 Zeichen).
function clamp(text, max) {
  const t = String(text || "").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return (space > max * 0.6 ? cut.slice(0, space) : cut).trim().replace(/[.,;:]$/, "") + "…";
}

const services = [
  {
    slug: "montage-moebelaufbau-berlin",
    name: "Montage & Möbelaufbau",
    short: "Montage",
    price: "ab 70 €/h",
    priceSpec: { price: "70", unitText: "Stunde" },
    description: "Professionelle Montage von Möbeln, Regalen, Schränken und Küchen in Berlin. Schnell, sauber und zum fairen Festpreis oder Stundensatz.",
    features: [
      "Möbelmontage aller Marken (IKEA, Höffner, Porta, individuelle Schreinerarbeiten)",
      "Küchenmontage inkl. Anschluss von Spüle, Herd, Geschirrspüler",
      "Schrank- und Regalsysteme (PAX, USM Haller, Maßanfertigungen)",
      "Büromöbel, Betten, Tische, Sideboards – demontieren & neu aufbauen",
      "Transport & Entsorgung von Verpackungsmaterial auf Wunsch"
    ],
    faq: [
      { q: "Was kostet Möbelmontage in Berlin?", a: "Ab 70 €/Stunde. Für größere Aufträge (z. B. komplette Küchen) machen wir gerne ein Festpreis-Angebot nach Besichtigung oder Fotos." },
      { q: "Müssen wir das Werkzeug stellen?", a: "Nein, wir bringen komplettes Profi-Werkzeug mit. Sie müssen nichts vorbereiten." },
      { q: "Bauen Sie auch IKEA-Möbel auf?", a: "Ja, wir montieren alle gängigen Möbelmarken – IKEA, Höffner, Porta, Roller, Home24, aber auch Massivholzmöbel und Maßanfertigungen." },
      { q: "Entsorgen Sie das Verpackungsmaterial?", a: "Auf Wunsch nehmen wir Kartons, Folien und Styropor mit und entsorgen sie fachgerecht." }
    ],
    keywords: "Montage Berlin, Möbelmontage Berlin, Möbelaufbau Berlin, Küchenmontage Berlin, Schrankmontage Berlin"
  },
  {
    slug: "elektro-geraeteservice-berlin",
    name: "Elektro & Geräteservice",
    short: "Elektro",
    price: "ab 85 €/h",
    priceSpec: { price: "85", unitText: "Stunde" },
    description: "Elektro-Kleinreparaturen, Geräteanschlüsse, Steckdosen, Schalter, Lampen und Fehlerfindung in Berlin. Sicher, VDE-konform, fair kalkuliert.",
    features: [
      "Anschließen von Herd, Backofen, Geschirrspüler, Dunstabzugshaube",
      "Steckdosen & Schalter tauschen, neue legen, USB-Steckdosen nachrüsten",
      "Lampen & Leuchten montieren (Decken-, Wand-, Pendelleuchten, Spots)",
      "Fehlersuche bei Stromausfall, FI-Auslösung, defekten Geräten",
      "Kleinreparaturen an Elektrogeräten (Waschmaschine, Trockner, Kühlschrank)"
    ],
    faq: [
      { q: "Darf ich Steckdosen selbst tauschen?", a: "In Deutschland dürfen nur elektrotechnisch unterwiesene Personen an spannungsführenden Teilen arbeiten. Aus Haftungs- und Versicherungsgründen empfehlen wir: Fachmann beauftragen." },
      { q: "Was kostet der Herdanschluss in Berlin?", a: "Ab 85 €/Stunde. Ein Standard-Herdanschluss dauert ca. 30–60 Min. → ca. 45–85 €. Festpreis nach kurzer Absprache möglich." },
      { q: "Machen Sie auch E-Check / DGUV V3?", a: "Ja, wir prüfen ortsfeste und ortsveränderliche elektrische Geräte nach DGUV V3 für Gewerbe & Vermieter." },
      { q: "Reparieren Sie auch Waschmaschinen / Geschirrspüler?", a: "Ja, bei vielen gängigen Fehlern (Pumpe, Heizung, Elektronik, Türverriegelung) lohnt sich die Reparatur gegenüber Neukauf." }
    ],
    keywords: "Elektriker Berlin, Elektroinstallation Berlin, Herdanschluss Berlin, Steckdose tauschen Berlin, Lampenmontage Berlin"
  },
  {
    slug: "hausmeisterservice-kleinreparaturen-berlin",
    name: "Hausmeister & Kleinreparaturen",
    short: "Hausmeister",
    price: "ab 60 €/h",
    priceSpec: { price: "60", unitText: "Stunde" },
    description: "Hausmeisterservice für Wohnanlagen & Gewerbe in Berlin: Treppenhausreinigung, Mülltonnendienst, Winterdienst, Kleinreparaturen, Objektbetreuung – zuverlässig & versichert.",
    features: [
      "Regelmäßige Treppenhaus- & Flurreinigung (wöchentlich / 14-tägig)",
      "Mülltonnen rausstellen / reinholen, Müllplatz sauber halten",
      "Winterdienst: Streupflicht, Schneeräumen auf Gehwegen & Zufahrten",
      "Kleinreparaturen: Tropfende Wasserhähne, Türjustierung, Silikonfugen, Glühlampen",
      "Objektbegehungen & Protokolle für Eigentümer / Hausverwaltungen"
    ],
    faq: [
      { q: "Was kostet Hausmeisterservice in Berlin?", a: "Ab 60 €/Stunde. Pauschalen für wöchentliche Betreuung (z. B. 2 h/Woche) ab ca. 480 €/Monat. Individuelles Angebot nach Begehung." },
      { q: "Übernehmen Sie auch den Winterdienst?", a: "Ja, wir räumen und streuen Gehwege, Hofzufahrten und Hauseingänge termingerecht nach Berliner Streupflicht." },
      { q: "Arbeiten Sie auch für Hausverwaltungen?", a: "Ja, wir betreuen mehrere Wohnanlagen für Berliner Hausverwaltungen – mit monatlichen Begehungsprotokollen und fester Ansprechperson." },
      { q: "Was fällt unter Kleinreparaturen?", a: "Alles bis ca. 2 Std.: Armaturen tauschen, Türen einstellen, Silikon erneuern, Leuchtmittel, kleine Fliesenreparaturen, Möbel justieren." }
    ],
    keywords: "Hausmeisterservice Berlin, Hausmeister Berlin, Winterdienst Berlin, Treppenhausreinigung Berlin, Kleinreparaturen Berlin"
  },
  {
    slug: "kuechenmontage-berlin",
    name: "Küchenmontage",
    short: "Küchen",
    price: "ab 200 €/lfm",
    priceSpec: { price: "200", unitText: "laufender Meter" },
    description: "Komplette Küchenmontage in Berlin: Aufbau, Ausrichtung, Anschlüsse (Wasser, Strom, Ablauf), Arbeitsplatten, Nischenverkleidung, Geräteeinbau – alles aus einer Hand.",
    features: [
      "Aufbau aller Korpusse, Schübe, Türen, Auszüge, Apothekerschränke",
      "Arbeitsplatten zuschneiden & montieren (Laminat, Stein, Kompakt, Massivholz)",
      "Spüle, Armatur, Herd, Backofen, Geschirrspüler, Dunstabzug anschließen",
      "Nischenverkleidung (Glas, Aluverbund, Fliesen, HPL)",
      "Entsorgung alter Küche & Verpackung auf Wunsch"
    ],
    faq: [
      { q: "Was kostet Küchenmontage pro Laufmeter in Berlin?", a: "Ab 200 €/lfm (nur Aufbau). Mit Anschlüssen, Arbeitsplatte, Nische, Geräten: ca. 350–550 €/lfm. Festpreis nach Aufmaß oder Fotos." },
      { q: "Müssen Wasser/Strom schon liegen?", a: "Idealerweise ja. Falls Versetzungen nötig sind, koordinieren wir den Installateur / Elektriker (kostenpflichtig, aber aus einer Hand)." },
      { q: "Bauen Sie auch IKEA-Küchen (METOD/ENHET) auf?", a: "Ja, wir kennen alle IKEA-Systeme inkl. Innenauszüge, Beleuchtung, Schubladendämpfung. Auch Nischenpaneele & Arbeitsplatten-Zuschnitt." },
      { q: "Entsorgen Sie die alte Küche?", a: "Ja, auf Wunsch demontieren & entsorgen wir die Altküche inkl. Elektrogeräte (nach ElektroG)." }
    ],
    keywords: "Küchenmontage Berlin, Küche aufbauen Berlin, Küchenmonteur Berlin, IKEA Küche montieren Berlin, Arbeitsplatte zuschneiden Berlin"
  },
  {
    slug: "sanitaerarbeiten-berlin",
    name: "Sanitärarbeiten",
    short: "Sanitär",
    price: "ab 80 €/h",
    priceSpec: { price: "80", unitText: "Stunde" },
    description: "Sanitär-Kleinreparaturen & Installationen in Berlin: Armaturen, WC, Spülkasten, Siphon, Dichtungen, Waschbecken, Dusche, Rohrverstopfungen – schnell & sauber.",
    features: [
      "Armaturen tauschen (Waschtisch, Spüle, Badewanne, Dusche)",
      "WC & Spülkasten reparieren / tauschen (Spülung läuft nicht, undicht)",
      "Siphon reinigen / tauschen, Ablauf verstopft beseitigen",
      "Dichtungen & Silikonfugen erneuern (Schimmelprävention)",
      "Waschbecken, Bidets, Duschwannen montieren & anschließen"
    ],
    faq: [
      { q: "Was kostet Armaturentausch in Berlin?", a: "Ab 80 €/Stunde + Material. Standard-Waschtischarmatur ca. 45–90 € Arbeitszeit. Festpreis nach Foto möglich." },
      { q: "Beseitigen Sie auch Rohrverstopfungen?", a: "Ja, bei Verstopfungen im Siphon, Ablaufrohr oder Grundleitung (bis DN 50) mit Spirale / Hochdruck. Tieferliegende Kanäle → Partnerbetrieb." },
      { q: "Tauschen Sie auch Spülkästen (Geberit, Grohe, etc.)?", a: "Ja, wir tauschen Unterputz- und Aufputz-Spülkästen gängiger Marken. Meist in 1–2 Std. erledigt." },
      { q: "Machen Sie auch Badsanierung?", a: "Kleinere Sanierungen (Armaturen, Accessoires, Silikon, Fliesenausbesserung) ja. Komplettbadsanierung → wir koordinieren Fliesenleger, Elektriker, Trockenbauer." }
    ],
    keywords: "Sanitär Berlin, Klempner Berlin, Armatur tauschen Berlin, WC reparieren Berlin, Rohrverstopfung beseitigen Berlin"
  },
  {
    slug: "fenster-tueren-montage-berlin",
    name: "Fenster & Türen",
    short: "Fenster/Türen",
    price: "ab 120 €/Stk.",
    priceSpec: { price: "120", unitText: "Stück" },
    description: "Fenster- & Türmontage in Berlin: Neue Fenster einbauen, Türen setzen, Einstellung, Dichtung, Beschläge, Rollläden – fachgerecht nach RAL.",
    features: [
      "Fenster einbauen (Kunststoff, Holz, Alu, Holz-Alu) nach RAL-Montage",
      "Innentüren & Wohnungseingangstüren setzen (Zarge, Blatt, Drücker, Schloss)",
      "Fenster & Türen justieren (klemmen, ziehen nicht zu, undicht)",
      "Dichtungen & Beschläge tauschen, Rollladengurte / Motoren reparieren",
      "Fliegengitter, Insektenschutz, Katzensicherungen nachrüsten"
    ],
    faq: [
      { q: "Was kostet Fenstermontage in Berlin?", a: "Ab 120 €/Fenster (Standardgröße, Einbau in Altbestand). Große Hebeschiebetüren, Festverglasungen → individuelles Angebot." },
      { q: "Bauen Sie auch Innentüren ein?", a: "Ja, Zargen setzen, Türblatt hängen, Drücker/ Schloss montieren, justieren. Auch Schiebetüren, Glastüren, Brandschutztüren." },
      { q: "Machen Sie auch RAL-Montage (EnEV / GEG)?", a: "Ja, wir montieren nach RAL-Gütezeichen: Dämmung, Dichtung, Befestigung protokolliert – wichtig für Förderung & Energieausweis." },
      { q: "Reparieren Sie auch Rollläden / Jalousien?", a: "Ja, Gurt tauschen, Motor nachrüsten, Lamellen tauschen, Kästen dämmen. Bei Totalschaden → Neuanlage." }
    ],
    keywords: "Fenstermontage Berlin, Fenster einbauen Berlin, Türen montieren Berlin, Innentüren einbauen Berlin, RAL-Montage Berlin"
  },
  {
    slug: "maler-tapezierarbeiten-berlin",
    name: "Maler- & Tapezierarbeiten",
    short: "Maler",
    price: "ab 18 €/m²",
    priceSpec: { price: "18", unitText: "Quadratmeter" },
    description: "Maler- & Tapezierarbeiten in Berlin: Wände & Decken streichen, tapezieren, lackieren, spachteln – sauber, termingerecht, fairer Preis pro m².",
    features: [
      "Innenanstrich Wände & Decken (weiß, farbig, Spezialfarben, Latex)",
      "Tapezieren: Vlies, Papier, Struktur, Fototapeten, Akzentwände",
      "Lackieren: Türen, Fenster, Zargen, Heizkörper, Treppengeländer",
      "Spachtelarbeiten, Grundieren, Risssanierung, Schimmelprävention",
      "Abkleben, Abdecken, saubere Übergabe – besenrein"
    ],
    faq: [
      { q: "Was kostet Streichen pro m² in Berlin?", a: "Ab 18 €/m² (einfacher Anstrich weiß). Mehrere Anstriche, Farben, Spezialbeschichtungen → individuell. Festpreis nach Besichtigung/Fotos." },
      { q: "Tapezieren Sie auch Vlies- und Fototapeten?", a: "Ja, alle gängigen Tapetenarten: Vlies (einfach, maßhaltig), Papiertapeten, Strukturtapeten, Fototapeten, Akzentwände." },
      { q: "Machen Sie auch Lackierarbeiten (Türen, Fenster)?", a: "Ja, wir lackieren Türen, Zargen, Fenster, Heizkörper, Geländer – seidenmatt, seidenglänzend, hochglanz, wasser- oder lösemittelbasiert." },
      { q: "Entfernen Sie alte Tapeten / Farbe?", a: "Ja, wir lösen alte Tapeten, schleifen lose Farbreste, spachteln, grundieren – sauberer Untergrund für neues Ergebnis." }
    ],
    keywords: "Maler Berlin, Malerbetrieb Berlin, Tapezierarbeiten Berlin, Wände streichen Berlin, Lackierarbeiten Berlin"
  },
  {
    slug: "zaun-torbau-berlin",
    name: "Zaun- & Torbau",
    short: "Zaun/Tor",
    price: "ab 45 €/lfm",
    priceSpec: { price: "45", unitText: "laufender Meter" },
    description: "Zaun- & Torbau in Berlin: Doppelstabmatten, Gabionen, Holzzäune, Tore, Torantriebe – Fundamente, Montage, Einmessung, alles aus einer Hand.",
    features: [
      "Doppelstabmattenzaun (6/5/6, 8/6/8) mit Pfosten, Klemmen, Abdeckleisten",
      "Gabionenzäune: Körbe stellen, befüllen (Basalt, Granit, Kalkstein), verbinden",
      "Holzzäune: Lattenzaun, Jägerzaun, Schieferzaun, Rhombuszaun, imprägniert",
      "Tore: Drehtore, Schiebetore, Gartentore, Torantriebe (Sommer, Nice, Hörmann)",
      "Fundamente bohren/betonieren, Pfosten einbetonieren, Nivellieren, Endmontage"
    ],
    faq: [
      { q: "Was kostet Doppelstabmattenzaun pro Meter in Berlin?", a: "Ab 45 €/lfm (Material + Montage, 6/5/6, Standardhöhe 1,0–2,0 m). Inkl. Fundamente, Pfosten, Klemmen. Tor extra." },
      { q: "Bauen Sie auch Gabionenzäune?", a: "Ja, wir stellen Gabionenkörbe (verzinkt/alu-zink), befüllen mit Edelsplit (Basalt, Granit, Kalkstein), verbinden spiralförmig oder mit Clips." },
      { q: "Machen Sie auch Torantriebe (elektrisch)?", a: "Ja, wir montieren Drehtor- und Schiebetorantriebe (Sommer, Nice, Hörmann, FAAC) inkl. Handsender, Lichtschranke, Notentriegelung." },
      { q: "Kümmern Sie sich um Fundamente & Einmessung?", a: "Ja, wir bohren/betonieren Fundamente, setzen Pfosten lotrecht, richten aus – alles nach Plan oder Aufmaß vor Ort." }
    ],
    keywords: "Zaunbau Berlin, Zaun montieren Berlin, Doppelstabmattenzaun Berlin, Gabionenzaun Berlin, Torantrieb Berlin"
  }
];

function renderPage(svc) {
  // Wichtig: GitHub Pages liefert die Datei nur unter ".../slug.html" aus.
  // Canonical, og:url und JSON-LD müssen deshalb exakt diese URL nennen.
  const url = `${BASE}/services/${svc.slug}.html`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: `${svc.name} – ZM Handwerk & Montage Berlin`,
    description: svc.description,
    provider: {
      "@type": "HomeAndConstructionBusiness",
      "@id": `${BASE}/#business`,
      name: "ZM – Handwerk & Montage",
      telephone: PHONE,
      email: EMAIL,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Märkische Zeile",
        addressLocality: "Berlin",
        addressRegion: "Berlin",
        postalCode: "13439",
        addressCountry: "DE"
      },
      areaServed: [
        { "@type": "City", "name": "Berlin" }
      ]
    },
    offers: {
      "@type": "Offer",
      name: svc.name,
      description: svc.description,
      price: svc.priceSpec.price,
      priceCurrency: "EUR",
      unitText: svc.priceSpec.unitText,
      availability: "https://schema.org/InStock"
    },
    areaServed: [
      { "@type": "City", "name": "Berlin" }
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${svc.name} – Leistungen`,
      itemListElement: svc.features.map((f, i) => ({
        "@type": "Offer",
        position: i + 1,
        itemOffered: { "@type": "Service", name: f }
      }))
    }
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", "position": 1, "name": "Startseite", "item": BASE },
      { "@type": "ListItem", "position": 2, "name": "Leistungen", "item": `${BASE}/#leistungen` },
      { "@type": "ListItem", "position": 3, "name": svc.name, "item": url }
    ]
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: svc.faq.map(f => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a }
    }))
  };

  return `<!doctype html>
<html lang="de">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="${clamp(svc.description, 150)}" />
  <meta name="keywords" content="${svc.keywords}, ZM Handwerk, Handwerker Berlin" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <meta name="geo.region" content="DE-BE" />
  <meta name="geo.placename" content="Berlin" />
  <link rel="canonical" href="${url}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${url}" />
  <meta property="og:title" content="${svc.name} Berlin | ZM Handwerk & Montage" />
  <meta property="og:description" content="${svc.description} ${svc.price}. Anfahrt kostenlos. Jetzt anfragen!" />
  <meta property="og:image" content="${LOGO}" />
  <meta property="og:site_name" content="ZM Handwerk & Montage" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${svc.name} Berlin | ZM Handwerk & Montage" />
  <meta name="twitter:description" content="${svc.description} ${svc.price}." />
  <meta name="twitter:image" content="${LOGO}" />
  <title>${svc.name} Berlin | ZM Handwerk & Montage</title>
  <script type="application/ld+json">${JSON.stringify(jsonLd, null, 2)}</script>
  <script type="application/ld+json">${JSON.stringify(breadcrumbJsonLd, null, 2)}</script>
  <script type="application/ld+json">${JSON.stringify(faqJsonLd, null, 2)}</script>
  <style>
    @font-face{font-family:'Inter';src:url('/fonts/Inter-400.woff2') format('woff2');font-weight:400;font-display:swap}
    @font-face{font-family:'Inter';src:url('/fonts/Inter-500.woff2') format('woff2');font-weight:500;font-display:swap}
    @font-face{font-family:'Inter';src:url('/fonts/Inter-600.woff2') format('woff2');font-weight:500 700;font-display:swap}
    @font-face{font-family:'Playfair Display';src:url('/fonts/Playfair-Display-600.woff2') format('woff2');font-weight:600;font-display:swap}
    @font-face{font-family:'Playfair Display';src:url('/fonts/Playfair-Display-700.woff2') format('woff2');font-weight:700;font-display:swap}
    *{box-sizing:border-box;margin:0;padding:0}:root{--bg:hsl(40 33% 96%);--fg:hsl(27 16% 14%);--muted:hsl(30 12% 42%);--primary:hsl(38 62% 33%);--primary-dark:hsl(38 62% 27%);--on-primary:hsl(40 33% 98%);--card:hsl(40 36% 99%);--border:hsl(35 28% 84%);--radius:12px}@media(prefers-color-scheme:dark){:root{--bg:hsl(27 16% 10%);--fg:hsl(40 33% 96%);--muted:hsl(38 20% 72%);--primary:hsl(45 64% 52%);--primary-dark:hsl(45 64% 46%);--on-primary:hsl(27 16% 12%);--card:hsl(27 16% 13%);--border:hsl(27 12% 24%)}}body{font-family:'Inter',system-ui,sans-serif;background:var(--bg);color:var(--fg);line-height:1.6}header{background:var(--card);border-bottom:1px solid var(--border);position:sticky;top:0;z-index:100}.nav{max-width:1100px;margin:0 auto;padding:1rem;display:flex;justify-content:space-between;align-items:center;gap:1rem}.logo{font-family:'Playfair Display',serif;font-weight:700;font-size:1.25rem;color:var(--fg);text-decoration:none}.logo span{color:var(--primary)}nav a{color:var(--muted);text-decoration:none;font-size:.9rem;font-weight:500;margin-left:1.5rem;transition:color .2s}nav a:hover,nav a:focus{color:var(--primary)}.skip{position:absolute;left:-9999px;top:auto}.skip:focus{left:1rem;top:1rem;z-index:200;background:var(--primary);color:var(--on-primary);padding:.5rem 1rem;border-radius:8px;text-decoration:none;font-weight:600}
.cta-btn{background:var(--primary);color:var(--on-primary);padding:.6rem 1.2rem;border-radius:999px;font-weight:600;font-size:.875rem;text-decoration:none;transition:background .2s,transform .2s}.cta-btn:hover{background:var(--primary-dark);transform:scale(1.02)}main{max-width:1100px;margin:0 auto;padding:3rem 1rem}section{margin-bottom:3rem}h1{font-family:'Playfair Display',serif;font-size:clamp(2rem,5vw,3rem);font-weight:700;line-height:1.15;margin-bottom:1rem}h2{font-family:'Playfair Display',serif;font-size:clamp(1.5rem,3vw,2rem);font-weight:600;margin:2.5rem 0 1rem;color:var(--fg)}p{color:var(--muted);margin-bottom:1rem;max-width:75ch}.lead{font-size:1.125rem;color:var(--fg);font-weight:500}.features{list-style:none;display:grid;gap:.75rem}.features li{display:flex;gap:.75rem;background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:1rem 1.25rem;transition:box-shadow .2s,border-color .2s}.features li:hover{box-shadow:0 4px 12px -4px rgba(0,0,0,.1);border-color:var(--primary)}.features svg{flex-shrink:0;color:var(--primary);margin-top:.125rem}.price-box{background:linear-gradient(135deg,var(--primary) 0%,var(--primary-dark) 100%);color:var(--on-primary);border-radius:var(--radius);padding:2rem;text-align:center;margin:2rem 0}.price-box .amount{font-family:'Playfair Display',serif;font-size:clamp(2.5rem,6vw,4rem);font-weight:700}.price-box .unit{font-size:1.125rem;opacity:.8}.faq details{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:1.25rem;margin-bottom:.75rem}.faq summary{cursor:pointer;font-weight:600;list-style:none;display:flex;justify-content:space-between;align-items:center}.faq summary::after{content:'+';font-size:1.25rem;color:var(--primary);transition:transform .2s}.faq details[open] summary::after{transform:rotate(45deg)}.faq .answer{margin-top:1rem;color:var(--muted);line-height:1.7}.contact-bar{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:1.5rem;display:flex;flex-wrap:wrap;gap:1rem;justify-content:center;align-items:center;margin-top:2rem}.contact-bar a{color:var(--fg);text-decoration:none;font-weight:500;display:flex;align-items:center;gap:.5rem}.contact-bar a:hover{color:var(--primary)}.contact-bar svg{color:var(--primary)}footer{background:var(--card);border-top:1px solid var(--border);padding:2rem 1rem;text-align:center;color:var(--muted);font-size:.875rem}.related{list-style:none;display:grid;gap:.75rem}.related a{display:flex;justify-content:space-between;align-items:center;gap:1rem;background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:1rem 1.25rem;color:var(--fg);text-decoration:none;font-weight:500;transition:border-color .2s,box-shadow .2s}.related a:hover{border-color:var(--primary);box-shadow:0 4px 12px -4px rgba(0,0,0,.1)}.related a span{color:var(--primary);font-weight:600}@media(min-width:768px){.features{grid-template-columns:repeat(2,1fr)}}
  </style>
</head>
<body>
  <a href="#main" class="skip">Zum Inhalt springen</a>
  <header>
    <div class="nav">
      <a href="/" class="logo">ZM <span>Handwerk & Montage</span></a>
      <nav>
        <a href="/#leistungen">Leistungen</a>
        <a href="/#rechner">Preisrechner</a>
        <a href="/#termin">Termin buchen</a>
        <a href="${PHONE_HREF}" class="cta-btn">${PHONE}</a>
      </nav>
    </div>
  </header>
  <main id="main">
    <section>
      <h1>${svc.name} in Berlin</h1>
      <p class="lead">${svc.description}</p>
      <div class="price-box">
        <div class="amount">${svc.priceSpec.price}</div>
        <div class="unit">€ / ${svc.priceSpec.unitText}</div>
      </div>
    </section>

    <section>
      <h2>Unsere Leistungen im Detail</h2>
      <ul class="features">
        ${svc.features.map(f => `<li><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>${f}</li>`).join("")}
      </ul>
    </section>

    <section class="faq">
      <h2>Häufige Fragen zu ${svc.name}</h2>
      ${svc.faq.map(f => `<details><summary>${f.q}</summary><div class="answer">${f.a}</div></details>`).join("")}
    </section>

    <section>
      <h2>Weitere Leistungen in Berlin</h2>
      <ul class="related">
        ${services.filter(s => s.slug !== svc.slug).map(s => `<li><a href="/services/${s.slug}.html">${s.name}<span>Ansehen →</span></a></li>`).join("")}
        <li><a href="/#leistungen">Alle Leistungen im Überblick<span>Zur Startseite →</span></a></li>
      </ul>
    </section>

    <div class="contact-bar">
      <a href="${PHONE_HREF}"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 17 17 0 0 0 7.5 4.5 17 17 0 0 0 4.5 7.5A2 2 0 0 1 22 16.92z"/></svg>${PHONE}</a>
      <a href="mailto:${EMAIL}"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>${EMAIL}</a>
      <a href="/#termin" class="cta-btn">Jetzt Termin buchen</a>
    </div>
  </main>
  <footer>
    <p>ZM – Handwerk & Montage • ${ADDRESS} • ${PHONE} • ${EMAIL}</p>
    <p style="margin-top:.5rem">
      <a href="/impressum/" style="color:inherit">Impressum</a> ·
      <a href="/datenschutz/" style="color:inherit">Datenschutz</a> ·
      <a href="/" style="color:inherit">Startseite</a>
    </p>
    <p style="margin-top:.5rem">© ${new Date().getFullYear()} ZM Handwerk &amp; Montage. Alle Rechte vorbehalten.</p>
  </footer>
</body>
</html>`;
}

const outDir = join("public", "services");
mkdirSync(outDir, { recursive: true });

const urls = [];
for (const svc of services) {
  const html = renderPage(svc);
  const file = join(outDir, `${svc.slug}.html`);
  writeFileSync(file, html, "utf8");
  urls.push(`  <url>\n    <loc>${BASE}/services/${svc.slug}.html</loc>\n    <lastmod>${new Date().toISOString().split("T")[0]}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`);
  console.log(`✅ ${svc.slug}.html`);
}

// Sitemap aktualisieren
const sitemapPath = join("public", "sitemap.xml");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${BASE}/</loc>
    <lastmod>${new Date().toISOString().split("T")[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
${urls.join("\n")}
  <url>
    <loc>${BASE}/impressum/</loc>
    <lastmod>${new Date().toISOString().split("T")[0]}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>${BASE}/datenschutz/</loc>
    <lastmod>${new Date().toISOString().split("T")[0]}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>
</urlset>`;
writeFileSync(sitemapPath, sitemap, "utf8");
console.log("✅ sitemap.xml aktualisiert");

console.log(`\nFertig! ${services.length} Service-Seiten + Sitemap erzeugt.`);