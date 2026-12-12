import { copyFileSync } from "node:fs";

// SPA-Fallback: index.html als 404.html kopieren (plattformunabhängig).
// Netlify nutzt _redirects, GitHub Pages nutzt 404.html für Client-Routen.
try {
  copyFileSync("dist/index.html", "dist/404.html");
  console.log("dist/404.html erstellt");
} catch (err) {
  console.error("Konnte 404.html nicht erstellen:", err.message);
  process.exitCode = 1;
}
