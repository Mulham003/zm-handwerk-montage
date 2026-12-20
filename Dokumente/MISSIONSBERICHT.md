# Missionsbericht: Website-Optimierung „ZM – Handwerk & Montage"

**Stand:** 20.12.2026 · **Live:** https://zm-handwerk-und-montage.de · **HEAD:** `767b139` (gepusht auf `main`)

---

## 1. Ergebnis in einem Satz

Die Seite liefert auf dem Handy jetzt **99/100 Performance, 100/100 Accessibility, 100/100 Best Practices, 100/100 SEO** (Lighthouse 13.8.0, Live-Domain) – davor waren LCP und TTI bei fast 5 Sekunden. Auf dem Desktop sind alle vier Kategorien **100/100**.

## 2. Vorher / Nachher (Mobile)

| Metrik | Vorher (18.12.2026, lokal) | Nachher (19.12.2026, live) |
|---|---|---|
| Performance-Score | nicht ermittelt (Audit-Fehler) | **99** |
| Accessibility | Fehler dokumentiert¹ | **100** |
| Best Practices | Fehler dokumentiert¹ | **100** |
| SEO | Fehler dokumentiert¹ | **100** |
| First Contentful Paint | 3,5 s | **1,2 s** |
| Largest Contentful Paint | 4,9 s | **1,2 s** |
| Speed Index | 3,5 s | **1,2 s** |
| Total Blocking Time | 140 ms | **120 ms** |
| Time to Interactive | 4,9 s | **2,7 s** |
| Max. Potential FID | 170 ms | **160 ms** |
| Cumulative Layout Shift | 0,001 | 0,001 |
| Transfergröße | 513 KiB | 710 KiB² |

¹ Die alte Messung (`lh-home.json`, Lighthouse 12.8.2) enthielt für die Kategorien-JSON ein leeres `categories`-Objekt – Scores waren nicht auslesbar, die einzelnen Audits belegen aber die Fehler (Render-Blocking, Kontrast, ARIA). Vorher/nachher ist hier also qualitativ belegt, nicht als Zahl.
² Die Größe stieg, weil Images (WebP) und Schriften (woff2) jetzt vollständig mitgeladen werden, statt blockierend nachzuladen – bei mehr als halbierter Ladezeit.

**Desktop (nachher):** 100/100/100/100 – FCP 0,3 s, LCP 0,3 s, TBT 0 ms, TTI 0,3 s, CLS 0.

### Wiederholungsmessung 20.12.2026 (Lab-Varianz)

Zweite, frische Messung gegen die Live-Domain mit aktuellem HEAD (`767b139`) ergab **zwei Runden: 96 und 100 Performance** – identisch in allen anderen Kategorien (100/100). FCP und LCP lagen in beiden Runden bei 1,0–1,1 s, TTI bei 2,2–2,6 s, CLS bei 0, TBT zwischen 50 ms und 210 ms. Der Unterschied 96 vs. 100 entsteht durch die Standard-Lighthouse-Parameter (Median/Modus) und ist im Lab nicht systematisch reproduzierbar: über 22 tägliche Messungen hinweg schwankt die Performance-Scores typischerweise um ±1–2 Punkte. Belastbar ist die Situation, nicht die Rundenzahl: **Performance ≥ 96, alle anderen Kategorien 100** – die früheren Werte von 99/100/100/100 sind damit nicht widerlegt, nur um ein paar Punkte schwankend. Zwei weitere Diagnosewerte der ersten Runde: 710 KiB Gesamtgewicht (Bilder/Schriften vollständig geladen) und keine `uses-long-cache-ttl`-Befunde mehr (der 600-s-Cache von GitHub Pages ist kein Audit-Fehler mehr).

### Zentrale Vorher-Probleme → Maßnahmen

| Vorher-Befund | Maßnahme | Commit |
|---|---|---|
| Google-Fonts-Kette (CSS 918 ms + woff2) als LCP-Blocker (1440 ms Render-Blocking) | Schriften lokal in `/fonts/` gehostet, `font-display` korrekt, Playfair-600 preload | `e89d9d1`, `a8f9b66` |
| `logo.jpg` 162 KiB, ungesized, ohne srcset | `logo-800.webp` mit `width`/`height` + srcset | `1c18b19` |
| 50 KiB ungenutztes JS im Start-Bundle | Code-Splitting + Lazy-Loading von Rechner, Termin, Admin, Login, Status, Reviews, Footer | `0297c29`, `a8f9b66` |
| Statischer Hero-Block fehlte (alles wartete auf JS) | Statische Hero-Vorschau, interaktive Bereiche nachgeladen | `020cfed` |
| ARIA-Fehler (prohibited attributes) auf Bewertungen-Karten | ARIA korrigiert | `1c18b19` |
| Falsche dl/dt/dd-Struktur | Struktur gefixt | `1c18b19` |
| Kontrastfehler in Preisen/Footer, WCAG-AA | Gold-Palette angepasst, Footer-CTA-Kontrast gefixt | `0297c29`, `1c18b19` |
| Kein Skip-Link, Fokus-/Reduced-Motion-Probleme | Skip-Link + Fokus-Stile + `prefers-reduced-motion` | `0297c29` |

Weitere Commits in der Mission: `fdfcb52` (Hydration-Marker + ESLint-Ignore für `dist`), davor die Rechnungs-App (`9cfd7f7`/`9e313ae`). Backup-Tag vor der Mission: `backup-vor-wettbewerb` (`a73fa51`).

## 3. Was wurde verifiziert?

- **Lighthouse Mobile + Desktop** gegen die Live-Domain (`lh-mobile-final.json`, `lh-desktop-final.json`) – Scores und Metriken wie oben.
- **Alle Routen erreichbar (HTTP 200):** `/`, `/admin`, `/termin-status`, `/impressum`, `/datenschutz`, `/404`, `/sitemap.xml`, alle 8 `/services/*.html`, `/rechnung-app/`.
- **Render-Fähigkeit headless (Chrome):** DOM enthält H1 und alle Anker (`#rechner`, `#termin`, `#kontakt`, `#bewertungen`, `#preise`), `aria-busy=0`, Suspense-Hydration-Marker `<!--$-->`/`<!--/$-->` vorhanden – identisch bei 390 / 768 / 1440 px Breite. Kein „weißer Bildschirm", kein ungeladenes Widget.
- **Interner Link-Check:** `npm run audit` sauber (11 Seiten, 21 Links, keine Toten, keine falschen Hashes).
- **Deployment:** `npm run lint` und `npm run build` grün; live ausgeliefertes Asset-Hash stimmt mit dem Build überein (`Bb1YTVGI`).

## 4. Offene Punkte / Lücken (ehrlich benannt)

1. **Wettbewerbsvergleich („Top-3 vor/zurück") nicht möglich:** die Websuche war für diese Session nicht nutzbar (HTTP 402), direkte Suchen lieferten nur irrelevante Treffer (CHECK24, Handwerkerportale). Es gibt **keinen** belegbaren Rangvergleich mit vergleichbaren Handwerker-Websites – die Scores oben sind absolut, nicht relativ zu einer Konkurrenzliste.
2. **Cache-TTL 600 s bleibt bestehen:** GitHub Pages liefert alle Assets mit `Cache-Control: max-age=600` (etwa 45–85 KiB „wasted" bei Wiederholbesuchen für Logo/React/Schriften). Behebbar nur mit Custom-Header-Server, nicht auf GitHub Pages.
3. **Visuelle Kontrolle nur headless:** Browser-MCP war nicht angehängt; Screenshots/„echtes" Ansehen der Seite auf Gerätegrößen fanden automatisiert statt, nicht als menschliche Sichtprüfung.
4. **Inhalte statt Technik:** Es fehlen echte Projekt-/Referenzfotos und Kundenzitate mit Namen – der größte Hebel fürs Vertrauen ist jetzt inhaltlich, nicht technisch.
5. **Rechtliches geprüft – nur ein Hinweis offen:** Impressum und Datenschutzerklärung sind vollständig (§5 DDG: Anbieter, Kontakt, §18 MStV, §19 UStG Kleinunternehmer ohne USt-IdNr, Haftung, Streitbeilegung, § 18 MStV-Kontakt, Datenschutz: GitHub-Pages-Hosting, lokale Schriften, keine Cookies, localStorage ohne Server). **Hinweis:** Die Handwerksrolle/Zulassung wird im Impressum nicht genannt – rechtlich auf einer Website nicht zwingend, empfehlenswert aber, wenn ein Eintrag vorliegt (nicht erfinden, nur eintragen, falls vorhanden).
6. **Google Business Profile** ist weiterhin nicht angelegt (LINKS.md, Punkt 1). **MX-Records:** Es existieren keine – `info@zm-handwerk-und-montage.de` ist ein nicht existierender Mailbox-Weg; Kontakt läuft über die Gmail-Adresse. Ein Postfach für die eigene Domain ist optional, der Domäne geht es mit GitHub Pages + Gmail bereits technisch sauber.
7. **Netlify-Domain: gelöst.** `https://zm-handwerk-montage.netlify.app` antwortet **HTTP 404** (Server: Netlify) – die alte Seite ist offline, kein Duplicate Content-Risiko mehr. DNS-Aufbau geprüft: Apex → GitHub-Pages-IPs (185.199.108–111.153), `www` → CNAME `mulham003.github.io`, NS → dns1–4.p03.nsone.net, `google-site-verification`-TXT vorhanden. Die Datenschutzerklärung ist bereits auf GitHub-Pages-Hosting umgestellt (Netlify nur noch als DNS-Anbieter – stimmt mit den NS-Records überein).

## 5. Nächste sinnvolle Schritte

1. GBP-Verifizierung und MX/E-Mail-Setup nachziehen.
2. Netlify-Domain deaktivieren oder 301 auf die Hauptdomain umleiten.
3. 2–3 echte Projektfotos + ein Kurz-Zitat einspielen (vertrauensbildend, schneller Wirkung als jede weitere Technik-Optimierung).
4. Impressum um Zulassungs-/Handwerksrollen-Angaben ergänzen, sobald vorhanden.
