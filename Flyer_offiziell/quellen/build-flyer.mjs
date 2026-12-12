// Baut den ZM-Flyer im Stil des bestehenden Entwurfs (Firmenlogo_offiziell.png)
// mit aktuellen Daten neu auf.
//
//   node build-flyer.mjs
//
// Ergebnis: flyer-bild.html (1254x1254 px, fuer JPG/PNG)
//           flyer-druck.html (148x148 mm, fuer PDF)

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..");

mkdirSync(out, { recursive: true });

const b64 = (p) => `data:image/png;base64,${readFileSync(p).toString("base64")}`;

// ---------------------------------------------------------------- Inhalte
const INFO = {
  name: "ZAKARIA MAAT",
  claim: "IHR ZUVERLÄSSIGER HANDWERKER",
  claim2: "SAUBER. ZUVERLÄSSIG. FAIR.",
  phone: "+49 17649622096",
  mail: "zakariamaat67@gmail.com",
  site: "zm-handwerk-und-montage.de",
  siteFull: "https://zm-handwerk-und-montage.de"
};

const LEISTUNGEN = [
  { icon: "icon-elektro", titel: "ELEKTROARBEITEN", text: "Schaltanlagen, Lampen, Anschlüsse – durch Elektrofachkraft." },
  { icon: "icon-sanitaer", titel: "SANITÄRARBEITEN", text: "Waschbecken, Armaturen, Siphons – sauber und dicht." },
  { icon: "icon-hausmeister", titel: "KÜCHENMONTAGE", text: "Komplette Küchen inkl. Wasser- und Elektroanschluss." },
  { icon: "icon-boden", titel: "BODENVERLEGUNG", text: "Laminat, Parkett, Vinyl – fachgerecht verlegt." },
  { icon: "icon-montage", titel: "MONTAGE & INSTALLATION", text: "Möbel, Lampen, Regale, TV-Halter und mehr." },
  { icon: "icon-tueren", titel: "TÜREN & FENSTER", text: "Einbau, Einstellung und Reparatur rund ums Haus." },
  { icon: "icon-maler", titel: "MALERARBEITEN", text: "Anstriche für Wände, Decken und Fassaden." },
  { icon: "icon-klein", titel: "HAUSMEISTERDIENSTE", text: "Kontrolle, Pflege und Betreuung Ihrer Immobilie." }
];

// ---------------------------------------------------------------- QR-Code
async function holeQr() {
  const ziel = join(here, "assets", "qr-neu.png");
  if (existsSync(ziel)) return b64(ziel);
  const url = `https://api.qrserver.com/v1/create-qr-code/?size=900x900&margin=0&data=${encodeURIComponent(INFO.siteFull)}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`QR-Code konnte nicht geladen werden: ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  writeFileSync(ziel, buf);
  return `data:image/png;base64,${buf.toString("base64")}`;
}

const ASSETS = join(here, "assets");
const img = (n) => b64(join(ASSETS, `${n}.png`));
const qr = await holeQr();

// ---------------------------------------------------------------- Aufbau
const zeilen = LEISTUNGEN.map(
  (l) => `
      <div class="row">
        <div class="row-icon"><img src="${img(l.icon)}" alt=""></div>
        <div class="row-text">
          <div class="row-title">${l.titel}</div>
          <div class="row-desc">${l.text}</div>
        </div>
      </div>`
).join("");

const css = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Cinzel:wght@400;500;600&family=Jost:wght@300;400;500;600;700&family=Dancing+Script:wght@600&display=swap');

*{margin:0;padding:0;box-sizing:border-box}
:root{
  --ink:#241910;
  --ink-soft:#3E2C1E;
  --gold:#8E5C15;
  --gold-mid:#B7863A;
  --gold-light:#D9B678;
  --cream:#FBF5E9;
  --cream-deep:#EAD8C5;
  --line:#DCC3A4;
}

html,body{background:var(--cream-deep)}

.page{
  position:relative;width:1254px;height:1254px;overflow:hidden;
  background:linear-gradient(135deg,#C9A163 0%,#8E5C15 22%,#C9A163 48%,#7E4E12 72%,#C9A163 100%);
  font-family:'Jost',system-ui,sans-serif;
}
.inner{
  position:absolute;inset:13px;border-radius:12px;overflow:hidden;
  background:
    radial-gradient(120% 80% at 12% 6%,#FFFDF7 0%,transparent 55%),
    linear-gradient(160deg,#FCF7EC 0%,#F6EDDE 45%,#F1E4D2 100%);
  box-shadow:inset 0 0 0 1px rgba(142,92,21,.45);
}

/* ---------------- Marke ---------------- */
.brand{position:absolute;left:40px;top:34px}
.brand h1{
  font-family:'Playfair Display',Georgia,serif;font-weight:700;
  font-size:120px;line-height:1;letter-spacing:-2px;color:var(--ink);
  white-space:nowrap;transform:scaleX(.615);transform-origin:left top;
  width:890px;
}
.brand .sub{
  display:flex;align-items:center;gap:14px;margin-top:12px;width:545px;
  font-family:'Cinzel',serif;font-weight:500;font-size:38px;letter-spacing:4px;
  color:var(--gold);white-space:nowrap;
}
.brand .sub i{flex:1;height:2px;background:linear-gradient(90deg,transparent,var(--gold-mid))}
.brand .sub i.r{background:linear-gradient(90deg,var(--gold-mid),transparent)}

.logo{position:absolute;left:596px;top:0;width:292px;height:292px;z-index:6}
.logo img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 8px 16px rgba(60,35,10,.25))}

/* ---------------- Badge ---------------- */
.badge{
  position:absolute;left:40px;top:236px;width:504px;padding:13px 16px;
  border-radius:12px;text-align:center;
  background:linear-gradient(180deg,#1B0E05,#0E0703);
  box-shadow:0 8px 20px rgba(40,22,6,.35),inset 0 0 0 1px rgba(201,161,99,.55);
}
.badge b{
  display:block;font-weight:500;font-size:24px;letter-spacing:1.6px;color:#F6EADA;
}
.badge span{
  display:block;margin-top:6px;font-weight:400;font-size:19px;letter-spacing:5px;color:#C9A163;
}

/* ---------------- Leistungen ---------------- */
.sec{
  position:absolute;left:40px;top:352px;width:474px;
  display:flex;align-items:center;gap:14px;
}
.sec h2{
  font-family:'Cinzel',serif;font-weight:600;font-size:32px;letter-spacing:2px;
  color:var(--gold);white-space:nowrap;
}
.sec i{flex:1;height:2px;background:linear-gradient(90deg,var(--gold-mid),rgba(183,134,58,.12))}

.rows{
  position:absolute;left:40px;top:401px;width:474px;height:756px;
  display:flex;flex-direction:column;justify-content:space-between;
}
.row{display:flex;gap:18px;align-items:flex-start}
.row-icon{width:74px;height:74px;flex:0 0 74px}
.row-icon img{width:100%;height:100%;object-fit:contain}
.row-text{flex:1;padding-top:1px;width:382px}
.row-title{
  font-size:24px;font-weight:700;letter-spacing:.1px;color:var(--ink);
  text-transform:uppercase;line-height:1.15;
}
.row-desc{
  margin-top:5px;font-size:19px;line-height:1.35;color:var(--ink-soft);
  font-weight:400;width:372px;
}

/* ---------------- Fotocollage ---------------- */
.collage{
  position:absolute;left:520px;top:13px;width:721px;height:930px;
  clip-path:polygon(205px 0,0 100%,100% 100%,100% 0);
  display:grid;
  grid-template-columns:1fr 1fr 1fr;
  grid-template-rows:250px 264px 230px 168px;
  gap:6px;
}
.collage figure{overflow:hidden;background:#D9C7AF}
.collage img{width:100%;height:100%;object-fit:cover;display:block}
.c-a{grid-column:1/4}
.c-b{grid-column:1/3}
.c-c{grid-column:3/4}
.c-d{grid-column:1/2}
.c-e{grid-column:2/4}
.c-f{grid-column:1/2}
.c-g{grid-column:2/3}
.c-h{grid-column:3/4}

/* ---------------- QR / Website ---------------- */
.qr{
  position:absolute;left:604px;top:930px;width:160px;height:160px;
  padding:10px;background:#fff;border-radius:8px;
  box-shadow:0 6px 16px rgba(60,35,10,.18),inset 0 0 0 2px rgba(142,92,21,.5);
}
.qr img{width:100%;height:100%;display:block}

.cta{position:absolute;left:796px;top:938px;width:418px}
.cta h3{
  font-family:'Cinzel',serif;font-weight:600;font-size:32px;letter-spacing:1.2px;
  color:var(--gold);line-height:1.12;
}
.cta .web{
  display:flex;align-items:center;gap:9px;margin-top:12px;
  font-size:20px;letter-spacing:3px;color:var(--ink-soft);font-weight:500;
}
.cta .web svg{width:23px;height:23px;stroke:var(--gold);fill:none;stroke-width:1.6}
.cta .url{
  margin-top:4px;font-size:21px;line-height:1.3;color:var(--ink);font-weight:500;
  word-break:break-word;
}

/* ---------------- Buchungshinweis ---------------- */
.bar{
  position:absolute;left:576px;top:1098px;width:636px;height:58px;
  display:flex;align-items:center;gap:14px;padding:0 18px;
  border-radius:12px;background:linear-gradient(180deg,#1B0E05,#0E0703);
  box-shadow:0 8px 18px rgba(40,22,6,.32),inset 0 0 0 1px rgba(201,161,99,.5);
}
.bar .cal{
  width:36px;height:36px;flex:0 0 36px;border-radius:50%;
  display:grid;place-items:center;background:rgba(201,161,99,.15);
  box-shadow:inset 0 0 0 1px rgba(201,161,99,.6);
}
.bar .cal svg{width:22px;height:22px;stroke:#D9B678;fill:none;stroke-width:1.7}
.bar .txt{font-size:19px;line-height:1.32;letter-spacing:1px;color:#F6EADA}
.bar .txt b{font-weight:500}
.bar .txt em{font-style:normal;font-weight:600;color:#D9B678;letter-spacing:1.4px}

/* ---------------- Fußzeile ---------------- */
.foot{
  position:absolute;left:40px;right:40px;top:1164px;
  display:flex;align-items:center;justify-content:space-between;gap:14px;
}
.foot .grp{display:flex;align-items:center;gap:10px}
.foot .ico{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;
  background:rgba(142,92,21,.10);box-shadow:inset 0 0 0 1px rgba(142,92,21,.35)}
.foot .ico svg{width:19px;height:19px;stroke:var(--gold);fill:none;stroke-width:1.7}
.foot .phone{font-size:26px;font-weight:600;color:var(--ink);letter-spacing:.4px}
.foot .mail{font-size:18px;color:var(--ink-soft);font-weight:400}
.foot .sep{width:1px;height:34px;background:var(--line)}
.foot .badge-mini{display:flex;align-items:center;gap:8px}
.foot .badge-mini svg{width:27px;height:27px;stroke:var(--gold);fill:none;stroke-width:1.6}
.foot .badge-mini div{font-size:12px;line-height:1.28;letter-spacing:1.4px;color:var(--ink-soft)}

.claim{
  position:absolute;left:0;right:0;top:1206px;text-align:center;
  font-family:'Dancing Script',cursive;font-size:17px;color:#6B4A2A;
}
`;

const bodyHtml = (inner) => `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>ZM Flyer</title>
<style>${css}</style>
</head>
<body>
${inner}
</body>
</html>`;

const seite = `
<div class="page">
  <div class="inner">

    <div class="brand">
      <h1>${INFO.name}</h1>
      <div class="sub"><i class="l"></i>DER HANDWERKER<i class="r"></i></div>
    </div>

    <div class="logo"><img src="${img("logo")}" alt="ZM Handwerk"></div>

    <div class="badge">
      <b>${INFO.claim}</b>
      <span>${INFO.claim2}</span>
    </div>

    <div class="sec"><h2>UNSERE LEISTUNGEN</h2><i></i></div>
    <div class="rows">${zeilen}</div>

    <div class="collage">
      <figure class="c-a"><img src="${img("foto-elektro")}" alt=""></figure>
      <figure class="c-b"><img src="${img("foto-fenster")}" alt=""></figure>
      <figure class="c-c"><img src="${img("foto-kueche")}" alt=""></figure>
      <figure class="c-d"><img src="${img("foto-waschbecken")}" alt=""></figure>
      <figure class="c-e"><img src="${img("foto-tv")}" alt=""></figure>
      <figure class="c-f"><img src="${img("foto-tuer")}" alt=""></figure>
      <figure class="c-g"><img src="${img("foto-laminat")}" alt=""></figure>
      <figure class="c-h"><img src="${img("foto-solar")}" alt=""></figure>
    </div>

    <div class="qr"><img src="${qr}" alt="QR-Code zur Website"></div>

    <div class="cta">
      <h3>JETZT ONLINE<br>BESUCHEN</h3>
      <div class="web">
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 3 2.6 15 0 18M12 3c-2.6 3-2.6 15 0 18"/></svg>
        WEBSITE
      </div>
      <div class="url">${INFO.siteFull}</div>
    </div>

    <div class="bar">
      <div class="cal"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 11h18"/></svg></div>
      <div class="txt"><b>BITTE BUCHEN SIE TERMINE</b><br><em>AUSSCHLIESSLICH ÜBER DIE WEBSITE.</em></div>
    </div>

    <div class="foot">
      <div class="grp">
        <div class="ico"><svg viewBox="0 0 24 24"><path d="M6.6 3.5c.6 0 1.1.4 1.3 1l1 2.6c.2.6 0 1.2-.5 1.5l-1.2.8a12 12 0 0 0 5.4 5.4l.8-1.2c.3-.5.9-.7 1.5-.5l2.6 1c.6.2 1 .7 1 1.3V19c0 .9-.7 1.6-1.6 1.6C9.9 20.6 3.4 14.1 3.4 5.1c0-.9.7-1.6 1.6-1.6h1.6z"/></svg></div>
        <div class="phone">${INFO.phone}</div>
      </div>
      <div class="sep"></div>
      <div class="grp">
        <div class="ico"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/></svg></div>
        <div class="mail">${INFO.mail}</div>
      </div>
      <div class="sep"></div>
      <div class="badge-mini">
        <svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4.2-2.9 7.7-7 9-4.1-1.3-7-4.8-7-9V6l7-3z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/></svg>
        <div>ZUVERLÄSSIG<br>SAUBER &amp; FAIR</div>
      </div>
    </div>

    <div class="claim">Ihr Handwerker für kleine &amp; große Aufgaben – mit Herz und Verstand.</div>

  </div>
</div>`;

// Bild-Variante (1254 x 1254 px)
writeFileSync(join(out, "flyer-bild.html"), bodyHtml(seite), "utf8");

// Druck-Variante (148 x 148 mm, Inhalt skaliert)
const druck = `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>ZM Flyer Druck</title>
<style>
${css}
@page{size:148mm 148mm;margin:0}
html,body{background:#fff;overflow:hidden}
.stage{width:148mm;height:148mm;overflow:hidden;position:relative}
.scaler{width:1254px;height:1254px;transform:scale(0.44609);transform-origin:0 0}
</style>
</head>
<body>
<div class="stage"><div class="scaler">${seite}</div></div>
</body>
</html>`;

writeFileSync(join(out, "flyer-druck.html"), druck, "utf8");
console.log("OK: flyer-bild.html + flyer-druck.html erzeugt");
