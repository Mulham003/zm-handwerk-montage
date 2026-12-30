# ZM-Rechnungsapp (öffentliche Installation)

> Diese veröffentlichte Version läuft unter https://zm-handwerk-und-montage.de/rechnung-app/ und enthält **bewusst keine Kundendaten und keine alten Rechnungen** (Datenschutz, öffentliches Repo). Leistungskatalog und Firmendaten sind vorinstalliert. Deine echten Daten holst du auf jedem Gerät per **Einstellungen → Export (auf dem Hauptgerät) → Import (auf dem Zielgerät)** dazu.

# ZM-Rechnungsapp – Zakaria Maat · Handwerk & Montage

KI-gestützte Rechnungsapp, die **eigenständig auf dem iPhone läuft** (installierbare Web-App / PWA, kein laufender PC nötig, kein kostenpflichtiger API-Key nötig).

## 📱 Auf dem iPhone installieren (2 Minuten)

1. Diese Dateien auf einen HTTPS-Host legen, z. B. **GitHub Pages** (deine Seite läuft bereits auf `zm-handwerk-montage.github.io`), einen beliebigen Webhoster oder einen statischen Host deiner Wahl. Ordnerinhalt = alles in `ZM-Rechnungsapp/`.
2. Auf dem iPhone die Adresse in **Safari** öffnen → Teilen-Symbol → **„Zum Home-Bildschirm“**.
3. Die App startet fullscreen wie eine native App. Mikrofon/Kamera-Freigabe beim ersten Nutzen erlauben.

> Warum HTTPS? Browser erlauben Mikrofon, Service Worker (Offline) und lokales Whisper nur in sicherem Kontext. Über `file://` läuft die Kern-App (Formulare, PDF) trotzdem, Kamera/Mikrofon/Offline-Cache sind dann eingeschränkt.

## Was aus deinen bisherigen Rechnungen übernommen wurde

Ausgewertet wurden deine vorhandenen PDFs/DOCXs (49 eindeutige eigene Rechnungen, Repo-Stand 2026):

| Merkmal | Übernommen |
|---|---|
| Design | Arial, Kopf „ZAKARIA MAAT / HANDWERK & MONTAGE“ links, „RECHNUNG + NR.“ rechts, dunkles Blaugrau `#1D2733/#213A52/#66727E`, Linien, Fußzeile mit 3 Spalten auf jeder Seite, QR-Code (`assets/qr-website.png`, aus deiner Vorlage extrahiert) |
| Steuern | Kleinunternehmer **§ 19 UStG, Steuernummer 17/429/02321** (in allen 49 Rechnungen), USt 0,00 € – Regelbesteuerung (19 %/7 %) optional zuschaltbar |
| Bank | IBAN `DE65 3002 0900 5320 4987 63`, BIC `CMCIDEDDXXX`, Verwendungszweck = Rechnungsnummer |
| Kontakt | +49 176 496 22 096, zakariamaat67@gmail.com (beide Mail-Adressen waren in den Vorlagen im Umlauf – in den Einstellungen änderbar), Senftenberger Ring 2 · 13439 Berlin |
| Positionen | POS. / LEISTUNG / MENGE / BETRAG in €, Pauschale oder Stunden (Handwerker **75 €/h**, Helfer **45 €/h**), Material getrennt, `ca.`-Beträge, Teilzahlungen mit grünen Minusbeträgen, RESTBETRAG |
| Nummern | Format `NN/JJJJ`; höchste vorhandene Nummer 63/2026 – die App schlägt die nächste **freie** Nummer vor und warnt bei Duplikaten (in deinen alten Dateien kommen 33, 46, 54+59, 61 und 63 doppelt vor) |
| Dateinamen | Wie bisher: `261201_61_2026_Rechnung_<Kunde>_<Titel>_bezahlt.pdf` (JJMMTT_Nr_Jahr_Art_Kunde_Titel_Status.pdf) |
| Startdaten | **37 Kunden** und **49 Rechnungen** aus deinen Dateien vorausgefüllt (Positionen bei Importen auf die Rechnungssumme vereinfacht), **30 Leistungen** mit deinen üblichen Preisen (z. B. Duschkabine aufbauen 349 €, Wasserhahn montieren 100 €, Siphon austauschen 120,99 €, Fensterreparatur 200 €, Holzmontage an Betonwand 500 €, Steinplatte bohren 600 €, Fehlersuche 75 €/h) |

## So arbeitest du

- **Dashboard:** bezahlte/gestellte Beträge (Monat/Jahr), offen, überfällig, Ausgaben, 6-Monats-Umsatzbalken, letzte Dokumente.
- **Rechnung (Editor):** oben der KI-Assistent, darunter das vollständige Formular mit Echtzeit-A Vorschau im Firmenlayout. Alles editierbar. Positionen aus dem Katalog oder frei, Netto/Brutto je Position, Rabatt %, Anzahlungen/Teilzahlungen, Schlussrechnung mit „bereits abgerechnet“, Storno negativ.
- **Dokumentarten:** Rechnung, Angebot, Kostenvoranschlag, Abschlags-, Schluss-, Stornorechnung, Auftragsbestätigung, Zahlungserinnerung, Mahnung, Quittung. Angebot → mit einem Klick in Rechnung umwandeln; Zahlungserinnerung/Mahnung/Storno als Kopie erzeugen.
- **Kunden:** Suche, Historie, offene Beträge, Dublettenwarnung beim Speichern.
- **Katalog:** Leistungen/Material/Anfahrt pflegen (Name, Profibeschreibung, Preis, Erkennungsbegriffe – auch Arabisch).
- **Ausgaben:** Beleg fotografieren → OCR schlägt Betrag/Lieferant/Datum vor → prüfen & speichern. CSV-Export für die Buchhaltung.
- **PDF:** Kopf/Fußzeile auf jeder Seite, automatischer Seitenumbruch mit wiederholter Tabellenkopfzeile, zeigt bei Teilzahlung `bezahlt:` in Grün und `RESTBETRAG` wie in deiner Vorlage.

## 🤖 KI – lokal zuerst (kostenlos, kein Schlüssel nötig)

**Standard ist „Nur lokal“.** Dann verlässt kein Datum das iPhone:

| Aufgabe | Lokale Technik |
|---|---|
| Sprache → Text | **Whisper in Transformers.js** (ONNX/WASM, läuft im Browser des iPhones; Modelle tiny/base/small/distil-large einstellbar, einmaliger Download, danach offline). Deutsch + Arabisch + gemischt. Alternativ „Live diktieren“ über die eingebaute Safari-Spracherkennung (Hinweis: diese sendet Audio an Apple) und optional API-Transkription. |
| Foto → Text | **Tesseract.js** (WASM, Deutsch/Englisch, optional +Arabisch). Mehrere Fotos werden nacheinander gelesen und kombiniert. PDFs mit Textebene werden direkt gelesen (PDF.js). |
| Text → Rechnungsentwurf | Lokaler, deterministischer Parser (Deutsch, arabische Ziffern/Begriffe, Zahlwörter wie „neunzig Euro“, Stunden×Satz, Anzahlungen, Rabatt). Er **erfindet nichts**: Fehlendes/Unklares wird als Warnhinweis + gelb markierte Felder angezeigt, Dubletten werden gemeldet. |

Die Beträge rechnet **immer** die App selbst (Cent-genau, in `core.js`), nie das Sprachmodell.

## 🔌 Optional: externe kostenlose Anbieter (nur wenn du willst)

In **Einstellungen → KI-Provider-Manager** kannst du ohne Codeänderung aktivieren, Endpunkt & Modell je Aufgabe (Text/Bild/Audio) eintragen, die **Fallback-Reihenfolge** per Pfeile ändern und jeden Anbieter mit einem **Verbindungstest** prüfen. Voreingestellt sind:

- **Google Gemini** über AI Studio (kostenloses Kontingent) – Schlüssel: aistudio.google.com/apikey
- **Groq** (kostenloses Kontingent, inkl. Whisper-Audio & Vision) – console.groq.com/keys
- **OpenRouter** (Free-Modelle) – openrouter.ai/keys
- **Hugging Face Router** – Token im HF-Profil
- **OpenAI** (optional, kostenpflichtig) · **Eigener Endpunkt** (OpenAI-kompatibel, Z. B. Ollama)

**Wichtig zum Datenschutz & Schlüsseln:**

- Modus „Nur lokal“ (Standard) blockt jeden externen Aufruf.
- Vor dem ersten externen Versand fragt die App um Bestätigung. Optional werden Kundennamen, Adressen, Telefon, E-Mail und IBAN vorher **anonymisiert** (Einstellung „anonymisieren“), es sei denn, du erlaubst bewusst „Kundendaten senden“.
- API-Schlüssel stehen **nicht im Quellcode** und werden **nicht an einen eigenen Server** gesendet – sie liegen nur im Browser-Speicher (localStorage, nicht zusätzlich verschlüsselt) auf **diesem Gerät** und werden beim JSON-Export standardmäßig entfernt. Deshalb: Geräte-PIN nutzen, Schlüssel wie ein Passwort behandeln, nie als Screenshot teilen, bei Geräteverkauf Daten löschen.
- Ein lokales Protokoll zeigt Anbieter, Modell, Zeit und Token-Verbrauch (Kostenübersicht). Lokale Verarbeitung kostet 0 €. Free-Limits ändern die Anbieter gelegentlich – vor produktivem Einsatz im jeweiligen Konto prüfen.

## 💾 Daten, Backup, Grenzen

- Alle Daten bleiben im Browser-Speicher des Geräts (localStorage). **Regelmäßig Backup exportieren** (Einstellungen oder Dashboard) und z. B. in iCloud/Files sichern; Import auf dem neuen Gerät wieder einspielen. Es gibt bewusst **keine Cloud und kein Konto** – dafür kein Sync zwischen Geräten.
- Safari kann Browserdaten bei langer Nichtnutzung löschen – Backup schützt davor.
- Whisper-Modelle: „small“ ist der gute Mittelwert DE/AR, braucht aber ~250 MB Download und auf dem iPhone einige Sekunden pro Minute Audio. „tiny/base“ sind schneller, ungenauer bei Arabisch/Umgangssprache.
- OCR bei schlechter Handschrift/Foto ist eine Hilfe, kein Beweis: Beträge immer gegen das Original prüfen (die App markiert Erkanntes als „prüfen“).
- Apple Vision / Speech Framework und whisper.cpp (nativ) wären die Alternativen in einer nativen iOS-App; als PWA sind die oben genutzten browserlokalen Entsprechungen (Whisper-ONNX, Tesseract-WASM) die portabelste, sofort nutzbare Kombination auf dem iPhone.

## Entwicklung / Tests

```bash
npm test   # 17 automatisierte Tests: Cent-Berechnung (§19, 19 %, Brutto→Netto,
           # Rabatt, Stunden, Schluss-, Stornorechnung), Nummern, Dateinamen,
           # Parser (Beispielsatz, Zahlwörter, arabische Ziffern, Katalog-Dubletten)
```

Dateien: `index.html` (Oberfläche) · `app.js` (Logik/Ansichten) · `core.js` (Berechnung) · `parser.js` (lokale Textextraktion) · `providers.js` (Provider-Manager) · `localai.js` (Whisper/Tesseract/PDF.js lokal) · `pdfgen.js` (PDF im Firmenlayout) · `seed.js` (Start-Kunden/Rechnungen/Katalog aus deinen Vorlagen) · `sw.js`/`manifest.json` (PWA/Offline).
