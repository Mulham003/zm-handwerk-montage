// Recherche-Modul der Admin-KI – ohne Server und ohne API-Keys (bleibt statisch).
// Genutzt werden frei zugängliche Quellen mit offenem CORS:
//  • Wikipedia-Suche (Api mit origin=*) – erkennt automatisch Deutsch/Arabisch
//  • Open-Meteo Wetter für Berlin (kostenlos, ohne Key)
//  • Deeplinks zu Suchen (Google/Shops/YouTube) – öffnen in neuen Tabs.
// Achtung: Bei/gegen Konkurrenz-/Suche-Daten: reine Leistung, keine Tracking-Cookies.

const AR_CHAR = /[\u0600-\u06FF]/;

/** Spracherkennung: "ar" sobald arabisch-erkannte Zeichen vorkommen, sonst "de". */
export function detectLang(text) {
  return AR_CHAR.test(String(text || "")) ? "ar" : "de";
}

const AR_DIGITS = {
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
  "۰": "0", "۱": "1", "۲": "2", "۳": "3", "۴": "4", "۵": "5", "۶": "6", "۷": "7", "۸": "8", "۹": "9"
};

/** Arabic-indische Ziffern (٠-٩ / ۰-۹) → Westernziffern; sonst Text unverändert. */
export function toWesternDigits(s) {
  return String(s || "").replace(/[٠-٩۰-۹]/g, (d) => AR_DIGITS[d] || d);
}

/** Arabic leicht normalisieren (Hamza-Formen, Ta-Marbuta, Diakritika, Tatweel). */
export function normAr(s) {
  return String(s || "")
    .replace(/[\u064B-\u0652\u0640]/g, "") // Harakat + Tashkeel
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي");
}

/* ---------- Wikipedia ---------- */

function stripHtml(s) {
  return String(s || "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

export async function wikiSearch(query) {
  const lang = AR_CHAR.test(query) ? "ar" : "de";
  const url =
    `https://${lang}.wikipedia.org/w/api.php?action=query&list=search` +
    `&srsearch=${encodeURIComponent(query)}&format=json&origin=*&srlimit=3`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Wikipedia HTTP ${res.status}`);
  const data = await res.json();
  const hits = ((data && data.query && data.query.search) || []).map((h) => ({
    title: h.title,
    snippet: stripHtml(h.snippet),
    url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(String(h.title).replace(/ /g, "_"))}`
  }));
  return hits;
}

/* ---------- Wetter (Open-Meteo, Berlin) ---------- */

const WEATHER_CODES = {
  0: { de: "Klarer Himmel", ar: "سماء صافية" },
  1: { de: "Überwiegend klar", ar: "صافٍ في الغالب" },
  2: { de: "Teils bewölkt", ar: "غائم جزئياً" },
  3: { de: "Bedeckt", ar: "غائم" },
  45: { de: "Nebel", ar: "ضباب" },
  48: { de: "Reifnebel", ar: "ضباب متجمد" },
  51: { de: "Leichter Sprühregen", ar: "رذاذ خفيف" },
  53: { de: "Sprühregen", ar: "رذاذ" },
  55: { de: "Dichter Sprühregen", ar: "رذاذ كثيف" },
  61: { de: "Leichter Regen", ar: "مطر خفيف" },
  63: { de: "Regen", ar: "مطر" },
  65: { de: "Starker Regen", ar: "مطر غزير" },
  66: { de: "Gefrierender Regen", ar: "مطر متجمد" },
  71: { de: "Leichter Schneefall", ar: "ثلج خفيف" },
  73: { de: "Schneefall", ar: "ثلج" },
  75: { de: "Starker Schneefall", ar: "ثلج كثيف" },
  77: { de: "Schneegriesel", ar: "حبيبات ثلج" },
  80: { de: "Leichte Schauer", ar: "زخات خفيفة" },
  81: { de: "Schauer", ar: "زخات مطر" },
  82: { de: "Heftige Schauer", ar: "زخات غزيرة" },
  85: { de: "Schneeschauer", ar: "زخات ثلج" },
  86: { de: "Starke Schneeschauer", ar: "زخات ثلج كثيفة" },
  95: { de: "Gewitter", ar: "عاصفة رعدية" },
  96: { de: "Gewitter mit Hagel", ar: "عاصفة رعدية مع برد" },
  99: { de: "Schweres Gewitter", ar: "عاصفة رعدية شديدة" }
};

function codeLabel(c, lang) {
  const e = WEATHER_CODES[c] || { de: `Code ${c}`, ar: `رمز ${c}` };
  return lang === "ar" ? e.ar : e.de;
}

export async function weatherForecast(days = 3) {
  const d = Math.min(Math.max(days, 1), 7);
  const url =
    "https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.405" +
    "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max" +
    `&timezone=Europe%2FBerlin&forecast_days=${d}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Wetter HTTP ${res.status}`);
  const data = await res.json();
  const daily = (data && data.daily) || {};
  const out = [];
  for (let i = 0; i < (daily.time || []).length; i++) {
    out.push({
      date: daily.time[i],
      code: daily.weather_code?.[i] ?? 0,
      tMax: Math.round(daily.temperature_2m_max?.[i] ?? 0),
      tMin: Math.round(daily.temperature_2m_min?.[i] ?? 0),
      rain: daily.precipitation_probability_max?.[i] ?? 0,
      wind: Math.round(daily.wind_speed_10m_max?.[i] ?? 0)
    });
  }
  return out;
}

/** Wetterzeile(n) als Text für Antwort/Briefing. */
export function formatWeather(list, lang, count = 2) {
  const names = lang === "ar" ? ["اليوم", "غداً", "الأيام التالية"] : ["Heute", "Morgen", "Danach"];
  const lines = list.slice(0, Math.max(1, count)).map((d, i) => {
    const name = lang === "ar" ? (i === 0 ? names[0] : i === 1 ? names[1] : names[2]) : names[Math.min(i, 2)];
    return (
      `${name}: ${codeLabel(d.code, lang)}, ${d.tMax}°/${d.tMin}°, ` +
      (lang === "ar" ? `مطر ${d.rain}%` : `Regen ${d.rain}%`) +
      `, ${d.wind} km/h`
    );
  });
  return lines.join("\n");
}

/* ---------- Such-Deeplinks ---------- */

/**
 * Baue Direktlinks zu Shops & Suchmaschinen. Shops mit "site:"-Fallback via
 * Google-Suche, damit die Links immer funktionieren (kein Track-and-Trace).
 */
export function buildSearchLinks(query, lang = "de") {
  const q = encodeURIComponent(String(query || "").trim());
  const g = (site) => (site ? `https://www.google.com/search?q=${encodeURIComponent("site:" + site + " " + query)}&num=10` : `https://www.google.com/search?q=${q}`);
  return [
    { label: lang === "ar" ? "بحث Google" : "Google", url: g("") },
    { label: "Google Shopping", url: `https://www.google.com/search?tbm=shop&q=${q}` },
    { label: "Amazon.de", url: `https://www.amazon.de/s?k=${q}` },
    { label: "Hornbach", url: g("hornbach.de") },
    { label: "OBI", url: g("obi.de") },
    { label: lang === "ar" ? "كلاين أنزيغن (أعلانات)" : "kleinanzeigen.de", url: g("kleinanzeigen.de") },
    { label: "YouTube", url: `https://www.youtube.com/results?search_query=${q}` }
  ];
}
