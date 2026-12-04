// Design-Farben (Theme) per Admin-KI-Befehl – z. B. »hintergrund grün«.
// Technik: Die Website nutzt Tailwind-CSS-Variablen (HSL-Kanäle, siehe index.css).
// Diese Variablen werden hier per <style>-Tag überschrieben und in
// localStorage (zmhw_theme) gesichert – auch Teil des GitHub-Backups
// (site-data.json → Besucher-Übernahme beim Start).
// Defensive Paletten: Alle Farben bleiben lesbar (Text dunkel auf hell bzw. invertiert dunkel).

const THEME_KEY = "zmhw_theme";

/** Farb-Hits: norm-deutsche Muster (ä→ae etc. passiert im Aufrufer) + separate arabische Aliase. */
export const COLOR_WORDS = [
  { key: "gruen", hue: 150, sat: 38, re: /gruen(e[nemr]?s?)?\b|green\b/, label: "Grün", labelAr: "أخضر" },
  { key: "blau", hue: 215, sat: 38, re: /blau(e[nemr]?s?)?\b|blue\b/, label: "Blau", labelAr: "أزرق" },
  { key: "rot", hue: 355, sat: 30, re: /rot(e[nemr]?s?)?\b|red\b/, label: "Rot", labelAr: "أحمر" },
  { key: "orange", hue: 28, sat: 42, re: /orange\b/, label: "Orange", labelAr: "برتقالي" },
  { key: "gelb", hue: 48, sat: 42, re: /gelb(e[nemr]?s?)?\b/, label: "Gelb", labelAr: "أصفر" },
  { key: "tuerkis", hue: 180, sat: 34, re: /tuerkis\b|turkis\b|teal\b/, label: "Türkis", labelAr: "فيروزي" },
  { key: "lila", hue: 262, sat: 24, re: /lila\b|violett\b|purpur\b/, label: "Lila", labelAr: "بنفسجي" },
  { key: "rosa", hue: 345, sat: 38, re: /rosa\b|pink\b/, label: "Rosa", labelAr: "وردي" },
  { key: "grau", hue: 30, sat: 8, re: /grau(e[nemr]?s?)?\b|gray\b|grey\b/, label: "Grau", labelAr: "رمادي" },
  { key: "braun", hue: 28, sat: 22, re: /braun(e[nemr]?s?)?\b/, label: "Braun", labelAr: "بني" },
  { key: "weiss", hue: 210, sat: 8, re: /weiss\b|white\b/, label: "Weiß", labelAr: "أبيض" },
  // Arabische Farbnamen (normAr-Form beibehalten): zusätzlich getestet im Aufrufer
  { key: "gruen", hue: 150, sat: 38, re: /[أا]خضر/, label: "Grün", labelAr: "أخضر" },
  { key: "blau", hue: 215, sat: 38, re: /[أا]زرق/, label: "Blau", labelAr: "أزرق" },
  { key: "rot", hue: 355, sat: 30, re: /[أا]حمر/, label: "Rot", labelAr: "أحمر" },
  { key: "orange", hue: 28, sat: 42, re: /برتقالي/, label: "Orange", labelAr: "برتقالي" },
  { key: "gelb", hue: 48, sat: 42, re: /[أا]صفر/, label: "Gelb", labelAr: "أصفر" },
  { key: "tuerkis", hue: 180, sat: 34, re: /فيروزي/, label: "Türkis", labelAr: "فيروزي" },
  { key: "lila", hue: 262, sat: 24, re: /بنفسجي/, label: "Lila", labelAr: "بنفسجي" },
  { key: "rosa", hue: 345, sat: 38, re: /[زو]هري|وردي/, label: "Rosa", labelAr: "وردي" },
  { key: "grau", hue: 30, sat: 8, re: /رمادي/, label: "Grau", labelAr: "رمادي" },
  { key: "braun", hue: 28, sat: 22, re: /\bبني\b/, label: "Braun", labelAr: "بني" },
  { key: "weiss", hue: 210, sat: 8, re: /[أا]بيض/, label: "Weiß", labelAr: "أبيض" }
];

/** Defensive Paletten je Farbe: hell (Standard) und dunkel (bei Wort „dunkel"). */
export function paletteFor(hue, sat) {
  return {
    hell: {
      background: `${hue} ${sat}% 93%`,
      foreground: `${hue} 50% 9%`,
      card: `${hue} 40% 97%`,
      "card-foreground": `${hue} 50% 9%`,
      popover: `${hue} 40% 97%`,
      "popover-foreground": `${hue} 50% 9%`,
      muted: `${hue} 26% 87%`,
      "muted-foreground": `${hue} 20% 33%`,
      secondary: `${hue} 30% 76%`,
      "secondary-foreground": `${hue} 50% 11%`,
      accent: `${hue} 34% 72%`,
      "accent-foreground": `${hue} 50% 11%`,
      input: `${hue} 28% 78%`,
      border: `${hue} 24% 74%`
    },
    dunkel: {
      background: `${hue} 42% 12%`,
      foreground: `${hue} 45% 92%`,
      card: `${hue} 38% 16%`,
      "card-foreground": `${hue} 45% 92%`,
      popover: `${hue} 38% 16%`,
      "popover-foreground": `${hue} 45% 92%`,
      muted: `${hue} 20% 23%`,
      "muted-foreground": `${hue} 24% 72%`,
      secondary: `${hue} 26% 29%`,
      "secondary-foreground": `${hue} 45% 90%`,
      accent: `${hue} 26% 32%`,
      "accent-foreground": `${hue} 45% 90%`,
      input: `${hue} 20% 25%`,
      border: `${hue} 18% 29%`
    }
  };
}

/** Farbe in normalisiertem Text finden (deutsche + arabische Namen). */
export function findColorWord(tb) {
  if (!tb) return null;
  for (const c of COLOR_WORDS) {
    if (c.re.test(tb)) return c;
  }
  return null;
}

/* ---------- Speichern & Anwenden ---------- */

export function getThemeVars() {
  try {
    const raw = JSON.parse(localStorage.getItem(THEME_KEY) || "null");
    return raw && typeof raw === "object" ? raw : null;
  } catch {
    return null;
  }
}

export function saveThemeVars(vars) {
  try {
    if (vars && typeof vars === "object" && Object.keys(vars).length) {
      localStorage.setItem(THEME_KEY, JSON.stringify(vars));
    } else {
      localStorage.removeItem(THEME_KEY);
    }
  } catch {
    // ignore
  }
}

export function clearTheme() {
  saveThemeVars(null);
  applyStoredTheme();
}

function styleBlock(vars) {
  const body = Object.entries(vars)
    .map(([k, v]) => `--${k}: ${v};`)
    .join(" ");
  return `#root, :root { ${body} }`;
}

/** Überschreibung in den <head> schreiben (id-vergeben → ersetzen statt stapeln). */
export function applyStoredTheme() {
  const vars = getThemeVars();
  const id = "zm-theme-overrides";
  let el = document.getElementById(id);
  if (!vars || !Object.keys(vars).length) {
    if (el) el.remove();
    return false;
  }
  if (!el) {
    el = document.createElement("style");
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = styleBlock(vars);
  return true;
}

/** Farbe einstellen (mit Rückgabe-Info für die Antwort der KI). */
export function applyPalette(entry, variant) {
  const pal = paletteFor(entry.hue, entry.sat);
  const vars = pal[variant === "dunkel" ? "dunkel" : "hell"];
  saveThemeVars(vars);
  applyStoredTheme();
  return { vars, variant: variant === "dunkel" ? "dunkel" : "hell" };
}
