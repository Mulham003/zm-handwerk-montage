const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');
const fs = require('fs');
const path = require('path');

async function createGuide() {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontMono = await pdfDoc.embedFont(StandardFonts.Courier);

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 50;
  const contentWidth = pageWidth - 2 * margin;
  let y = pageHeight - margin;

  function addPage() {
    const page = pdfDoc.addPage([pageWidth, pageHeight]);
    y = pageHeight - margin;
    return page;
  }

  let page = pdfDoc.addPage([pageWidth, pageHeight]);

  function writeText(text, options = {}) {
    const {
      font: f = font,
      size = 11,
      color = rgb(0.15, 0.15, 0.15),
      bold = false,
      indent = 0,
      lineHeight = 1.5
    } = options;

    const lines = splitLines(text, contentWidth - indent, f, size);
    for (const line of lines) {
      if (y < margin + 20) {
        page = addPage();
      }
      page.drawText(line, {
        x: margin + indent,
        y,
        size,
        font: f,
        color
      });
      y -= size * lineHeight;
    }
    y -= 4;
  }

  function splitLines(text, maxWidth, f, size) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';
    for (const word of words) {
      const testLine = currentLine ? currentLine + ' ' + word : word;
      const width = f.widthOfTextAtSize(testLine, size);
      if (width > maxWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);
    return lines.length ? lines : [''];
  }

  function heading(text, level = 1) {
    const sizes = { 1: 22, 2: 18, 3: 14 };
    const colors = { 1: rgb(0.1, 0.3, 0.55), 2: rgb(0.15, 0.4, 0.7), 3: rgb(0.2, 0.5, 0.8) };
    y -= 8;
    writeText(text, { font: fontBold, size: sizes[level], color: colors[level], lineHeight: 1.3 });
    y -= 4;
  }

  function link(name, url) {
    writeText(name, { font: fontMono, size: 10, color: rgb(0.1, 0.4, 0.7), indent: 10 });
    writeText(url, { font: fontMono, size: 9, color: rgb(0.4, 0.4, 0.4), indent: 10 });
    y -= 2;
  }

  function step(number, title, description, details = []) {
    writeText(number + '. ' + title, { font: fontBold, size: 12, color: rgb(0.1, 0.3, 0.55) });
    writeText(description, { size: 11 });
    for (const d of details) {
      writeText('   -> ' + d, { size: 10, indent: 10, color: rgb(0.3, 0.3, 0.3) });
    }
    y -= 4;
  }

  // ===== TITELSEITE =====
  y = pageHeight - 150;
  writeText('ZM - Handwerk & Montage', { font: fontBold, size: 32, color: rgb(0.1, 0.3, 0.55), lineHeight: 1.2 });
  writeText('Anleitung: .de-Domain kaufen & mit Netlify verbinden', { font: fontBold, size: 18, color: rgb(0.2, 0.5, 0.7) });
  y -= 20;
  writeText('Version 1.0 - Dezember 2026', { size: 11, color: rgb(0.5, 0.5, 0.5) });
  writeText('Kostenlos erstellt fuer: ZM Handwerk & Montage, Berlin-Reinickendorf', { size: 11, color: rgb(0.5, 0.5, 0.5) });
  writeText('Telefon: +49 176 49622096 - E-Mail: zm.handwerk.montage.berlin@gmail.com', { size: 11, color: rgb(0.5, 0.5, 0.5) });

  page = addPage();

  // ===== INHALT =====
  heading('Inhaltsverzeichnis');
  writeText('1. Warum eine eigene .de-Domain?');
  writeText('2. Guenstige Registrare fuer .de-Domains (Vergleich)');
  writeText('3. Domain registrieren - Schritt fuer Schritt (am Beispiel Netcup)');
  writeText('4. Domain in Netlify einrichten (Custom Domain)');
  writeText('5. DNS-Eintraege beim Registrar setzen (A/AAAA/CNAME)');
  writeText('6. HTTPS & Weiterleitungen pruefen');
  writeText('7. Haufige Probleme & Loesungen');
  writeText('8. Checkliste zum Abhaken');
  writeText('9. Wichtige Links (klickbar in der digitalen Version)');

  page = addPage();

  heading('1. Warum eine eigene .de-Domain?');
  writeText('* Professioneller Auftritt: "zm-handwerk-montage.de" wirkt vertrauenswuerdiger als eine Subdomain.');
  writeText('* Bessere lokale SEO: Google bevorzugt Laender-Domains (.de) fuer lokale Suchanfragen in Deutschland.');
  writeText('* Markenschutz: Niemand anders kann den Namen registrieren.');
  writeText('* E-Mail-Adressen: info@zm-handwerk-montage.de, kontakt@... - wirkt seriöser als Gmail/GMX.');
  writeText('* Einmalige Kosten: ca. 5-10 Euro/Jahr, keine laufenden Zusatzkosten.');

  heading('2. Guenstige Registrare fuer .de-Domains (Stand 12/2026)');
  writeText('Alle unten genannten Anbieter erlauben freie DNS-Verwaltung (A, AAAA, CNAME, TXT) - Voraussetzung fuer Netlify.');
  writeText('', { size: 8 });
  
  const registrare = [
    ['Anbieter', 'Preis 1. Jahr', 'Regulaer/Jahr', 'Besonderheiten'],
    ['Netcup', 'ca. 1,90 Euro (Aktion)', 'ca. 5,88 Euro', 'Sehr beliebt, gutes Interface, DNSSEC, 2FA'],
    ['IONOS', 'ca. 1,00 Euro (Aktion)', 'ca. 8,00 Euro', 'Grosser Anbieter, Telefon-Support, oft Aktionen'],
    ['Porkbun', 'ca. 8,50 Euro', 'ca. 8,50 Euro', 'Transparent, keine Aktionen noetig, sehr gutes UI'],
    ['Namecheap', 'ca. 9,00 Euro', 'ca. 9,00 Euro', 'Int. Support, kostenlose Whois-Privacy'],
    ['Checkdomain', 'ca. 6,00 Euro', 'ca. 12,00 Euro', 'Deutscher Support, gute Verwaltung'],
    ['DomainFactory', 'ca. 5,00 Euro', 'ca. 12,00 Euro', 'Professionell, etwas teurer'],
    ['Strato', 'ca. 1,00 Euro (Aktion)', 'ca. 10,00 Euro', 'Sehr gross, oft Aktionen fuer Neukunden']
  ];

  for (let i = 0; i < registrare.length; i++) {
    const row = registrare[i];
    const isHeader = i === 0;
    writeText(row.join('  |  '), { 
      font: isHeader ? fontBold : fontMono, 
      size: 9, 
      color: isHeader ? rgb(0.1, 0.3, 0.55) : rgb(0.2, 0.2, 0.2),
      indent: 10 
    });
  }
  y -= 6;

  writeText('Tipp: Netcup (gutes Preis-Leistung, zuverlaessig) oder Porkbun (einfachstes Interface).', { font: fontBold, size: 10, color: rgb(0.1, 0.5, 0.2) });

  page = addPage();

  heading('3. Domain registrieren - Schritt fuer Schritt (Beispiel Netcup)');
  step(1, 'Account erstellen', 'Gehe auf netcup.de -> "Jetzt registrieren" -> E-Mail + Passwort -> Bestaetigung per E-Mail.');
  step(2, 'Domain pruefen', 'Suche "zm-handwerk-montage.de" -> Pruefen -> In den Warenkorb legen.');
  step(3, 'Bestellen', 'Warenkorb -> Weiter -> Zahlart waehlen (PayPal, SEPA, Kreditkarte) -> Kostenpflichtig bestellen.');
  step(4, 'Domain freischalten', 'Nach Zahlungseingang (meist Minuten) ist die Domain im Kundenmenue unter "Domains" sichtbar.');
  step(5, 'Nameserver pruefen', 'Standard sind oft Netcup-Nameserver. Wir aendern gleich die DNS-Records, nicht die Nameserver.');

  heading('4. Domain in Netlify einrichten (Custom Domain)');
  writeText('Voraussetzung: Deine Seite ist schon auf Netlify deployed (z. B. zm-handwerk.netlify.app).');
  step(1, 'Netlify Dashboard oeffnen', 'https://app.netlify.com -> Deine Site (zm-handwerk) anklicken.');
  step(2, 'Domain-Verwaltung', 'Reiter "Domain management" -> Button "Add custom domain".');
  step(3, 'Domain eingeben', 'Trage ein: zm-handwerk-montage.de -> "Verify" -> "Yes, add domain".');
  writeText('   Netlify prueft jetzt die DNS-Eintraege (noch nicht gesetzt -> Warnung, das ist normal).', { indent: 10, color: rgb(0.6, 0.4, 0) });
  step(4, 'www-Subdomain', 'Wieder "Add custom domain" -> www.zm-handwerk-montage.de -> Netlify leitet www automatisch auf die Hauptdomain weiter (oder umgekehrt, einstellbar).');
  step(5, 'HTTPS erzwingen', 'Nach erfolgreichem DNS-Check: "Force HTTPS" aktivieren (kostet nichts, Let\'s Encrypt).');

  page = addPage();

  heading('5. DNS-Eintraege beim Registrar setzen (Netcup-Beispiel)');
  writeText('WICHTIG: Aendere NICHT die Nameserver! Belasse sie beim Registrar (Netcup-Nameserver).');
  writeText('Wir setzen nur zwei Records: einen A-Record (fuer die Root-Domain) und einen CNAME (fuer www).', { font: fontBold, color: rgb(0.7, 0.2, 0.1) });
  y -= 4;

  writeText('Netlify zeigt dir die aktuellen IP-Adressen an (koennen sich selten aendern). Stand 12/2026:', { size: 10 });
  writeText('A-Record (Root @):  75.2.60.5  (Netlify Load Balancer IP)', { font: fontMono, size: 10, indent: 10 });
  writeText('AAAA-Record (optional):  2600:1f14:...  (Netlify IPv6, optional)', { font: fontMono, size: 10, indent: 10 });
  writeText('CNAME (www):      zm-handwerk.netlify.app  (deine Netlify-Subdomain)', { font: fontMono, size: 10, indent: 10 });
  y -= 6;

  step(1, 'Netcup CCP (Customer Control Panel) oeffnen', 'https://ccp.netcup.de -> Login -> "Domains" -> deine Domain anklicken.');
  step(2, 'DNS-Einstellungen', 'Reiter "DNS" -> "DNS-Eintraege verwalten".');
  step(3, 'A-Record setzen/aendern', 'Typ: A | Host: @ (oder leer) | Wert: 75.2.60.5 | TTL: 3600 (oder Standard) -> Speichern.');
  step(4, 'CNAME fuer www setzen', 'Typ: CNAME | Host: www | Wert: zm-handwerk.netlify.app. (mit Punkt am Ende!) | TTL: 3600 -> Speichern.');
  step(5, 'AAAA-Record (optional)', 'Typ: AAAA | Host: @ | Wert: (IPv6 aus Netlify-Dashboard) -> Speichern. Kann weggelassen werden.');
  step(6, 'Warten', 'DNS-Propagation dauert 5 Min - 24 Std. (meist < 30 Min). Netlify prueft automatisch.')

  heading('6. HTTPS & Weiterleitungen pruefen');
  writeText('Nach gruener Anzeige in Netlify ("DNS configuration valid"):');
  step(1, 'HTTPS testen', 'Oeffne https://zm-handwerk-montage.de -> Schloss-Symbol in Browserleiste -> Zertifikat: "Let\'s Encrypt" / "Netlify".');
  step(2, 'Weiterleitung www -> non-www (oder umgekehrt)', 'Teste http://www.zm-handwerk-montage.de -> muss auf https://zm-handwerk-montage.de leiten.');
  step(3, 'HTTP -> HTTPS', 'Teste http://zm-handwerk-montage.de -> muss auf https://... leiten (Force HTTPS in Netlify an).');
  step(4, 'Netlify-Subdomain weiter nutzen?', 'zm-handwerk.netlify.app funktioniert parallel weiter - kann als Backup dienen.')

  page = addPage();

  heading('7. Haufige Probleme & Loesungen');
  const problems = [
    ['Problem', 'Ursache', 'Loesung'],
    ['Netlify zeigt "DNS check failed"', 'DNS noch nicht propagiert oder falscher Wert', 'Warten 30 Min, pruefen mit dig oder https://dnschecker.org'],
    ['"CNAME target must be a subdomain"', 'CNAME auf Root (@) gesetzt - nicht erlaubt', 'CNAME nur fuer www nutzen, Root braucht A-Record'],
    ['Zertifikatsfehler im Browser', 'HTTPS erzwungen, aber DNS noch nicht gueltig', 'Force HTTPS erst NACH gruenem DNS-Check aktivieren'],
    ['www funktioniert, Root nicht', 'A-Record fehlt oder falsche IP', 'A-Record auf 75.2.60.5 setzen (Netlify Dashboard pruefen)'],
    ['E-Mail geht nicht mehr', 'MX-Records geloescht/ueberschrieben', 'MX-Records fuer E-Mail separat beim Registrar einrichten (z. B. Google Workspace, Netcup Mail)']
  ];
  for (let i = 0; i < problems.length; i++) {
    const row = problems[i];
    const isHeader = i === 0;
    writeText(row.join('  |  '), { font: isHeader ? fontBold : font, size: 9, color: isHeader ? rgb(0.1, 0.3, 0.55) : rgb(0.2, 0.2, 0.2), indent: 10 });
  }

  heading('8. Checkliste zum Abhaken');
  const checklist = [
    '[ ]  .de-Domain registriert (z. B. Netcup, IONOS, Porkbun)',
    '[ ]  Netlify Site laeuft (zm-handwerk.netlify.app erreichbar)',
    '[ ]  Custom Domain in Netlify hinzugefuegt (zm-handwerk-montage.de + www)',
    '[ ]  A-Record @ -> 75.2.60.5 beim Registrar gesetzt',
    '[ ]  CNAME www -> zm-handwerk.netlify.app. beim Registrar gesetzt',
    '[ ]  (Optional) AAAA-Record fuer IPv6 gesetzt',
    '[ ]  Netlify zeigt "DNS configuration valid" (gruen)',
    '[ ]  Force HTTPS in Netlify aktiviert',
    '[ ]  https://zm-handwerk-montage.de oeffnet korrekt (Schloss-Symbol)',
    '[ ]  http://www.zm-handwerk-montage.de leitet auf https://zm-handwerk-montage.de',
    '[ ]  E-Mail-Adressen eingerichtet (info@..., kontakt@...)',
    '[ ]  Google Search Console: neue Domain als Property hinzufuegen',
    '[ ]  Bing Webmaster Tools: neue Domain hinzufuegen',
    '[ ]  Google Business Profil: Website-URL aktualisieren'
  ];
  for (const item of checklist) {
    writeText(item, { size: 11, indent: 10 });
  }

  page = addPage();

  heading('9. Wichtige Links (klickbar in der digitalen PDF-Version)');
  const links = [
    ['Netlify Dashboard', 'https://app.netlify.com'],
    ['Netlify Custom Domain Docs', 'https://docs.netlify.com/domains-https/custom-domains/'],
    ['Netcup CCP (DNS verwalten)', 'https://ccp.netcup.de'],
    ['IONOS Domain-Verwaltung', 'https://www.ionos.de/meine-produkte'],
    ['Porkbun Dashboard', 'https://porkbun.com/account/domains'],
    ['Namecheap Domain List', 'https://ap.www.namecheap.com/domains/list/'],
    ['DNS Propagation pruefen', 'https://dnschecker.org/#A/zm-handwerk-montage.de'],
    ['SSL/TLS Test (Qualys)', 'https://www.ssllabs.com/ssltest/analyze.html?d=zm-handwerk-montage.de'],
    ['Google Search Console', 'https://search.google.com/search-console'],
    ['Bing Webmaster Tools', 'https://www.bing.com/webmasters'],
    ['Google Business Profil', 'https://www.google.com/business/'],
    ['Netlify IP-Adressen (aktuell)', 'https://docs.netlify.com/domains-https/custom-domains/#netlify-load-balancer-ip-addresses'],
    ['Let\'s Encrypt Status', 'https://letsencrypt.org/status/'],
    ['DE-NIC WHOIS (Domain pruefen)', 'https://www.denic.de/de/whois/']
  ];
  for (const [name, url] of links) {
    link(name, url);
  }

  y -= 20;
  writeText('--- Ende der Anleitung ---', { font: fontBold, size: 12, color: rgb(0.5, 0.5, 0.5) });
  writeText('Bei Fragen: +49 176 49622096 - zm.handwerk.montage.berlin@gmail.com', { size: 10, color: rgb(0.6, 0.6, 0.6) });

  // Save
  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync(path.join(__dirname, 'DE-DOMAIN-ANLEITUNG.pdf'), pdfBytes);
  console.log('PDF erstellt: DE-DOMAIN-ANLEITUNG.pdf');
}

createGuide().catch(console.error);