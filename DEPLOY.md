# Website hochladen – kostenlose Anleitung (ohne Base44)

Die Website ist 100 % statisch (`npm run build` → `dist/`). Kein Backend, keine API-Keys.
Jeder statische Hoster mit HTTPS funktioniert – damit funktionieren auch die
**Admin-App (PWA)** und der **Service Worker** (die brauchen zwingend HTTPS).

**Empfehlung: Netlify** (kostenlose Subdomain, 2-Minuten-Setup, kein Kartenzwang).

---

## Option A – Netlify (empfohlen) → `https://zm-handwerk-montage.netlify.app`

1. **Build erzeugen:**
   ```bash
   npm run build
   ```
   Das Ergebnis liegt im Ordner `dist/`.

2. **Kostenloses Konto:** https://app.netlify.com/signup (E-Mail reicht, keine Kreditkarte)

3. **Hochladen (einfachster Weg – „Netlify Drop"):**
   - https://app.netlify.com/drop öffnen
   - den kompletten Ordner **`dist/`** per Drag & Drop hineinziehen
   - fertig – nach Sekunden ist die Seite live auf einer Adresse wie
     `https://zufallsname-12345.netlify.app`

4. **Schönen Namen setzen (die „kostenlose Domain"):**
   - Site configuration → **Change site name** → `zm-handwerk-montage`
   - Adresse ist danach dauerhaft:
     **`https://zm-handwerk-montage.netlify.app`** (kostenlos, HTTPS automatisch)

5. **Testen:**
   - Startseite öffnet
   - `/admin` → Login → Admin-Leiste erscheint
   - `/termin-status?token=…`-Link funktioniert (SPA-Umschreibung liegt bei:
     `public/_redirects` wird mit ins `dist/` kopiert)

6. **Updates später:** einfach den neuen `dist/`-Ordner erneut auf
   https://app.netlify.com/drop ziehen (gleicher Site-Name behält die Adresse).

> Alternativ mit Git (automatische Updates bei Push): Netlify → „Add new site" →
> „Import an existing project" → GitHub-Repo wählen → Build command `npm run build`,
> Publish directory `dist`.

---

## Option B – Vercel (ebenfalls kostenlos)

1. `npm run build`
2. https://vercel.com/signup (E-Mail reicht) → „Add New Project" → Ordner hochladen
   (mit Vercel CLI `vercel deploy` oder GitHub-Import)
3. Konfiguration liegt bereit: `vercel.json` (SPA-Rewrite) → keine Einstellungen nötig
4. Adresse: `https://zm-handwerk-montage.vercel.app` (Projektname entsprechend setzen)

---

## Option C – GitHub Pages (kostenlos, etwas mehr Handarbeit)

1. Repository auf GitHub anlegen, `dist/` auf den `gh-pages`-Zweig pushen
   (z. B. mit dem Paket `gh-pages` oder manuell)
2. Repo → Settings → Pages → Branch `gh-pages` wählen
3. Adresse: `https://<nutzername>.github.io/<repo-name>/`

⚠️ Einschränkung: Die Seite liegt dann in einem **Unterpfad** – dafür müsste in
`vite.config.js` `base: "/<repo-name>/"` gesetzt und neu gebaut werden. Weil Netlify
und Vercel dieses Problem nicht haben, sind diese bevorzugt.

---

## Eigene echte Domain (.de) später

Eine echte `.de`-Domain ist nicht kostenlos (Registrierung beim Denic über einen
Hoster, ca. 5–10 €/Jahr). Wenn gewünscht:

1. Domain bei einem Hoster kaufen (z. B. IONOS, netcup, Namecheap)
2. In Netlify: Site configuration → **Domain management** → „Add a domain"
3. Die vom Hoster erhaltenen DNS-Server (oder A/CNAME-Records) eintragen
4. HTTPS stellt Netlify automatisch bereit (Let's Encrypt, kostenlos)

Die Website-Anzeige `zm-handwerk-montage.de` im Kontaktbereich ist ein Text-Feld –
im Admin-Assistenten jederzeit änderbar (`website: …`).

---

## Wichtig zu wissen (bleibt von der Architektur her so)

- **Buchungen/Änderungen sind pro Browser/Gerät gespeichert** (localStorage).
  Eine Buchung vom Handy des Kunden erscheint nicht automatisch in deinem
  Admin auf dem PC. Die Kunden bekommen nach der Reservierung den E-Mail-Button –
  so erreicht dich jede Anfrage zusätzlich per Mail (mit Details auf Deutsch + Arabisch).
- Die Admin-App sollte der Betreiber **auf seinen eigenen Geräten installieren**
  (Android: „App installieren" in der Admin-Leiste bzw. Chrome-Menü).
- Das Admin-Passwort steht (gehasht) im Code `src/lib/auth.js` – wer es ändert:
  neuen SHA-256-Hash eintragen oder `ADMIN_PASSWORD` setzen.
