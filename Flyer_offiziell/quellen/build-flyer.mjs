// Erzeugt die zwei Flyer-Seiten (Vorder-/Rückseite) als HTML im A5-Format.
//   node build-flyer.mjs   ->   flyer-front.html + flyer-back.html (+ preview.html)
// Druck/Export übernimmt make-flyer.ps1.
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const assets = join(here, "assets");
const b64 = (f) => readFileSync(join(assets, f)).toString("base64");

const HERO = `data:image/jpeg;base64,${b64("hero.jpg")}`;
const QR = `data:image/png;base64,${b64("qr-neu.png")}`;

const KONTAKT = {
  tel: "+49 176 49622096",
  mail: "zm.handwerk.montage.berlin@gmail.com",
  web: "www.zm-handwerk-und-montage.de",
  ort: "Berlin"
};

// ------------------------------------------------------------------ Icons
const ICONS = {
  montage: '<path d="M13 4l7 7"/><path d="M17.5 2.5l4 4-3 3-4-4z"/><path d="M11 13L3 21"/><path d="M9 11l4 4"/>',
  reparaturen: '<path d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94z"/>',
  sanitaer: '<path d="M12 3l4.6 4.9a6.5 6.5 0 11-9.2 0z"/><path d="M9.5 14.5a2.7 2.7 0 005.4 0"/>',
  elektro: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  smarthome: '<path d="M2 8.8a15 15 0 0120 0"/><path d="M5 12.6a11 11 0 0114 0"/><path d="M8.5 16.2a6 6 0 017 0"/><path d="M12 20h.01"/>',
  transporte: '<path d="M1 4h13v12H1z"/><path d="M14 8h4l3 3.5V16h-7z"/><circle cx="5.5" cy="18.5" r="1.9"/><circle cx="17.5" cy="18.5" r="1.9"/>',
  klein: '<path d="M15 3l6 6-4 4-6-6z"/><path d="M11 7L3 15"/><path d="M4.5 13.5l6 6"/>',
  maler: '<rect x="3" y="3" width="13" height="6" rx="1"/><path d="M16 6h5v5h-8"/><path d="M13 11v4"/><path d="M11 15h4v6h-4z"/>',
  heizung: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9v6M11 9v6M15 9v6M19 9v6"/>',
  boden: '<path d="M3 6h8M13 6h8M3 11h5M10 11h11M3 16h11M16 16h5M3 21h6M11 21h10"/>',
  tueren: '<path d="M4 21V3h16v18"/><path d="M4 21h16"/><circle cx="16" cy="12" r="1"/>',
  entruempelung: '<path d="M11 20A7 7 0 019.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z"/><path d="M2 21c0-3 1.9-5.4 5.1-6"/>',
  hausmeister: '<path d="M3 10l9-7 9 7v10a1 1 0 01-1 1H4a1 1 0 01-1-1z"/><path d="M9 21v-6h6v6"/>',
  uhr: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  telefon: '<path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1 1 .4 1.9.7 2.8a2 2 0 01-.5 2.1L8.1 9.9a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.8.7a2 2 0 011.7 2z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15 15 0 010 18a15 15 0 010-18z"/>',
  pin: '<path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0118 0z"/><circle cx="12" cy="10" r="2.6"/>',
  schild: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 11.5l2 2 4-4.5"/>',
  blitzsauber: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18.5 16.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
  fair: '<path d="M22 11.1V12a10 10 0 11-5.9-9.1"/><path d="M22 4L12 14l-3-3"/>',
  werkzeugkoffer: '<rect x="2" y="8" width="20" height="12" rx="2"/><path d="M8 8V5a2 2 0 012-2h4a2 2 0 012 2v3"/><path d="M2 14h20"/>'
};

const ico = (name, cls = "") =>
  `<svg class="g ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ""}</svg>`;

// ------------------------------------------------------------------ Daten
const FRONT_SERVICES = [
  ["hausmeister", "Montage"],
  ["reparaturen", "Reparaturen"],
  ["sanitaer", "Sanitär"],
  ["elektro", "Elektro (klein)"],
  ["smarthome", "Smart-Home"],
  ["transporte", "Transporte bis 3,5 t"],
  ["werkzeugkoffer", "Kleinreparaturen"]
];

const BACK_SERVICES = [
  ["werkzeugkoffer", "Montage", "Aufbau von Möbeln, Küchen, Regalen und mehr."],
  ["maler", "Malerarbeiten", "Frische Anstriche für Wände, Decken und Fassaden."],
  ["reparaturen", "Reparaturen", "Kleine und große Reparaturen im Haushalt und Objekt."],
  ["klein", "Kleinreparaturen", "Schnelle Hilfe bei kleinen Reparaturen und Alltagsproblemen."],
  ["sanitaer", "Sanitärarbeiten", "Montage und Reparatur von Waschbecken, Armaturen, Siphons und Anschlüssen – ohne Toilettenarbeiten."],
  ["elektro", "Elektroarbeiten (klein)", "Installation und Reparatur von Lampen, Schaltern und Anschlüssen."],
  ["hausmeister", "Hausmeisterdienste", "Rundum-Betreuung, Kontrolle und Pflege Ihrer Immobilie."],
  ["heizung", "Heizungs-/Installation (klein)", "Montage und Reparatur von Heizkörpern und Armaturen."],
  ["boden", "Bodenverlegung", "Professionelle Verlegung von Laminat, Parkett, Vinyl und mehr."],
  ["smarthome", "Smart-Home", "Beratung und Installation smarter Lösungen."],
  ["montage", "Montage & Installation", "Aufbau von Möbeln, Lampen, Regalen und mehr."],
  ["transporte", "Transporte bis 3,5 t", "Sicherer Transport von Möbeln, Geräten und mehr."],
  ["tueren", "Türen, Fenster & Reparaturen", "Einbau, Einstellung und Reparatur rund ums Haus."],
  ["entruempelung", "Entrümpelung & Entsorgung", "Räumungen, Geschäfts- und Haushaltsauflösungen."]
];

const TRUST = [
  ["schild", "Zuverlässig", "Punktlich & professionell"],
  ["blitzsauber", "Sauber", "Gründliche Ausführung"],
  ["fair", "Fair", "Transparent & ehrlich"]
];

// ------------------------------------------------------------------ CSS
const CSS = `
*{margin:0;padding:0;box-sizing:border-box}
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Jost:wght@300;400;500;600&family=Dancing+Script:wght@600&display=swap');

:root{
  --ink:#121110; --ink-2:#1B1815;
  --gold:#D9A419; --gold-2:#F0C453; --gold-deep:#A87812;
  --cream:#FBF7EC; --paper:#FFFCF4; --line:#E2D3B7; --muted:#7E7365;
}

html,body{background:#8a8a8a}
body{display:flex;justify-content:center;font-family:'Jost',system-ui,sans-serif;-webkit-font-smoothing:antialiased}

.sheet{
  position:relative;width:560px;height:794px;overflow:hidden;
  background:var(--ink);color:#fff;
}

/* ---------------- Vorderseite ---------------- */
.photo{
  position:absolute;right:0;top:0;width:360px;height:794px;
  background-image:url(${HERO});background-size:cover;background-position:78% 30%;
  clip-path:polygon(34% 0,100% 0,100% 100%,0 100%);
  filter:saturate(.85) brightness(.72) contrast(1.05);
}
.photo-veil{
  position:absolute;right:0;top:0;width:360px;height:794px;
  clip-path:polygon(34% 0,100% 0,100% 100%,0 100%);
  background:linear-gradient(105deg,rgba(18,17,16,.98) 0%,rgba(18,17,16,.94) 18%,rgba(18,17,16,.66) 38%,rgba(18,17,16,.2) 62%,rgba(18,17,16,.42) 100%);
}
.photo-shade{
  position:absolute;right:0;top:0;width:360px;height:794px;
  clip-path:polygon(34% 0,100% 0,100% 100%,0 100%);
  background:linear-gradient(0deg,rgba(14,13,12,.97) 0%,rgba(14,13,12,.92) 16%,rgba(14,13,12,.45) 34%,rgba(14,13,12,.05) 52%,transparent 64%);
}
.glow{
  position:absolute;left:-120px;top:-140px;width:520px;height:520px;border-radius:50%;
  background:radial-gradient(circle,rgba(217,164,25,.16),transparent 62%);
}

.brand{position:absolute;left:26px;top:20px;display:flex;align-items:center;gap:12px}
.zmwrap{position:relative;padding-top:23px}
.roof{position:absolute;left:0;top:0;width:84px;height:24px}
.zm{
  font-family:'Playfair Display',serif;font-weight:700;font-size:50px;line-height:.9;
  color:#fff;letter-spacing:1px;
}
.vline{width:1px;height:52px;background:linear-gradient(180deg,transparent,var(--gold),transparent);margin:0 2px}
.wordmark{
  font-family:'Cinzel',serif;font-weight:600;font-size:17px;line-height:1.32;
  letter-spacing:2.2px;color:#fff;
}
.claim-top{
  position:absolute;left:26px;top:118px;
  font-size:8.4px;font-weight:400;letter-spacing:4.2px;color:#D9CBB0;
}

h1{position:absolute;left:26px;top:172px;font-family:'Playfair Display',serif;font-weight:700;font-size:40px;line-height:1.06;letter-spacing:-.3px}
h1 span{display:block}
h1 .gold{color:var(--gold)}
.subline{
  position:absolute;left:26px;top:288px;width:242px;
  font-size:14.4px;line-height:1.45;color:#E9E1D6;font-weight:400;
}

.svc{position:absolute;left:26px;top:344px;display:flex;flex-direction:column;gap:14px}
.svc .it{display:flex;align-items:center;gap:11px;font-size:15.6px;font-weight:500;letter-spacing:.2px;color:#FBF7EC}
.svc .it svg{width:21px;height:21px;color:var(--gold);flex:0 0 21px}

.ribbon{
  position:absolute;left:0;top:590px;width:392px;height:48px;
  background:linear-gradient(90deg,var(--gold) 0%,var(--gold-2) 100%);
  clip-path:polygon(0 0,100% 0,calc(100% - 26px) 100%,0 100%);
  display:flex;align-items:center;gap:12px;padding:0 26px 0 26px;
  color:#1B1409;font-weight:600;font-size:15px;letter-spacing:.2px;
}
.ribbon svg{width:24px;height:24px;flex:0 0 24px;color:#2A1F0A}

.contact{position:absolute;left:26px;top:664px;display:flex;flex-direction:column;gap:11px}
.contact .row{display:flex;align-items:center;gap:10px;color:#F1E9DC}
.contact .row svg{width:17px;height:17px;color:var(--gold);flex:0 0 17px}
.contact .tel{font-size:19.5px;font-weight:500;letter-spacing:.4px}
.contact .small{font-size:12.4px}

.qr{position:absolute;left:424px;top:598px;width:108px;height:108px;padding:6px;background:#fff;border:2px solid var(--gold);border-radius:2px}
.qr img{width:100%;height:100%;display:block}

.hand{
  position:absolute;left:282px;top:654px;width:126px;
  font-family:'Dancing Script',cursive;font-size:17px;line-height:1.15;color:#F6ECDA;
  transform:rotate(-7deg);text-align:right;
}

.baseline{
  position:absolute;left:26px;right:26px;bottom:16px;display:flex;align-items:center;gap:12px;
  color:#E9E1D6;font-size:11.4px;letter-spacing:1.6px;text-transform:uppercase;
}
.baseline .rule{flex:1;height:1px;background:linear-gradient(90deg,transparent,rgba(217,164,25,.75),transparent)}
.baseline .it{display:flex;align-items:center;gap:7px;white-space:nowrap}
.baseline .it svg{width:14px;height:14px;color:var(--gold)}

/* ---------------- Rückseite ---------------- */
.sheet.back{background:var(--paper);color:#241E17}
.band{
  position:absolute;left:0;top:0;width:560px;height:96px;
  background:linear-gradient(100deg,#100F0E 0%,#1D1915 70%,#241F19 100%);
}
.band .brand{top:16px;left:26px;gap:10px}
.band .roof{width:62px;height:18px}
.band .zmwrap{padding-top:17px}
.band .zm{font-size:38px}
.band .wordmark{font-size:13px;letter-spacing:1.7px}
.band .vline{height:38px}
.band .script{
  position:absolute;right:26px;top:22px;width:180px;text-align:center;
  font-family:'Dancing Script',cursive;font-size:25px;line-height:1.1;color:var(--gold-2);
  transform:rotate(-5deg);
}
.band .script:after{
  content:"";position:absolute;left:14px;right:14px;bottom:2px;height:1.5px;
  background:var(--gold-2);border-radius:2px;
}

.sec-title{
  position:absolute;left:26px;right:26px;top:120px;display:flex;align-items:center;gap:12px;
  font-family:'Cinzel',serif;font-weight:700;font-size:15px;letter-spacing:5px;color:var(--gold-deep);
  white-space:nowrap;justify-content:center;
}
.sec-title .rule{flex:1;height:1px;background:linear-gradient(90deg,transparent,#D9C39A)}

.grid{position:absolute;left:26px;right:26px;top:150px;display:grid;grid-template-columns:1fr 1fr;column-gap:26px;row-gap:0}
.card{display:flex;align-items:center;gap:10px;min-height:76px;padding:6px 0;border-bottom:1px solid #EFE3CE}
.grid .card:nth-last-child(-n+2){border-bottom:0}
.card .ring{
  width:34px;height:34px;flex:0 0 34px;border-radius:50%;
  background:radial-gradient(circle at 32% 26%,#F0C453,#C08A12 72%);
  display:flex;align-items:center;justify-content:center;
  box-shadow:inset 0 1px 1.5px rgba(255,255,255,.5),0 1px 2px rgba(120,80,10,.25);
}
.card .ring svg{width:18px;height:18px;color:#fff;stroke-width:1.9}
.card h3{font-size:12.2px;font-weight:600;line-height:1.25;margin-bottom:2px;letter-spacing:.1px}
.card p{font-size:9.1px;line-height:1.34;color:#6F675C;font-weight:300}

.trust{
  position:absolute;left:26px;right:26px;top:700px;
  display:grid;grid-template-columns:1fr 1fr 1fr;
}
.trust .t{display:flex;align-items:center;gap:8px;padding:0 10px;border-right:1px solid #E9DCC4}
.trust .t:last-child{border-right:0}
.trust .ring{
  width:27px;height:27px;flex:0 0 27px;border-radius:50%;
  background:radial-gradient(circle at 32% 26%,#F0C453,#C08A12 72%);
  display:flex;align-items:center;justify-content:center;
}
.trust .ring svg{width:15px;height:15px;color:#fff;stroke-width:1.9}
.trust b{display:block;font-size:11px;font-weight:600;letter-spacing:.2px}
.trust small{display:block;font-size:8.8px;color:#8A7F70;font-weight:300;line-height:1.25;margin-top:1px}

.foot{
  position:absolute;left:0;bottom:0;width:560px;height:56px;
  background:linear-gradient(100deg,#100F0E 0%,#1D1915 78%,#241F19 100%);
  overflow:hidden;
}
.foot .mark{position:absolute;left:20px;bottom:-6px;width:74px;height:74px;opacity:.28}
.foot .claim{
  position:absolute;left:104px;top:11px;width:244px;
  font-family:'Dancing Script',cursive;font-size:13.8px;line-height:1.18;color:#F3E9D8;
}
.foot .claim u{text-decoration:none;border-bottom:1px solid rgba(243,233,216,.5)}
.qrbox{
  position:absolute;right:0;bottom:0;width:150px;height:56px;
  background:linear-gradient(120deg,#F0C453,#D9A419);
  display:flex;align-items:center;gap:8px;padding:7px 10px;
  clip-path:polygon(22px 0,100% 0,100% 100%,0 100%);
}
.qrbox img{width:40px;height:40px;background:#fff;padding:2px;display:block}
.qrbox .txt{color:#1B1409;font-size:9.4px;line-height:1.2;font-weight:600}
.qrbox .txt span{display:block;font-size:6.9px;font-weight:400;margin-top:2px;letter-spacing:0}
`;

// ------------------------------------------------------------------ Bausteine
const brand = (roofW = 86) => `
  <div class="brand">
    <div class="zmwrap">
      <svg class="roof" viewBox="0 0 120 36" fill="none">
        <path d="M6 28 L60 4 L114 28" stroke="var(--gold)" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="50" y="12" width="20" height="12" fill="var(--gold)"/>
        <rect x="54.5" y="15" width="4.6" height="4.6" fill="#121110"/>
        <rect x="61" y="15" width="4.6" height="4.6" fill="#121110"/>
        <rect x="54.5" y="20.5" width="4.6" height="3.5" fill="#121110"/>
      </svg>
      <div class="zm">ZM</div>
    </div>
    <div class="vline"></div>
    <div class="wordmark">HANDWERK &<br>MONTAGE</div>
  </div>`;

const front = () => `
<div class="sheet">
  <div class="photo"></div>
  <div class="photo-veil"></div>
  <div class="photo-shade"></div>
  <div class="glow"></div>

  ${brand()}
  <div class="claim-top">ZUVERLÄSSIG &nbsp;·&nbsp; SAUBER &nbsp;·&nbsp; FAIR</div>

  <h1><span>Ihr Projekt.</span><span class="gold">Unsere Stärke.</span></h1>
  <p class="subline">Handwerkliche Lösungen für Ihr Zuhause und Objekt.</p>

  <div class="svc">
    ${FRONT_SERVICES.map(([i, t]) => `<div class="it">${ico(i)}<span>${t}</span></div>`).join("")}
  </div>

  <div class="ribbon">${ico("uhr")}<span>Schnelle Hilfe – wenn Sie uns brauchen!</span></div>

  <div class="contact">
    <div class="row tel">${ico("telefon")}<span>${KONTAKT.tel}</span></div>
    <div class="row small">${ico("mail")}<span>${KONTAKT.mail}</span></div>
    <div class="row small">${ico("globe")}<span>${KONTAKT.web}</span></div>
  </div>

  <div class="qr"><img src="${QR}" alt="QR-Code"></div>
  <div class="hand">Jetzt Kontakt<br>aufnehmen</div>

  <div class="baseline">
    <div class="rule"></div>
    <div class="it">${ico("pin")}Berlin</div>
    <div class="it">Kostenlose Anfahrt</div>
    <div class="rule"></div>
  </div>
</div>`;

const back = () => `
<div class="sheet back">
  <div class="band">
    ${brand()}
    <div class="script">Qualität<br>die bleibt!</div>
  </div>

  <div class="sec-title"><i class="rule"></i>UNSERE LEISTUNGEN<i class="rule"></i></div>

  <div class="grid">
    ${BACK_SERVICES.map(([i, t, d]) => `
      <div class="card">
        <div class="ring">${ico(i)}</div>
        <div><h3>${t}</h3><p>${d}</p></div>
      </div>`).join("")}
  </div>

  <div class="trust">
    ${TRUST.map(([i, t, d]) => `
      <div class="t">
        <div class="ring">${ico(i)}</div>
        <div><b>${t}</b><small>${d}</small></div>
      </div>`).join("")}
  </div>

  <div class="foot">
    <svg class="mark" viewBox="0 0 120 36" fill="none">
      <path d="M6 28 L60 4 L114 28" stroke="#D9A419" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
    <div class="claim">Ihr Handwerker für kleine &amp; große Aufgaben – mit Herz und Verstand.</div>
    <div class="qrbox">
      <img src="${QR}" alt="QR-Code">
      <div class="txt">Jetzt online<br>besuchen<span>Termin in 2 Minuten</span></div>
    </div>
  </div>
</div>`;

// ------------------------------------------------------------------ Ausgabe
const wrap = (inner, title) => `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><title>${title}</title>
<style>${CSS}</style></head><body>${inner}</body></html>`;

writeFileSync(join(here, "flyer-front.html"), wrap(front(), "Flyer Vorderseite"), "utf8");
writeFileSync(join(here, "flyer-back.html"), wrap(back(), "Flyer Rückseite"), "utf8");
const printWrap = (inner, title) => `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><title>${title}</title>
<style>@page{size:560px 794px;margin:0}html,body{margin:0;padding:0;background:#121110}body{display:block}
${CSS}@media print{.sheet{break-after:page}}` + `</style></head><body>${inner}</body></html>`;

writeFileSync(join(here, "print-front.html"), printWrap(front(), "Druck Vorderseite"), "utf8");
writeFileSync(join(here, "print-back.html"), printWrap(back(), "Druck Rückseite"), "utf8");
writeFileSync(join(here, "preview.html"),
  wrap(`<div style="display:flex;gap:24px;padding:24px">${front()}${back()}</div>`, "Vorschau"), "utf8");

console.log("OK: flyer-front.html, flyer-back.html, print-front.html, print-back.html, preview.html erzeugt");
