#!/usr/bin/env node
// Täglicher Website-Check für https://zm-handwerk-und-montage.de
// Prüft: Erreichbarkeit, Sitemap, interne Links, Anker, Bilder/Alt-Texte,
// JSON-LD, H1-Struktur, Pflichtdateien, Meta-Längen und ob der Live-Build
// dem lokalen Build entspricht.
//
// Aufruf:  npm run audit
// Ergebnis: lesbare Zusammenfassung + audit-report.json
// Exit-Code 1, wenn Fehler gefunden wurden (für Automationen/CI).

import { readFileSync, writeFileSync, existsSync } from "node:fs";

const BASE = "https://zm-handwerk-und-montage.de";
const errors = [];
const warnings = [];
const info = {};

async function get(url, tries = 3) {
  for (let i = 1; i <= tries; i++) {
    try {
      const res = await fetch(url, { redirect: "follow", headers: { "user-agent": "ZM-Site-Audit/1.0" } });
      return { status: res.status, finalUrl: res.url, text: await res.text() };
    } catch (e) {
      if (i === tries) return { status: 0, error: e.message, text: "" };
      await new Promise((r) => setTimeout(r, 1500 * i));
    }
  }
}

// 1) Sitemap
const sm = await get(`${BASE}/sitemap.xml`);
info.sitemapStatus = sm.status;
if (sm.status !== 200) errors.push(`sitemap.xml nicht erreichbar (HTTP ${sm.status})`);
const locs = [...sm.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
info.sitemapUrls = locs.length;
if (locs.length < 10) errors.push(`Sitemap enthält nur ${locs.length} URLs (erwartet: mind. 10)`);

// 2) Alle Sitemap-Seiten
const pages = new Map();
for (const loc of locs) {
  const r = await get(loc);
  pages.set(loc, r);
  if (r.status !== 200) errors.push(`Seite ${loc} → HTTP ${r.status}`);
}

// 3) Inhaltsprüfung je Seite
const internalLinks = new Set();
const externLinks = new Set();

for (const [url, r] of pages) {
  if (r.status !== 200 || !r.text) continue;
  const html = r.text;
  const isSpa = html.includes('id="root"');

  // JSON-LD
  const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const b of ldBlocks) {
    try {
      JSON.parse(b[1]);
    } catch (e) {
      errors.push(`JSON-LD ungültig auf ${url}: ${e.message}`);
    }
  }
  if (ldBlocks.length === 0) warnings.push(`Kein JSON-LD auf ${url}`);

  // H1
  const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)];
  if (!isSpa && h1s.length !== 1) warnings.push(`${h1s.length} H1-Überschriften auf ${url}`);

  // Titel + Description
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] || "";
  if (!title) errors.push(`Kein <title> auf ${url}`);
  else if (title.length > 65) warnings.push(`Titel zu lang (${title.length}) auf ${url}`);
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] || "";
  if (!isSpa && !desc) errors.push(`Keine Meta-Description auf ${url}`);
  else if (desc.length > 165) warnings.push(`Description zu lang (${desc.length}) auf ${url}`);

  // Canonical
  if (!isSpa && !html.includes('rel="canonical"')) warnings.push(`Kein Canonical auf ${url}`);

  // Bilder
  for (const src of new Set([...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1]))) {
    const abs = new URL(src, url).href;
    const ir = await get(abs, 2);
    if (ir.status !== 200) errors.push(`Bild fehlt: ${abs} → HTTP ${ir.status}`);
  }
  // Alt-Texte
  const imgsNoAlt = [...html.matchAll(/<img\b[^>]*>/g)].filter((m) => !/\balt=/.test(m[0]));
  if (imgsNoAlt.length) warnings.push(`${imgsNoAlt.length} Bild(er) ohne alt auf ${url}`);

  // Ortsangabe: sichtbar nur "Berlin" (Reinickendorf ist ausschließlich in den Keywords erlaubt)
  const ohneKeywords = html.replace(/<meta name="keywords"[^>]*>/g, "");
  if (/Berlin-Reinickendorf/i.test(ohneKeywords)) {
    warnings.push(`"Berlin-Reinickendorf" außerhalb der Keywords auf ${url}`);
  }

  // Links sammeln
  for (const h of [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1])) {
    if (h.startsWith("mailto:") || h.startsWith("tel:")) continue;
    if (h.startsWith("#")) {
      if (h.length > 1 && !isSpa && !html.includes(`id="${h.slice(1)}"`)) {
        warnings.push(`Anker ${h} ohne Ziel auf ${url}`);
      }
      continue;
    }
    const abs = new URL(h, url).href;
    (abs.startsWith(BASE) ? internalLinks : externLinks).add(abs);
  }
}

// 4) Interne Links prüfen
const checked = new Map();
for (const link of internalLinks) {
  const clean = link.split("#")[0];
  if (!clean || clean === `${BASE}/` || pages.has(clean)) continue;
  if (checked.has(clean)) continue;
  const r = await get(clean, 2);
  checked.set(clean, r.status);
  if (r.status >= 400 || r.status === 0) errors.push(`Interner Link ${clean} → HTTP ${r.status}`);
}
info.interneLinks = internalLinks.size;
info.geprueft = checked.size;

// 5) Externe Links (nur offensichtliche Fehler, 404 wird gemeldet)
for (const e of externLinks) {
  if (/fonts\.(googleapis|gstatic)\.com/.test(e)) continue; // reine preconnect-Origins
  const r = await fetch(e, { redirect: "follow", headers: { "user-agent": "ZM-Site-Audit/1.0" } }).catch(() => ({ status: 0 }));
  if (r.status === 0 || r.status >= 400) warnings.push(`Externer Link ${e} → ${r.status}`);
}

// 6) Pflichtdateien + SPA-Routen
for (const f of ["/robots.txt", "/llms.txt", "/manifest.json", "/logo.jpg", "/site-data.json", "/impressum/", "/datenschutz/", "/termin-status/"]) {
  const r = await get(BASE + f, 2);
  if (r.status !== 200) errors.push(`${f} → HTTP ${r.status}`);
}

// 7) 404-Verhalten
const notFound = await get(`${BASE}/diese-seite-gibt-es-nicht-123`, 1);
if (notFound.status !== 404) warnings.push(`Unbekannte URL liefert HTTP ${notFound.status} statt 404`);

// 8) Ist der Live-Build aktuell? (Asset-Hash aus dist/index.html)
const localIndex = "dist/index.html";
if (existsSync(localIndex)) {
  const localAsset = readFileSync(localIndex, "utf8").match(/assets\/index-[A-Za-z0-9_-]+\.js/)?.[0];
  if (localAsset) {
    const live = await get(BASE + "/", 2);
    if (live.status === 200 && !live.text.includes(localAsset)) {
      warnings.push(`Live-Build weicht vom lokalen Build ab (${localAsset} nicht live) – Deploy prüfen`);
    } else if (live.status === 200) {
      info.liveBuild = "aktuell";
    }
  }
} else {
  info.liveBuild = "dist/index.html fehlt (bitte npm run build)";
}

// 9) Ergebnis
const report = { zeitpunkt: new Date().toISOString(), domain: BASE, errors, warnings, info };
writeFileSync("audit-report.json", JSON.stringify(report, null, 2), "utf8");

console.log("\n=== Website-Audit " + new Date().toLocaleString("de-DE") + " ===");
console.log(`Seiten geprüft: ${pages.size} · interne Links: ${info.interneLinks} · zusätzlich geprüft: ${info.geprueft}`);
if (errors.length) {
  console.log(`\nFEHLER (${errors.length}):`);
  for (const e of errors) console.log("  ✗ " + e);
} else {
  console.log("\n✅ Keine Fehler gefunden.");
}
if (warnings.length) {
  console.log(`\nHinweise (${warnings.length}):`);
  for (const w of warnings) console.log("  · " + w);
}
console.log("\nReport: audit-report.json");
process.exit(errors.length ? 1 : 0);
