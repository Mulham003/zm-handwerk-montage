# AGENTS.md

## Project Context

Eigenständige Website für „ZM – Handwerk & Montage" (Vite + React).
**Kein Base44 mehr:** Es gibt kein SDK, kein Backend und keine Base44-CLI-Workflows.
Alle Daten liegen im Browser (localStorage, Keys `zmhw_*`, siehe `README.md`).

## Key Files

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

- `npm run dev` für Entwicklung, `npm run build` für den Produktions-Build (`dist/`),
  `npm run lint` vor Abschluss von Änderungen.
- Preis- und Textänderungen: `RATES`/`PRICE_ITEMS` in `pricing.js` anpassen und
  `DATA_VERSION` in `store.js` erhöhen, damit bestehende Browser-Daten migriert werden.
- Keine API-Keys, keine Server-Abhängigkeiten einbauen – die App bleibt statisch.
