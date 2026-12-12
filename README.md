# ZM – Handwerk & Montage (ohne Base44)

Website mit Leistungen, Preisliste, lokalem Preisrechner, Terminbuchung und Admin-Bereich.
**Kein Base44 mehr:** Die App läuft komplett eigenständig – Frontend (Vite + React) und
Datenhaltung im Browser (localStorage). Kein SDK, kein Backend-Dienst, keine API-Keys.

## Ordnerstruktur

```
Webseite/
├─ Website_offiziell/     ← Vite-App (Quellcode, Konfiguration, dist/, node_modules/)
│  ├─ src/                Quellcode (Seiten, Komponenten, lib/)
│  ├─ public/             statische Dateien (Logo, robots.txt, sitemap.xml, CNAME)
│  └─ scripts/            postbuild (404.html usw.)
├─ Flyer_offiziell/       ← Druckdaten & Upload-Bilder
│  ├─ Flyer_ZM_A5.pdf              2 Seiten A5 (Copyshop / A5-Drucker)
│  ├─ Flyer_ZM_A5_Druckerei.pdf    154×216 mm, 3 mm Beschnitt + Schneidemarken
│  ├─ Flyer_ZM_A4_Druckbogen.pdf   A4-Bogen, je 1 A5 + Schneidemarken
│  ├─ Flyer_ZM_Vorderseite.jpg     1750×2481 px (~300 dpi)
│  ├─ Flyer_ZM_Rueckseite.jpg      dito
│  └─ quellen/            Generator (build-flyer.mjs), make-flyer.ps1, QR-PNG
├─ Dokumente/             Anleitungen, DNS-Export, Deploy-Notizen
├─ Sicherungen/           ZIP-Backups (nicht versioniert)
├─ .github/workflows/     GitHub-Pages-Deploy
└─ README.md / AGENTS.md
```

**Alle Befehle laufen aus `Website_offiziell/`.**

## Entwicklung

```bash
cd Website_offiziell
npm install
npm run dev      # Dev-Server (Vite)
npm run build    # Produktions-Build nach dist/
npm run preview  # Build lokal testen
npm run lint     # ESLint
npm run flyer    # Flyer-PDFs + JPGs neu erzeugen (Edge/Chrome headless)
```

## Was passiert wohin (localStorage)

Alle Daten liegen im Browser unter den Keys `zmhw_*`:

| Key | Inhalt |
| --- | --- |
| `zmhw_services` | Leistungskarten der Startseite (Seed aus `src/lib/services.jsx`) |
| `zmhw_site_content` | Texte/Logo/Kontakt (Seed aus `src/lib/siteDefaults.js`) |
| `zmhw_reviews` | Kundenbewertungen (leer angelegt – echte Bewertungen im Admin einpflegen) |
| `zmhw_bookings` | Terminanfragen inkl. Preis-Schätzung und Zugangscode |
| `zmhw_blocked_slots` | Gesperrte Termine/Tage |
| `zmhw_admin_session` | Admin-Login-Status (12 h gültig) |
| `zmhw_meta` | Version der Startdaten – bei Code-Updates werden `zmhw_services` / `zmhw_site_content` automatisch auf den neuen Stand gesetzt |

**Wichtig:** Buchungen und Änderungen sind nur im jeweiligen Browser sichtbar.
Neue Terminanfragen erreichen Sie bitte zusätzlich per E-Mail-Button
(„Buchung per E-Mail senden" nach der Reservierung) oder telefonisch.

## Admin

- URL: `/admin` (Login unter `/login`)
- Standard-Passwort: `Zakaria_Maat67`
- Ändern: Hash Ihres neuen Passworts (SHA-256) in `src/lib/auth.js` unter
  `ADMIN_PASSWORD_HASH` ersetzen – oder für den schnellen Weg `ADMIN_PASSWORD` als
  Klartext setzen und den Hash leeren.

### Admin-App auf Android installieren (PWA)

Der Adminbereich ist eine installierbare App („ZM Admin", eigenes Icon, Startseite `/admin`):

1. Website auf dem Android-Handy öffnen → `/admin` → einloggen
2. Chrome-Menü (⋮) → **„App installieren"** bzw. **„Zum Startbildschirm hinzufügen"**
   – oder der Button **„App installieren"** in der Admin-Leiste (erscheint, wenn Chrome
   die Installation anbietet)
3. Die App „ZM Admin" öffnet danach wie eine native App (Vollbild, eigenes Icon),
   inkl. Chat-Assistent und offline nutzbar (`public/sw.js` cacht die App-Dateien;
   Buchungsdaten liegen im localStorage des Geräts)

Technik: `public/admin-manifest.webmanifest` (Name „ZM Admin", `start_url: /admin`,
dunkles Theme) + Service Worker. Auf der Admin-Seite wird das Manifest gegen das
Kunden-Manifest getauscht (`src/pages/Admin.jsx`), damit beide Apps separat
installierbar sind. Cache-Version im Service Worker: `zmhw-static-v1` – bei größeren
Änderungen die Version erhöhen.

## Preisbasis

Eigene Tarife (Stand 10/2026, glatte gerundete Werte). Gemäß § 19 UStG (Kleinunternehmerregelung)
wird keine Umsatzsteuer berechnet – alle Preise sind Endpreise:

- Montage/Möbel **70 €/h** · Hausmeister **60 €/h** · Elektro **85 €/h** ·
  Alarm-/Sicherheitstechnik **105 €/h**
- Besichtigung **50 €** (bis 30 min, je weitere 10 min **+5 €**)
- Küchenmontage **200 €/lfm** (alle Küchen) · Anschlusspaket **100 €** ·
  Platten **80–120 €/lfm**
- Geräte-Anschlüsse **80–100 €** · Herd **100 €** · Bodenrückbau **ab 8 €/m²** ·
  Zaunabbau **40 €/lfm**
- Maler- & Spachtelarbeiten **60 €/h** (inkl. Raufasertapeten, Material extra)
- Anfahrt **kostenlos** innerhalb Berlins (grün als Verkaufsargument hervorgehoben) · Mindestbuchung **1 h** · danach 15-Minuten-Takt
- Eilaufträge **+20 %**

Zentrale Stellen zum Anpassen:

- `src/lib/pricing.js` – Tarife (`RATES`) und Rechner-Katalog (`PRICE_ITEMS`)
- `src/lib/interview.js` – Rückfragen des Preis-Assistenten je Leistung
  (Fragen + Übersetzung der Antworten in Aufträge)
- `src/lib/services.jsx` – Startseiten-Karten
- `src/components/site/Pricing.jsx` – Preisliste-Abschnitt

## Preis-Assistent & Foto-Check

Der Rechner (`src/components/site/PriceCalculator.jsx`) ist ein Schritt-für-Schritt-Assistent:

1. Leistungen auswählen (Mehrfachauswahl)
2. Je Leistung stellt der Assistent Rückfragen (`src/lib/interview.js` – Wahl, Anzahl,
   Ja/Nein, Text) und übersetzt die Antworten automatisch in kalkulierbare Aufträge.
   Der Preis rechts aktualisiert sich live.
3. Foto-Check: 1–4 Fotos werden per Drag-free Upload hinzugefügt und **lokal im Browser
   analysiert** (`src/lib/vision.js`: Helligkeit, Schärfe/Details, Format). Bilder
   verlassen das Gerät nicht; schlechte Aufnahmen (dunkel/unscharf) werden markiert.
4. Ort/Dringlichkeit/Material – dann „Termin buchen – Angaben übernehmen": Die Antworten
   + Foto-Ergebnisse werden als Text in die Terminbuchung übernommen (sessionStorage-Draft
   `zmhw_calc_draft` + `zmhw:apply-draft`-Event, verarbeitet in `BookingForm.jsx`).

Die Foto-Analyse beeinflusst den Preis nicht – sie erzeugt nur Hinweise für den Betrieb.
Kein Server, keine KI-API: alle „intelligenten" Schritte sind lokale Regel-Logik.

## Admin-Assistent (persönliche KI)

Im Adminbereich unten rechts läuft ein persönlicher Chat-Assistent (`src/components/admin/AdminAssistant.jsx`,
Logik in `src/lib/aiAdmin.js`) – komplett lokal, kein Server, keine API:

- **Preise ändern:** »setze montage auf 75«, »kueche: 190« – Preisrechner/Buchung nutzen den Wert sofort
  (Überschreibungen in `zmhw_price_overrides`, Seite lädt neu). Stundensätze auf Service-Karten werden mitgezogen.
- **Texte & Kontakt:** »telefon: 030 12345678«, »setze standort auf …«, »footer-intro: …« (auch \n für Umbruch)
- **Service-Karten:** »service küche beschreibung zu …«, »füge service X hinzu«, »lösche service X«
- **Fragen:** »zeig preise«, »zeig services«, »was ist die telefonnummer?«
- **»rückgängig«** nimmt die letzte Änderung zurück (Undo-Stack, max. 5 Schritte)
- **Personalisiert:** »nenn mich Zakaria« merkt sich die Anrede (`zmhw_assistant_name`),
  Chat-Verlauf persistiert (`zmhw_assistant_chat`)

Hinweis: Der Preislisten-Abschnitt ist statischer Text – bei Preisänderungen dort ggf. per
Stift-Symbol angleichen (Rechner und Buchungskalkulation nutzen automatisch die neuen Werte).

## Entfernte Base44-Bestandteile

- `@base44/sdk`, `@base44/vite-plugin`, `base44/`-Ordner, `src/api/base44Client.js`
- Base44-Auth (E-Mail-Login, Google-Login, Registrierung, Passwort-Reset) → lokales
  Admin-Passwort
- Server-Functions (`SubmitBooking`, `GetAvailability`, `BookingSelfService`,
  `AdminBookingOps`, `CalculatePrice`) → lokale Implementierung in `src/lib/store.js`
  und `src/lib/pricing.js`
- KI-Preiskalkulation (LLM) → deterministischer Rechner nach der Preisliste
- E-Mail-Versand + Google-Kalender-Connector → E-Mail-Button (mailto) nach Buchung;
  Kunden-Statusseite `/termin-status?token=…` funktioniert lokal (gleiches Gerät)
- `media.base44.com`-Logo → lokale Datei `public/logo.png`
