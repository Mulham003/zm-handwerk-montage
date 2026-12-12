// Erzeugt die druckfertigen Flyer-Vorlagen (A5 zweiseitig) als HTML.
// Danach mit Edge/Chrome headless nach PDF/JPG wandeln (make-flyer.ps1).
//
//   node build-flyer.mjs          (aus diesem Ordner)
//   npm run flyer                 (aus Website_offiziell, macht alles)
//
// Ausgabe (HTML hier im quellen-Ordner, PDF/JPG eine Ebene höher):
//   flyer-a5.html / flyer-a5-druck.html / flyer-a4.html
//   bild-front.html / bild-back.html (Bildexport 300 dpi)
//   preview-*.html (Kontrollansichten im Browser)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = here;
const root = join(here, "..", "..", "Website_offiziell");
const b64 = (p) => readFileSync(p).toString("base64");

const LOGO = `data:image/png;base64,${b64(join(root, "public/logo.png"))}`;
const QR = `data:image/png;base64,${b64(join(here, "assets/qr.png"))}`;

// ---------------------------------------------------------------- Inhalte
const BRAND = {
  name: "ZM – Handwerk & Montage",
  claim: "Handwerk mit Präzision & fairem Preis.",
  location: "Berlin-Reinickendorf",
  phone: "0176 496 22 096",
  phoneRaw: "+4917649622096",
  mail: "zakariamaat67@gmail.com",
  web: "zm-handwerk-und-montage.de"
};

const TEASER = [
  ["Montage & Möbelaufbau", "70 € je Stunde"],
  ["Hausmeister-Service", "60 € je Stunde"],
  ["Elektro & Geräteservice", "85 € je Stunde"],
  ["Küchenmontage", "200 € je lfm"],
  ["Maler & Spachtelarbeiten", "60 € je Stunde"],
  ["Sanitär & Klempnerarbeiten", "auf Anfrage"]
];

const GROUPS = [
  {
    title: "Montage & Hausmeister",
    rows: [
      ["Möbelaufbau, Regale, TV-Halter, Deko", "70 €/h"],
      ["Hausmeister & Kleinreparaturen", "60 €/h"],
      ["Besichtigung / Kostenvoranschlag vor Ort", "50 €"]
    ]
  },
  {
    title: "Küche & Arbeitsplatten",
    rows: [
      ["Küchenmontage – alle Küchen", "200 €/lfm"],
      ["Anschlusspaket Wasser + Elektro", "100 €"],
      ["Arbeitsplatte montieren", "ab 80 €/lfm"],
      ["Altküche abbauen + entsorgen", "ab 120 €/lfm"]
    ]
  },
  {
    title: "Elektro & Geräte",
    rows: [
      ["Elektroarbeiten durch Elektrofachkraft", "85 €/h"],
      ["Herd, Waschmaschine, Spüler anschließen", "ab 80 €"],
      ["Alarm- & Sicherheitstechnik", "105 €/h"]
    ]
  },
  {
    title: "Maler, Sanitär & Boden",
    rows: [
      ["Maler- & Spachtelarbeiten, Raufaser", "60 €/h"],
      ["Sanitär-Kleinreparaturen, Armaturen, WC", "auf Anfrage"],
      ["Bodenbelag aufnehmen", "ab 8 €/m²"]
    ]
  }
];

// ---------------------------------------------------------------- Bausteine
const mark = (cls = "mark") => `<img class="${cls}" src="${LOGO}" alt="">`;

const teaserRows = TEASER.map(
  ([name, price], i) => `
      <div class="teaser">
        <div class="teaser-num">0${i + 1}</div>
        <div class="teaser-body">
          <div class="teaser-name">${name}</div>
          <div class="teaser-price">${price}</div>
        </div>
      </div>`
).join("");

const priceGroups = GROUPS.map(
  (g) => `
    <section class="group">
      <h3>${g.title}</h3>
      ${g.rows
        .map(
          ([label, price]) => `
        <div class="row">
          <span class="row-label">${label}</span>
          <span class="dots"></span>
          <span class="row-price">${price}</span>
        </div>`
        )
        .join("")}
    </section>`
).join("");

const front = `
<div class="page front"><div class="inner">
  <div class="topbar"></div>

  <header class="head">
    ${mark()}
    <div class="wordmark">
      <div class="wm-zm">ZM</div>
      <div class="wm-sub">Handwerk &amp; Montage</div>
    </div>
  </header>

  <h1>Handwerk mit<br><em>Präzision</em><br>&amp; fairem Preis.</h1>

  <p class="lead">Montage · Elektro &amp; Geräteservice<br>Hausmeister · Küchen · Sanitär · Maler</p>

  <div class="hair"></div>

  <div class="teasers">${teaserRows}</div>

  <div class="claims">
    <div class="claims-rule"></div>
    <div class="claims-row">Elektroarbeiten durch Elektrofachkraft</div>
    <div class="claims-row tight">Festpreis vorab &nbsp;·&nbsp; Termine meist kurzfristig</div>
  </div>

  <div class="band">
    <div class="band-kicker">Termin in 2 Minuten geklärt</div>
    <div class="band-phone">${BRAND.phone}</div>
    <div class="band-line"></div>
    <div class="band-sub">Mo–Sa nach Absprache &nbsp;·&nbsp; Anfahrt in Berlin kostenlos</div>
    <div class="band-web">${BRAND.web}</div>
    <div class="band-qr">
      <img src="${QR}" alt="QR-Code zur Website">
      <div class="band-qr-note">Scannen</div>
    </div>
  </div>
</div></div>`;

const back = `
<div class="page back"><div class="inner">
  <div class="topbar thin"></div>

  <header class="head small">
    ${mark("mark sm")}
    <div class="wordmark">
      <div class="wm-zm sm">ZM</div>
      <div class="wm-sub">Handwerk &amp; Montage</div>
    </div>
    <div class="head-right">
      <div class="head-right-k">Preisliste</div>
      <div class="head-right-v">Stand 12/2026</div>
    </div>
  </header>

  <h2>Transparente Tarife – <em>ohne Kleingedrucktes.</em></h2>
  <p class="back-lead">Endpreise, keine Umsatzsteuer gemäß § 19 UStG. Mindestbuchung 1 Stunde, danach je angefangene 15 Minuten. Material nach Verbrauch.</p>

  <div class="pricelist">${priceGroups}</div>

  <div class="back-note">
    <span>Anfahrt in Berlin kostenlos</span><i>·</i><span>Eilauftrag +20 %</span><i>·</i><span>Termine meist kurzfristig</span>
  </div>

  <div class="contact">
    <div class="contact-left">
      <div class="contact-kicker">Kontakt</div>
      <div class="contact-phone">${BRAND.phone}</div>
      <div class="contact-line">${BRAND.mail}</div>
      <div class="contact-line">${BRAND.location}</div>
      <div class="contact-line strong">${BRAND.web}</div>
    </div>
    <div class="contact-qr">
      <img src="${QR}" alt="QR-Code zur Website">
      <div class="qr-note">Website<br>scannen</div>
    </div>
  </div>

  <div class="fineprint">
    ZM – Handwerk &amp; Montage &nbsp;·&nbsp; ${BRAND.location} &nbsp;·&nbsp; ${BRAND.phoneRaw} &nbsp;·&nbsp; ${BRAND.web}
  </div>
</div></div>`;

// ---------------------------------------------------------------- CSS
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Inter:wght@300;400;500;600&display=swap');

:root{
  --cream:#F7F3EA;
  --cream-2:#FBF8F1;
  --ink:#29231E;
  --ink-soft:#4A4038;
  --gold:#C59E2B;
  --brass:#C8A36F;
  --line:#DCD1BC;
  --muted:#7C6E5F;
}

*{margin:0;padding:0;box-sizing:border-box}
html,body{
  -webkit-print-color-adjust:exact;
  print-color-adjust:exact;
  font-family:'Inter',system-ui,-apple-system,sans-serif;
  color:var(--ink);
  background:#fff;
}
img{display:block}

/* ---------- Seite ---------- */
.page{
  --bleed:0mm;
  width:148mm;height:210mm;position:relative;overflow:hidden;
  background:var(--cream);
  page-break-after:always;break-after:page;
}
.page.bleed{--bleed:3mm;width:154mm;height:216mm}
.inner{position:absolute;inset:var(--bleed)}
.page:last-child{page-break-after:auto;break-after:auto}

.topbar{
  position:absolute;left:calc(-1 * var(--bleed));right:calc(-1 * var(--bleed));
  top:calc(-1 * var(--bleed));
  height:calc(3.2mm + var(--bleed));background:var(--gold);
}
.topbar.thin{height:calc(2.2mm + var(--bleed))}

/* ---------- Kopf ---------- */
.head{
  position:absolute;left:12mm;top:12mm;right:12mm;
  display:flex;align-items:center;gap:4mm;
}
.mark{
  width:19mm;height:19mm;border-radius:50%;
  border:0.5mm solid var(--gold);object-fit:cover;
  background:#fff;
}
.mark.sm{width:11mm;height:11mm;border-width:0.35mm}

.wordmark .wm-zm{
  font-family:'Playfair Display',Georgia,serif;font-size:19pt;line-height:0.9;
  letter-spacing:0.02em;
}
.wordmark .wm-zm.sm{font-size:12pt}
.wm-sub{
  font-size:6.4pt;letter-spacing:0.28em;text-transform:uppercase;
  color:var(--gold);font-weight:600;margin-top:1.4mm;
}

/* ---------- Vorderseite ---------- */
h1{
  position:absolute;left:12mm;right:12mm;top:37mm;
  font-family:'Playfair Display',Georgia,serif;
  font-weight:600;font-size:35pt;line-height:1.08;letter-spacing:-0.015em;
}
h1 em{font-style:italic;color:var(--gold)}

.lead{
  position:absolute;left:12mm;right:12mm;top:87mm;
  font-size:9.6pt;line-height:1.55;color:var(--ink-soft);font-weight:400;
  letter-spacing:0.01em;
}

.hair{
  position:absolute;left:12mm;right:12mm;top:101mm;height:0.25mm;background:var(--line);
}

.teasers{
  position:absolute;left:12mm;right:12mm;top:105mm;
  display:grid;grid-template-columns:1fr 1fr;column-gap:7mm;row-gap:3.8mm;
}
.teaser{display:flex;gap:2.6mm;align-items:flex-start}
.teaser-num{
  font-family:'Playfair Display',Georgia,serif;font-size:9.5pt;color:var(--brass);
  padding-top:0.4mm;min-width:5.4mm;
}
.teaser-name{font-size:10.4pt;font-weight:600;line-height:1.2;letter-spacing:-0.01em}
.teaser-price{font-size:8.6pt;color:var(--muted);margin-top:0.8mm;letter-spacing:0.01em}

.claims{
  position:absolute;left:12mm;right:12mm;top:141mm;text-align:center;
}
.claims-rule{width:12mm;height:0.3mm;background:var(--gold);margin:0 auto 4.2mm}
.claims-row{
  font-size:7.6pt;letter-spacing:0.14em;text-transform:uppercase;
  color:var(--ink-soft);font-weight:500;line-height:1.45;
}
.claims-row.tight{margin-top:1.4mm;color:var(--muted);font-weight:400}

/* ---------- Kontaktband ---------- */
.band{
  position:absolute;left:calc(-1 * var(--bleed));right:calc(-1 * var(--bleed));
  bottom:calc(-1 * var(--bleed));
  height:calc(51mm + var(--bleed));background:var(--ink);color:var(--cream);
  padding:7mm 12mm 6mm;text-align:center;
}
.band-kicker{
  font-size:7.2pt;letter-spacing:0.28em;text-transform:uppercase;
  color:var(--brass);font-weight:600;
}
.band-phone{
  font-family:'Playfair Display',Georgia,serif;
  font-size:31pt;line-height:1;margin-top:3mm;letter-spacing:0.005em;
}
.band-line{width:14mm;height:0.35mm;background:var(--gold);margin:3.6mm auto 0}
.band-sub{font-size:7.8pt;color:#E4DACA;margin-top:3mm;letter-spacing:0.02em}
.band-web{
  font-size:7.8pt;letter-spacing:0.16em;text-transform:uppercase;
  color:var(--brass);margin-top:2.2mm;font-weight:600;
}
.band-qr{position:absolute;right:11mm;bottom:9mm;text-align:center}
.band-qr img{
  width:17mm;height:17mm;background:#fff;padding:1mm;border-radius:0.5mm;
}
.band-qr-note{
  font-size:5.2pt;letter-spacing:0.18em;text-transform:uppercase;
  color:var(--brass);margin-top:1.2mm;
}

/* ---------- Rückseite ---------- */
.head.small{top:11mm}
.head-right{margin-left:auto;text-align:right}
.head-right-k{
  font-size:8pt;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;
}
.head-right-v{font-size:6.2pt;color:var(--muted);letter-spacing:0.12em;margin-top:0.8mm}

h2{
  position:absolute;left:12mm;right:12mm;top:26mm;
  font-family:'Playfair Display',Georgia,serif;font-weight:600;
  font-size:17.5pt;line-height:1.18;letter-spacing:-0.015em;
}
h2 em{font-style:italic;color:var(--gold)}
.back-lead{
  position:absolute;left:12mm;right:12mm;top:42.4mm;
  font-size:7.4pt;line-height:1.5;color:var(--muted);
}

.pricelist{
  position:absolute;left:12mm;right:12mm;top:52.8mm;
}
.group{margin-bottom:2.2mm}
.group h3{
  font-size:7pt;letter-spacing:0.22em;text-transform:uppercase;
  color:var(--gold);font-weight:600;margin-bottom:1mm;
  padding-bottom:0.55mm;border-bottom:0.25mm solid var(--line);
}
.row{display:flex;align-items:baseline;gap:1.6mm;padding:0.3mm 0}
.row-label{font-size:8.8pt;line-height:1.18}
.dots{flex:1;border-bottom:0.25mm dotted var(--line);transform:translateY(-0.8mm)}
.row-price{
  font-size:9pt;font-weight:600;white-space:nowrap;letter-spacing:0.01em;
  font-variant-numeric:tabular-nums;
}

.contact{
  position:absolute;left:calc(-1 * var(--bleed));right:calc(-1 * var(--bleed));
  bottom:calc(-1 * var(--bleed));
  height:calc(54mm + var(--bleed));
  background:var(--ink);color:var(--cream);
  padding:6mm 12mm calc(7mm + var(--bleed));
  display:flex;align-items:center;justify-content:space-between;
}
.contact-kicker{
  font-size:7pt;letter-spacing:0.28em;text-transform:uppercase;
  color:var(--brass);font-weight:600;
}
.contact-phone{
  font-family:'Playfair Display',Georgia,serif;font-size:25pt;line-height:1;
  margin:2.4mm 0 2.6mm;
}
.contact-line{font-size:8.2pt;color:#E4DACA;line-height:1.55}
.contact-line.strong{color:var(--brass);font-weight:600;letter-spacing:0.03em}

.back-note{
  position:absolute;left:12mm;right:12mm;bottom:59mm;text-align:center;
  font-size:7pt;color:var(--muted);letter-spacing:0.02em;
}
.back-note i{color:var(--brass);font-style:normal;margin:0 2mm}

.contact-qr{text-align:center}
.contact-qr img{
  width:23mm;height:23mm;background:#fff;padding:1.2mm;border-radius:0.6mm;
}
.qr-note{
  font-size:5.8pt;letter-spacing:0.14em;text-transform:uppercase;
  color:var(--brass);margin-top:1.4mm;line-height:1.3;
}

.fineprint{
  position:absolute;left:12mm;right:12mm;bottom:calc(2.5mm + var(--bleed));
  font-size:5.4pt;letter-spacing:0.06em;color:rgba(247,243,234,0.5);text-align:center;
}
`;

// ---------------------------------------------------------------- A5
const MARKS = `
  <div class="mk mkh" style="left:0.3mm;top:2.9mm"></div>
  <div class="mk mkv" style="left:2.9mm;top:0.3mm"></div>
  <div class="mk mkh" style="left:151.1mm;top:2.9mm"></div>
  <div class="mk mkv" style="left:151.1mm;top:0.3mm"></div>
  <div class="mk mkh" style="left:0.3mm;top:212.9mm"></div>
  <div class="mk mkv" style="left:2.9mm;top:213.1mm"></div>
  <div class="mk mkh" style="left:151.1mm;top:212.9mm"></div>
  <div class="mk mkv" style="left:151.1mm;top:213.1mm"></div>`;

const withBleed = (html) =>
  html
    .replace('"><div class="inner">', ' bleed"><div class="inner">')
    .replace(/<\/div><\/div>$/, `</div>${MARKS}</div>`);

const a5 = `<!doctype html>
<html lang="de"><head><meta charset="utf-8">
<title>Flyer A5 – ZM Handwerk &amp; Montage</title>
<style>
@page{size:148mm 210mm;margin:0}
${CSS}
</style></head><body>
${front}
${back}
</body></html>`;

// Druckerei-Variante: 154 × 216 mm (3 mm Beschnitt) + Schneidemarken
const a5bleed = `<!doctype html>
<html lang="de"><head><meta charset="utf-8">
<title>Flyer A5 Druck – ZM Handwerk &amp; Montage</title>
<style>
@page{size:154mm 216mm;margin:0}
${CSS}
.mk{position:absolute;background:#111}
.mkh{height:0.2mm;width:2.6mm}
.mkv{width:0.2mm;height:2.6mm}
</style></head><body>
${withBleed(front)}
${withBleed(back)}
</body></html>`;

// ---------------------------------------------------------------- A4 (Heimdruck)
const CROP = `
.crop{position:absolute;background:#9a9a9a}
.crop.h{width:6mm;height:0.2mm}
.crop.v{width:0.2mm;height:6mm}
.label{
  position:absolute;left:0;right:0;top:12mm;text-align:center;
  font-size:7pt;letter-spacing:0.2em;text-transform:uppercase;color:#8a8a8a;
}
`;

const a4sheet = (inner, title) => `
<div class="sheet">
  <div class="label">${title} &nbsp;·&nbsp; auf 148 × 210 mm zuschneiden</div>
  <div class="flyerbox">${inner}</div>
  <div class="crop v" style="left:30.4mm;top:43mm"></div>
  <div class="crop v" style="left:30.4mm;top:251mm"></div>
  <div class="crop h" style="left:28.5mm;top:45.5mm"></div>
  <div class="crop h" style="left:28.5mm;top:248.5mm"></div>
  <div class="crop v" style="left:179.4mm;top:43mm"></div>
  <div class="crop v" style="left:179.4mm;top:251mm"></div>
  <div class="crop h" style="left:175.5mm;top:45.5mm"></div>
  <div class="crop h" style="left:175.5mm;top:248.5mm"></div>
</div>`;

const a4 = `<!doctype html>
<html lang="de"><head><meta charset="utf-8">
<title>Flyer A4-Druckbogen – ZM Handwerk &amp; Montage</title>
<style>
@page{size:A4;margin:0}
${CSS}
.sheet{
  width:210mm;height:297mm;position:relative;background:#fff;
  page-break-after:always;break-after:page;
}
.sheet:last-child{page-break-after:auto;break-after:auto}
.flyerbox{
  position:absolute;left:31mm;top:43.5mm;
  width:148mm;height:210mm;overflow:hidden;
  outline:0.2mm solid #d8d8d8;
}
.flyerbox .page{position:relative}
${CROP}
</style></head><body>
${a4sheet(front, "Vorderseite")}
${a4sheet(back, "Rückseite")}
</body></html>`;

// ---------------------------------------------------------------- Vorschau (nur je 1 Seite)
const preview = (inner, title) => `<!doctype html>
<html lang="de"><head><meta charset="utf-8">
<title>${title}</title>
<style>
@page{size:148mm 210mm;margin:0}
${CSS}
body{background:#fff}
</style></head><body>
${inner}
</body></html>`;

// ---------------------------------------------------------------- Bildexport (300 dpi)
const bild = (inner, title) => `<!doctype html>
<html lang="de"><head><meta charset="utf-8">
<title>${title}</title>
<style>
${CSS}
html,body{margin:0;padding:0;overflow:hidden;background:var(--cream)}
.page{width:148.4mm;height:210.3mm;page-break-after:auto;break-after:auto}
</style></head><body>
${inner}
</body></html>`;

mkdirSync(out, { recursive: true });
writeFileSync(join(out, "flyer-a5.html"), a5, "utf8");
writeFileSync(join(out, "flyer-a5-druck.html"), a5bleed, "utf8");
writeFileSync(join(out, "flyer-a4.html"), a4, "utf8");
writeFileSync(join(out, "bild-front.html"), bild(front, "Bild Vorderseite"), "utf8");
writeFileSync(join(out, "bild-back.html"), bild(back, "Bild Rückseite"), "utf8");
writeFileSync(join(out, "preview-front.html"), preview(front, "Vorschau Vorderseite"), "utf8");
writeFileSync(join(out, "preview-back.html"), preview(back, "Vorschau Rückseite"), "utf8");
writeFileSync(join(out, "preview-druck.html"), preview(withBleed(front), "Vorschau Beschnitt"), "utf8");
console.log("OK: HTML-Vorlagen + Bildexport-Vorlagen erzeugt");
