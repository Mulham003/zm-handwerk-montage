// Erzeugt statische Rechtsseiten: /impressum/ und /datenschutz/
// Warum statisch? GitHub Pages liefert SPA-Routen mit HTTP 404 aus (nur der Inhalt
// kommt aus 404.html). Für Pflichtseiten sind echte 200-Antworten nötig.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const BASE = "https://zm-handwerk-und-montage.de";
const PHONE = "+49 176 49622096";
const PHONE_HREF = "tel:+4917649622096";
const EMAIL = "zm.handwerk.montage.berlin@gmail.com";
const ADDRESS = "Märkische Zeile, 13439 Berlin";
const STAND = "Dezember 2026";

const CSS = `
@font-face{font-family:'Inter';src:url('/fonts/Inter-400.woff2') format('woff2');font-weight:400;font-display:swap}
@font-face{font-family:'Inter';src:url('/fonts/Inter-500.woff2') format('woff2');font-weight:500;font-display:swap}
@font-face{font-family:'Inter';src:url('/fonts/Inter-600.woff2') format('woff2');font-weight:500 700;font-display:swap}
@font-face{font-family:'Playfair Display';src:url('/fonts/Playfair-Display-600.woff2') format('woff2');font-weight:600;font-display:swap}
@font-face{font-family:'Playfair Display';src:url('/fonts/Playfair-Display-700.woff2') format('woff2');font-weight:700;font-display:swap}
*{box-sizing:border-box;margin:0;padding:0}
:root{--bg:#faf9f7;--fg:#1a1a1a;--muted:#6b6b6b;--primary:#c9a44c;--primary-dark:#b8933a;--card:#fff;--border:#e8e4dc;--radius:12px}
@media(prefers-color-scheme:dark){:root{--bg:#121110;--fg:#f5f5f5;--muted:#a8a8a8;--primary:#d4b85c;--primary-dark:#c9a44c;--card:#1c1b19;--border:#2a2825}}
body{font-family:'Inter',system-ui,sans-serif;background:var(--bg);color:var(--fg);line-height:1.7}
header{background:var(--card);border-bottom:1px solid var(--border);position:sticky;top:0;z-index:100}
.nav{max-width:1100px;margin:0 auto;padding:1rem;display:flex;justify-content:space-between;align-items:center;gap:1rem}
.logo{font-family:'Playfair Display',serif;font-weight:700;font-size:1.25rem;color:var(--fg);text-decoration:none}
.logo span{color:var(--primary)}
nav a{color:var(--muted);text-decoration:none;font-size:.9rem;font-weight:500;margin-left:1.5rem;transition:color .2s}
nav a:hover,nav a:focus{color:var(--primary)}
.cta-btn{background:var(--primary);color:#121110;padding:.6rem 1.2rem;border-radius:999px;font-weight:600;font-size:.875rem;text-decoration:none}
.cta-btn:hover{background:var(--primary-dark)}
main{max-width:820px;margin:0 auto;padding:3rem 1rem 4rem}
.crumbs{font-size:.8rem;color:var(--muted);margin-bottom:1.5rem}
.crumbs a{color:var(--muted);text-decoration:none}
.crumbs a:hover{color:var(--primary)}
h1{font-family:'Playfair Display',serif;font-size:clamp(2rem,5vw,2.75rem);font-weight:700;line-height:1.15;margin-bottom:.5rem}
.sub{color:var(--muted);font-size:.95rem;margin-bottom:2.5rem;padding-bottom:2rem;border-bottom:1px solid var(--border)}
h2{font-family:'Playfair Display',serif;font-size:1.25rem;font-weight:600;margin:2.25rem 0 .75rem;color:var(--fg)}
h3{font-size:1rem;font-weight:600;margin:1.5rem 0 .5rem;color:var(--fg)}
p,li{color:var(--muted);margin-bottom:.9rem}
strong{color:var(--fg)}
a{color:var(--primary);text-decoration:underline;text-underline-offset:2px}
a:hover{color:var(--primary-dark)}
ul{padding-left:1.25rem;margin-bottom:1rem}
li{margin-bottom:.4rem}
.card{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:1.25rem 1.5rem;margin:1rem 0}
.stand{font-size:.8rem;color:var(--muted);margin-top:2.5rem;padding-top:1.5rem;border-top:1px solid var(--border)}
footer{background:var(--card);border-top:1px solid var(--border);padding:2rem 1rem;text-align:center;color:var(--muted);font-size:.875rem}
footer a{color:var(--muted);text-decoration:none}
footer a:hover{color:var(--primary)}
@media(max-width:640px){nav{display:none}}
`;

function shell({ slug, title, description, heading, sub, body }) {
  const url = `${BASE}/${slug}/`;
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startseite", item: `${BASE}/` },
      { "@type": "ListItem", position: 2, name: heading, item: url }
    ]
  };
  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <meta name="robots" content="index,follow" />
  <link rel="icon" type="image/jpeg" href="/logo.jpg" />
  <link rel="canonical" href="${url}" />
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${url}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${BASE}/logo.jpg" />
  <meta property="og:site_name" content="ZM Handwerk & Montage" />
  <script type="application/ld+json">${JSON.stringify(breadcrumb, null, 2)}</script>
  <style>${CSS}</style>
</head>
<body>
  <header>
    <div class="nav">
      <a href="/" class="logo">ZM <span>Handwerk &amp; Montage</span></a>
      <nav>
        <a href="/#leistungen">Leistungen</a>
        <a href="/#preise">Preise</a>
        <a href="/#rechner">Preisrechner</a>
        <a href="/#termin">Termin buchen</a>
        <a href="${PHONE_HREF}" class="cta-btn">${PHONE}</a>
      </nav>
    </div>
  </header>
  <main id="main">
    <p class="crumbs"><a href="/">Startseite</a> › ${heading}</p>
    <h1>${heading}</h1>
    <p class="sub">${sub}</p>
${body}
    <p class="stand">Stand: ${STAND}</p>
  </main>
  <footer>
    <p>ZM – Handwerk &amp; Montage • ${ADDRESS} • ${PHONE} • ${EMAIL}</p>
    <p style="margin-top:.5rem">
      <a href="/impressum/">Impressum</a> ·
      <a href="/datenschutz/">Datenschutz</a> ·
      <a href="/#leistungen">Leistungen</a> ·
      <a href="/">Startseite</a>
    </p>
    <p style="margin-top:.5rem">© ${new Date().getFullYear()} ZM Handwerk &amp; Montage. Alle Rechte vorbehalten.</p>
  </footer>
</body>
</html>`;
}

const impressum = shell({
  slug: "impressum",
  title: "Impressum | ZM Handwerk & Montage Berlin",
  description: `Impressum von ZM Handwerk & Montage, Zakaria Maat, ${ADDRESS}. Kontakt, Umsatzsteuerhinweis und rechtliche Angaben.`,
  heading: "Impressum",
  sub: "Angaben gemäß § 5 Digitale-Dienste-Gesetz (DDG)",
  body: `
    <h2>Anbieter</h2>
    <div class="card">
      <p><strong>Zakaria Maat</strong><br />
      ZM – Handwerk &amp; Montage<br />
      Märkische Zeile<br />
      13439 Berlin<br />
      Deutschland</p>
    </div>

    <h2>Kontakt</h2>
    <p>Telefon: <a href="${PHONE_HREF}">${PHONE}</a><br />
    E-Mail: <a href="mailto:${EMAIL}">${EMAIL}</a><br />
    Erreichbarkeit: Montag bis Sonntag, 08:00–18:00 Uhr</p>

    <h2>Unternehmensangaben</h2>
    <p>Inhaber: Zakaria Maat (Einzelunternehmen)<br />
    Tätigkeit: Handwerk, Montage, Elektro- und Hausmeisterservice in Berlin</p>

    <h2>Umsatzsteuer</h2>
    <p>Kleinunternehmer im Sinne von § 19 Umsatzsteuergesetz (UStG). Es wird keine Umsatzsteuer berechnet und daher keine Umsatzsteuer-Identifikationsnummer ausgewiesen.</p>

    <h2>Verantwortlich für den Inhalt</h2>
    <p>Verantwortlich im Sinne von § 18 Abs. 2 Medienstaatsvertrag (MStV): Zakaria Maat, Anschrift wie oben.</p>

    <h2>Verbraucherstreitbeilegung</h2>
    <p>Wir sind nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>

    <h2>Haftung für Inhalte</h2>
    <p>Als Diensteanbieter sind wir gemäß § 7 Abs. 1 DDG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 DDG sind wir als Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen. Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben hiervon unberührt. Eine diesbezügliche Haftung ist jedoch erst ab dem Zeitpunkt der Kenntnis einer konkreten Rechtsverletzung möglich. Bei Bekanntwerden von entsprechenden Rechtsverletzungen entfernen wir diese Inhalte unverzüglich.</p>

    <h2>Haftung für Links</h2>
    <p>Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss haben. Deshalb können wir für diese fremden Inhalte auch keine Gewähr übernehmen. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber der Seiten verantwortlich. Die verlinkten Seiten wurden zum Zeitpunkt der Verlinkung auf mögliche Rechtsverstöße überprüft; rechtswidrige Inhalte waren zum Zeitpunkt der Verlinkung nicht erkennbar. Eine permanente inhaltliche Kontrolle der verlinkten Seiten ist jedoch ohne konkrete Anhaltspunkte einer Rechtsverletzung nicht zumutbar. Bei Bekanntwerden von Rechtsverletzungen entfernen wir derartige Links unverzüglich.</p>

    <h2>Urheberrecht</h2>
    <p>Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen dem deutschen Urheberrecht. Beiträge Dritter sind als solche gekennzeichnet. Die Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung außerhalb der Grenzen des Urheberrechts bedürfen der schriftlichen Zustimmung des jeweiligen Autors bzw. Erstellers. Downloads und Kopien dieser Seite sind nur für den privaten, nicht kommerziellen Gebrauch gestattet.</p>
    <p>Logo, Fotos und Texte dieser Website wurden vom Betreiber selbst erstellt bzw. in Auftrag gegeben. Kundenbewertungen stammen aus dem Profil bei MyHammer und sind als solche gekennzeichnet.</p>

    <h2>Hinweis zu Preisen</h2>
    <p>Alle auf dieser Website genannten Preise sind Endpreise in Euro. Umsatzsteuer fällt gemäß § 19 UStG nicht an. Richtpreise sind Orientierungswerte – der verbindliche Preis ergibt sich aus der Anfrage bzw. dem Angebot vor Ort.</p>`
});

const datenschutz = shell({
  slug: "datenschutz",
  title: "Datenschutzerklärung | ZM Handwerk & Montage Berlin",
  description: "Datenschutzerklärung von ZM Handwerk & Montage Berlin: Hosting, Google Fonts, Kontaktaufnahme, lokale Speicherung, Ihre Rechte nach DSGVO.",
  heading: "Datenschutzerklärung",
  sub: "Informationen zur Verarbeitung personenbezogener Daten nach Art. 13 und 14 DSGVO",
  body: `
    <h2>1. Verantwortlicher</h2>
    <p>Verantwortlich für die Datenverarbeitung auf dieser Website ist:<br />
    <strong>Zakaria Maat</strong> – ZM – Handwerk &amp; Montage<br />
    Märkische Zeile, 13439 Berlin, Deutschland<br />
    Telefon: <a href="${PHONE_HREF}">${PHONE}</a><br />
    E-Mail: <a href="mailto:${EMAIL}">${EMAIL}</a></p>
    <p>Ein Datenschutzbeauftragter ist gesetzlich nicht erforderlich und daher nicht bestellt.</p>

    <h2>2. Grundsätze</h2>
    <p>Wir verarbeiten personenbezogene Daten nur, soweit dies für die Bereitstellung einer funktionsfähigen Website und unserer Leistungen erforderlich ist. Diese Website ist bewusst datensparsam aufgebaut: Es gibt kein Nutzerkonto für Besucher, keine Werbenetzwerke, keine Analyse- oder Tracking-Dienste und keine Cookies zu Marketingzwecken.</p>

    <h2>3. Hosting (GitHub Pages)</h2>
    <p>Diese Website wird bei GitHub Pages gehostet, einem Dienst der GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA (Teil der Microsoft Corporation).</p>
    <p>Beim Aufruf der Seiten verarbeitet GitHub technisch notwendige Verbindungsdaten. Dazu können insbesondere die IP-Adresse, Datum und Uhrzeit des Zugriffs, die aufgerufene Datei, die übertragene Datenmenge, Browsertyp und Betriebssystem sowie die zuvor besuchte Seite gehören. Diese Verarbeitung ist erforderlich, um die Website auszuliefern und Angriffe abzuwehren. Rechtsgrundlage ist unser berechtigtes Interesse an einem sicheren und stabilen Betrieb gemäß Art. 6 Abs. 1 lit. f DSGVO.</p>
    <p>GitHub kann Daten in die USA übermitteln. Die Übermittlung stützt sich auf die Standardvertragsklauseln der EU-Kommission bzw. auf eine Zertifizierung nach dem EU-US Data Privacy Framework. Weitere Informationen: <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von GitHub</a>.</p>
    <p>Die Namensauflösung der Domain erfolgt über den DNS-Dienst von Netlify, Inc., 512 2nd Street, San Francisco, CA 94107, USA. Dabei werden die Abfragen der aufrufenden Geräte verarbeitet, damit die Domain zur Website führt (Art. 6 Abs. 1 lit. f DSGVO).</p>

    <h2>4. Schriftarten von Google Fonts</h2>
    <p>Zur einheitlichen Darstellung der Typografie werden Schriftarten von Google Fonts geladen, einem Dienst der Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland.</p>
    <p>Beim Laden der Schriften baut Ihr Browser eine Verbindung zu Servern von Google auf. Dabei wird unter anderem Ihre IP-Adresse an Google übermittelt; ob Sie diese Website besuchen, kann Google demnach technisch nachvollziehen. Rechtsgrundlage ist unser berechtigtes Interesse an einer ansprechenden und einheitlichen Darstellung gemäß Art. 6 Abs. 1 lit. f DSGVO.</p>
    <p>Wenn Sie diese Datenübertragung vermeiden möchten, können Sie in Ihrem Browser das Laden externer Schriftarten blockieren oder eine Browser-Erweiterung nutzen. Die Seite bleibt dabei lesbar, wird aber mit einer Ersatzschrift angezeigt. Weitere Informationen: <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von Google</a>.</p>

    <h2>5. Cookies und Reichweitenmessung</h2>
    <p>Diese Website setzt keine Cookies zu Analyse-, Marketing- oder Profilbildungszwecken ein. Es werden keine Dienste wie Google Analytics, Meta-Pixel oder vergleichbare Werkzeuge geladen. Aus diesem Grund gibt es auch kein Cookie-Banner.</p>

    <h2>6. Kontaktaufnahme</h2>
    <p>Wenn Sie uns anrufen, eine E-Mail schreiben oder uns über einen Messenger kontaktieren, verarbeiten wir die von Ihnen mitgeteilten Daten (Name, Kontaktdaten, Inhalt der Anfrage, Adresse und Terminwünsche), um Ihre Anfrage zu beantworten und einen Auftrag vorzubereiten oder durchzuführen.</p>
    <p>Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (vorvertragliche Maßnahmen und Vertragserfüllung) sowie Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der Beantwortung Ihrer Anfrage). Gesetzliche Aufbewahrungsfristen für Geschäftskorrespondenz (§ 147 AO, § 257 HGB) bleiben unberührt; danach löschen wir die Daten.</p>
    <p>Bitte beachten Sie, dass bei Kontakt über WhatsApp oder soziale Netzwerke die jeweiligen Anbieter eigene Daten verarbeiten. Nutzen Sie für vertrauliche Angaben lieber Telefon oder E-Mail.</p>

    <h2>7. Terminanfrage, Preisrechner und Admin-Bereich</h2>
    <p>Diese Website arbeitet ohne Server für Formulardaten. Ihre Eingaben im Preisrechner, in der Terminanfrage und im passwortgeschützten Admin-Bereich werden ausschließlich lokal in Ihrem Browser gespeichert (sogenannter localStorage, Schlüssel mit dem Präfix „zmhw_“). Es findet dabei keine Übertragung dieser Inhalte an uns oder an Dritte statt.</p>
    <p>Erst wenn Sie nach dem Absenden der Terminanfrage den angebotenen E-Mail-Link verwenden, wird die Anfrage über Ihr E-Mail-Programm an uns gesendet. Ab diesem Zeitpunkt gilt Abschnitt 6.</p>
    <p>Sie können die lokal gespeicherten Daten jederzeit selbst löschen, indem Sie in Ihrem Browser die Websitedaten bzw. den Speicher für diese Seite entfernen. Die Daten sind dann unwiderruflich weg. Ein Zugriff von anderen Geräten ist nicht möglich.</p>

    <h2>8. Verschlüsselung</h2>
    <p>Diese Website wird ausschließlich über eine verschlüsselte HTTPS-Verbindung ausgeliefert. Daten, die Sie über die Seite übermitteln, können von Dritten daher nicht ohne weiteres mitgelesen werden.</p>

    <h2>9. Ihre Rechte</h2>
    <p>Ihnen stehen gegenüber uns folgende Rechte hinsichtlich Ihrer personenbezogenen Daten zu:</p>
    <ul>
      <li>Recht auf Auskunft (Art. 15 DSGVO)</li>
      <li>Recht auf Berichtigung (Art. 16 DSGVO)</li>
      <li>Recht auf Löschung (Art. 17 DSGVO)</li>
      <li>Recht auf Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
      <li>Recht auf Datenübertragbarkeit (Art. 20 DSGVO)</li>
      <li>Widerspruchsrecht gegen Verarbeitungen auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO (Art. 21 DSGVO)</li>
    </ul>
    <p>Eine erteilte Einwilligung können Sie jederzeit mit Wirkung für die Zukunft widerrufen. Wenden Sie sich dafür an die oben genannten Kontaktdaten.</p>

    <h2>10. Beschwerderecht</h2>
    <p>Sie haben das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren. Für uns zuständig ist:<br />
    Berliner Beauftragte für Datenschutz und Informationsfreiheit<br />
    Alt-Moabit 59–61, 10555 Berlin<br />
    <a href="https://www.datenschutz-berlin.de" target="_blank" rel="noopener noreferrer">www.datenschutz-berlin.de</a></p>

    <h2>11. Aktualität</h2>
    <p>Diese Datenschutzerklärung wird angepasst, sobald sich die eingesetzten Dienste oder die rechtlichen Rahmenbedingungen ändern. Es gilt die jeweils auf dieser Seite veröffentlichte Fassung.</p>`
});

for (const page of [
  { slug: "impressum", html: impressum },
  { slug: "datenschutz", html: datenschutz }
]) {
  const dir = join("public", page.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), page.html, "utf8");
  console.log(`✅ public/${page.slug}/index.html`);
}
