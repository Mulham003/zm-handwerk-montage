# AGENTS.md

## Project Context

Eigenständige Website für „ZM – Handwerk & Montage" (Vite + React).
**Kein Base44 mehr:** Es gibt kein SDK, kein Backend und keine Base44-CLI-Workflows.
Alle Daten liegen im Browser (localStorage, Keys `zmhw_*`, siehe `README.md`).

## Ordnerstruktur (seit 12/2026)

```
Webseite/                     Repo-Wurzel
├─ Website_offiziell/        Vite-App – hier laufen alle npm-Befehle
├─ Flyer_offiziell/          Druckdaten (PDF/JPG) + quellen/ (Generator, make-flyer.ps1)
├─ Dokumente/                Anleitungen, DNS-Export, Deploy-Notizen
├─ Sicherungen/              ZIP-Backups (gitignored)
└─ .github/workflows/        deploy-pages.yml (arbeitet in Website_offiziell)
```

## Key Files (relativ zu `Website_offiziell/`)

- `src/`: Frontend-Quellcode.
- `src/lib/store.js`: lokales Daten-Backend (localStorage, Seeds + `DATA_VERSION`-Migration).
- `src/lib/pricing.js`: Tarife (`RATES`) und Preisrechner-Katalog (`PRICE_ITEMS`).
- `src/lib/interview.js`: Rückfragen des Preis-Assistenten + Übersetzung in Aufträge.
- `src/lib/vision.js`: lokale Foto-Analyse (Helligkeit/Schärfe, ohne Server).
- `src/lib/aiAdmin.js`: Admin-Assistent – Befehle für Texte/Services/Preise, Undo (`zmhw_price_overrides`).
- `src/lib/auth.js`: lokales Admin-Passwort (SHA-256-Hash) und Session.
- `src/lib/services.jsx` / `src/lib/siteDefaults.js`: Startdaten für Karten und Texte.
- `vite.config.js`: Vite-Konfiguration inkl. `@`-Alias auf `src/`.

## Working Notes

- Immer in `Website_offiziell/` arbeiten: `npm run dev`, `npm run build`, `npm run lint`.
- Preis- und Textänderungen: `RATES`/`PRICE_ITEMS` in `pricing.js` anpassen und
  `DATA_VERSION` in `store.js` erhöhen, damit bestehende Browser-Daten migriert werden.
- Keine API-Keys, keine Server-Abhängigkeiten einbauen – die App bleibt statisch.
- **Textdateien niemals mit PowerShell umschreiben** (Get-Content/Set-Content zerstört
  UTF-8-Sonderzeichen). Dafür `edit`/`write` oder ein Node-Skript verwenden.

## Flyer

- Generator: `Flyer_offiziell/quellen/build-flyer.mjs` (HTML mit eingebettetem Logo/QR),
  Export: `Flyer_offiziell/quellen/make-flyer.ps1` → `npm run flyer`.
- Ausgabe nach `Flyer_offiziell/`: `Flyer_ZM_A5.pdf`, `Flyer_ZM_A5_Druckerei.pdf`
  (3 mm Beschnitt), `Flyer_ZM_A4_Druckbogen.pdf`, `Flyer_ZM_Vorderseite.jpg`,
  `Flyer_ZM_Rueckseite.jpg` (1750×2481 px, ~300 dpi).
- Layout nach Änderungen in mm prüfen (Preview-HTMLs + `getBoundingClientRect`),
  Überlappungen sind ausgeschlossen.

## Deployment-Pflicht (verbindlich, nach JEDER Änderung)

Hosting: **GitHub Pages** über `.github/workflows/deploy-pages.yml`.
Jeder Push auf `main` baut und veröffentlicht die Seite automatisch
(Workflow läuft mit `working-directory: Website_offiziell`, Artefakt `Website_offiziell/dist`).

Nach jeder inhaltlichen Änderung (Logo, Preise, Texte, Code) **immer**:

1. `npm run lint` (in `Website_offiziell/`)
2. `npm run build`
3. `git add -A`
4. `git commit -m "<kurze Beschreibung der Änderung>"`
5. `git push origin main`

Oder in einem Schritt: `npm run publish` (in `Website_offiziell/`).

Ohne Push ist die Änderung **nicht** live. Niemals behaupten, etwas sei
aktualisiert, wenn Commit und Push nicht ausgeführt wurden.

- Live-Domain: `https://zm-handwerk-und-montage.de` (A-Records → GitHub Pages).
- Vorschau-URL: `https://mulham003.github.io/zm-handwerk-montage/`.
- Netlify: seit 12.12.2026 durch aufgebrauchte Credits blockiert
  (keine Deploys bis 04.01.2027) – nicht mehr als Deploy-Ziel verwenden.
