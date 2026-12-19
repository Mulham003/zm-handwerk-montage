import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { SITE_DEFAULTS } from "../src/lib/siteDefaults.js";

// ---------- 1. Statische Vorschau des ersten Bildschirms ----------
// Wird in dist/index.html eingesetzt, damit Navbar und Hero sofort (auch ohne
// JavaScript) sichtbar sind. React hydriert diese Vorschau anschließend; die
// Auszeichnung muss deshalb exakt dem entsprechen, was Navbar.jsx und Hero.jsx
// beim ersten Rendern erzeugen (Standardwerte aus siteDefaults.js).
function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const ICONS = {
  phone:
    '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>',
  calendar:
    '<path d="M8 2v4"></path><path d="M16 2v4"></path><rect width="18" height="18" x="3" y="4" rx="2"></rect><path d="M3 10h18"></path>',
  "arrow-right": '<path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path>',
  car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"></path><circle cx="7" cy="17" r="2"></circle><path d="M9 17h6"></path><circle cx="17" cy="17" r="2"></circle>',
  clock: '<circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>',
  menu: '<line x1="4" x2="20" y1="12" y2="12"></line><line x1="4" x2="20" y1="6" y2="6"></line><line x1="4" x2="20" y1="18" y2="18"></line>',
  "chevron-down": '<path d="m6 9 6 6 6-6"></path>'
};

function icon(name, cls, extra = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-${name} ${cls}"${extra}>${ICONS[name]}</svg>`;
}

function buildPreview() {
  const d = SITE_DEFAULTS;
  const tel = "tel:" + String(d.phone || "").replace(/\s/g, "");

  const navLinks = [
    ["#ablauf", "Ablauf"],
    ["#preise", "Preise"],
    ["#rechner", "Preisrechner"],
    ["#termin", "Termin"],
    ["#kontakt", "Kontakt"]
  ]
    .map(([href, label]) => `<a href="${href}" class="text-sm font-medium text-muted-foreground transition-colors hover:text-primary">${label}</a>`)
    .join("");

  const placeholder = (id, label) =>
    `<section id="${id}" class="zm-section" aria-busy="true" aria-label="${label}"><div class="mx-auto max-w-6xl px-5"><div class="h-24 w-48 rounded-md bg-muted/70" aria-hidden="true"></div><div class="mt-6 h-56 rounded-xl border border-border bg-card/60" aria-hidden="true"></div></div></section>`;

  // React-18-Suspense-Marker: App.jsx hydriert <Suspense> um die Routes.
  // Ohne die Kommentar-Marker <!--$--> … <!--/$--> meldet React
  // "Hydration failed because the server rendered HTML didn't match
  // the client" (updateSuspenseComponent/tryToClaimNextHydratableInstance).
  // Der Toaster-Div liegt AUSSERHALB der Grenze und bekommt keine Marker.
  return (
    `<!--$--><div class="min-h-screen bg-background">` +
    `<a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-lg focus:ring-2 focus:ring-ring focus:ring-offset-2">Zum Inhalt springen</a>` +
    `<header class="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-md"><nav class="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">` +
    `<a href="/" class="shrink-0 whitespace-nowrap font-display text-xl font-semibold tracking-tight text-foreground">ZM <span class="hidden text-primary lg:inline">– Handwerk &amp; Montage</span></a>` +
    `<div class="hidden items-center gap-5 lg:gap-7 md:flex"><div class="relative"><button class="flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary" aria-expanded="false" aria-haspopup="true">Leistungen${icon("chevron-down", "h-4 w-4 transition-transform")}</button></div>` +
    navLinks +
    `<a href="${tel}" class="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background">${icon("phone", "h-4 w-4")} Anrufen</a></div>` +
    `<button class="md:hidden" aria-label="Menü">${icon("menu", "h-6 w-6")}</button>` +
    `</nav></header>` +
    `<main id="main"><section class="relative overflow-hidden border-b border-border/60 bg-background">` +
    `<div aria-hidden="true" class="pointer-events-none absolute inset-x-0 top-0 h-[30rem] bg-[radial-gradient(70%_100%_at_15%_0%,hsl(var(--primary)/0.12),transparent_70%)]"></div>` +
    `<div class="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-14 md:grid-cols-[1.05fr_0.95fr] md:gap-16 md:py-24"><div>` +
    `<p class="zm-eyebrow">${esc(d.hero_badge)}</p>` +
    `<h1 class="font-display text-[2.5rem] font-semibold leading-[1.06] tracking-tight text-foreground sm:text-5xl md:text-[3.6rem]">${esc(d.hero_title)}<span class="mt-2 block text-primary">${esc(d.hero_highlight)}</span><span class="mt-4 block font-body text-lg font-medium leading-snug text-muted-foreground sm:text-xl">${esc(d.hero_title_suffix)}</span></h1>` +
    `<p class="mt-6 max-w-lg whitespace-pre-line leading-relaxed text-muted-foreground">${esc(d.hero_subtitle)}</p>` +
    `<div class="mt-8 flex flex-wrap items-center gap-3">` +
    `<a href="#termin" class="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 text-sm font-semibold text-background transition hover:-translate-y-0.5 hover:bg-foreground/90 active:translate-y-0 sm:w-auto">${icon("calendar", "h-4 w-4")} Termin buchen</a>` +
    `<a href="#rechner" class="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-border px-6 text-sm font-semibold text-foreground transition hover:-translate-y-0.5 hover:border-primary hover:text-primary active:translate-y-0 sm:w-auto">Preis berechnen ${icon("arrow-right", "h-4 w-4")}</a>` +
    `</div>` +
    `<dl class="mt-10 grid gap-x-6 gap-y-4 border-t border-border/70 pt-6 text-sm sm:grid-cols-2">` +
    `<div><dt class="flex items-center gap-2.5 font-medium text-foreground">${icon("car", "h-4 w-4 shrink-0 text-primary", ' aria-hidden="true"')}Anfahrt kostenlos</dt><dd class="pl-[26px] text-muted-foreground">in ganz Berlin</dd></div>` +
    `<div><dt class="flex items-center gap-2.5 font-medium text-foreground">${icon("clock", "h-4 w-4 shrink-0 text-primary", ' aria-hidden="true"')}Mo – So, 8 – 18 Uhr</dt><dd class="pl-[26px] text-muted-foreground">feste Termine</dd></div>` +
    `</dl>` +
    `<a href="${tel}" class="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-foreground transition hover:text-primary">${icon("phone", "h-4 w-4 text-primary")} ${esc(d.phone)}</a>` +
    `</div><div class="relative mx-auto w-full max-w-md"><div aria-hidden="true" class="absolute -inset-3 rounded-[1.75rem] border border-primary/25"></div>` +
    `<div class="relative overflow-hidden rounded-2xl border border-border bg-card shadow-[0_30px_60px_-45px_rgba(48,38,22,0.65)]">` +
    `<img src="/logo-800.webp" srcset="/logo-480.webp 480w, /logo-800.webp 800w" sizes="(min-width: 768px) 448px, 90vw" width="800" height="800" fetchpriority="high" decoding="async" alt="ZM – Handwerk &amp; Montage Berlin" class="h-auto w-full"></div></div>` +
    `</div></section>` +
    placeholder("kategorien", "Leistungsbereiche") +
    placeholder("leistungen", "Leistungen") +
    placeholder("ablauf", "Ablauf") +
    placeholder("bewertungen", "Kundenstimmen") +
    placeholder("preise", "Preise") +
    placeholder("rechner", "Preisrechner") +
    placeholder("termin", "Termin buchen") +
    `</main>` +
    `<footer id="kontakt" class="bg-foreground text-background" aria-busy="true" aria-label="Kontakt und Rechtliches"><div class="mx-auto max-w-6xl px-5 py-14"><div class="h-24 w-52 rounded-md bg-background/15" aria-hidden="true"></div><div class="mt-6 h-40 rounded-xl bg-background/10" aria-hidden="true"></div></div></footer>` +
    `</div><!--/$-->` +
    // Toaster (Radix Toast Provider + Viewport) wird von App.jsx immer gerendert.
    `<div class="fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]"><div class="fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]"></div></div>`
  );
}

// ---------- 2. SPA-Fallback und echte Verzeichnisse ----------
// Zuerst die unveränderte App-Hülle (ohne Startseiten-Vorschau) kopieren:
// Admin-, Status- und 404-Seite dürfen die Home-Vorschau nicht enthalten,
// weil dort eine andere Route gerendert wird.
let rawHtml = readFileSync("dist/index.html", "utf8");

try {
  copyFileSync("dist/index.html", "dist/404.html");
  console.log("dist/404.html erstellt");
} catch (err) {
  console.error("Konnte 404.html nicht erstellen:", err.message);
  process.exitCode = 1;
}

// Kunden- und Admin-Routen als echte Verzeichnisse ausliefern, damit sie
// HTTP 200 statt 404 bekommen (GitHub Pages kennt keine Rewrites).
const ROUTES = ["termin-status", "admin"];
for (const route of ROUTES) {
  try {
    mkdirSync(`dist/${route}`, { recursive: true });
    copyFileSync("dist/index.html", `dist/${route}/index.html`);
    console.log(`dist/${route}/index.html erstellt`);
  } catch (err) {
    console.error(`Konnte dist/${route}/index.html nicht erstellen:`, err.message);
    process.exitCode = 1;
  }
}

// ---------- 3. Startseite: Vorschau einsetzen und CSS inline ----------
let html = rawHtml;

if (html.includes('<div id="root"></div>')) {
  html = html.replace('<div id="root"></div>', `<div id="root">${buildPreview()}</div>`);
} else {
  console.warn("Warnung: <div id=\"root\"></div> nicht gefunden – Vorschau nicht eingesetzt.");
}

// Render-blockierendes CSS als <style> einbetten: spart einen eigenen
// Netzwerkaufruf und beschleunigt den ersten Aufbau (FCP/LCP).
const cssLink = html.match(/<link rel="stylesheet"[^>]*href="(\/assets\/index-[^"]+\.css)"[^>]*>/);
if (cssLink) {
  const css = readFileSync(`dist${cssLink[1]}`, "utf8");
  if (!css.includes("</style")) {
    html = html.replace(cssLink[0], `<style>${css}</style>`);
    console.log("CSS inline eingebettet:", cssLink[1]);
  }
}

writeFileSync("dist/index.html", html);
