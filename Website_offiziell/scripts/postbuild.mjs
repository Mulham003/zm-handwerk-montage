import { copyFileSync, mkdirSync } from "node:fs";

// SPA-Fallback: index.html als 404.html kopieren (plattformunabhängig).
// Netlify nutzt _redirects, GitHub Pages nutzt 404.html für Client-Routen.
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
