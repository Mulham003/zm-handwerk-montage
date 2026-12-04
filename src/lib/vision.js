// Lokale Foto-Analyse – läuft komplett im Browser, ohne Server, ohne API-Key.
// Die Bilder verlassen das Gerät des Kunden nie (Datenschutz als Feature).
//
// Heuristische Prüfungen (64×64-Minitur des Bildes):
//  - Helligkeit (0–255): dunkel / überstrahlt / gut beleuchtet
//  - Schärfe-Index (mittlere Grauwert-Gradienten): Details erkennbar / wenig Kontraste
//  - Farbsättigung + Format als Zusatzinfo für die Aufwandseinschätzung
//
// Die Analyse beeinflusst den Preis NICHT automatisch – sie erzeugt Hinweise
// für den Betrieb und bittet bei schlechten Aufnahmen um ein besseres Foto.

export async function analyzePhoto(dataUrl) {
  const img = await loadImage(dataUrl);

  const S = 64;
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, S, S);
  const { data } = ctx.getImageData(0, 0, S, S);

  const gray = new Float32Array(S * S);
  let brightSum = 0;
  let satSum = 0;
  for (let i = 0; i < S * S; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const l = 0.299 * r + 0.587 * g + 0.114 * b;
    gray[i] = l;
    brightSum += l;
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    satSum += mx === 0 ? 0 : (mx - mn) / mx;
  }
  const brightness = brightSum / (S * S); // 0..255
  const saturation = satSum / (S * S); // 0..1

  // Schärfe: mittlere Gradientenstärke (Sobel-artig, ohne Gewichtung)
  let gradSum = 0;
  for (let y = 1; y < S - 1; y++) {
    for (let x = 1; x < S - 1; x++) {
      const gx = gray[y * S + x + 1] - gray[y * S + x - 1];
      const gy = gray[(y + 1) * S + x] - gray[(y - 1) * S + x];
      gradSum += Math.abs(gx) + Math.abs(gy);
    }
  }
  const sharpness = gradSum / ((S - 2) * (S - 2)); // ~0..60

  const tags = [];
  let ok = true;
  if (brightness < 60) {
    tags.push("dunkel – bitte besser ausleuchten");
    ok = false;
  } else if (brightness > 195) {
    tags.push("überstrahlt (Fenster/Blitz?)");
    ok = false;
  } else {
    tags.push("gut beleuchtet");
  }
  if (sharpness < 5) {
    tags.push("wenig Kontraste – evtl. unscharf");
    ok = false;
  } else if (sharpness > 16) {
    tags.push("viele Details erkennbar");
  } else {
    tags.push("Details ausreichend");
  }

  return {
    brightness: Math.round(brightness),
    sharpness: Math.round(sharpness * 10) / 10,
    saturation: Math.round(saturation * 100) / 100,
    resolution: `${img.width}×${img.height}`,
    aspect: img.width >= img.height ? "Querformat" : "Hochformat",
    tags,
    ok
  };
}

/** Zusammenfassung aller Foto-Checks als Text (für Buchung/Admin). */
export function summarizeAnalyses(list) {
  if (!list.length) return "";
  const good = list.filter((a) => a.ok).length;
  const parts = [`${good} von ${list.length} Foto(s) gut verwertbar`];
  const problems = list.flatMap((a) => a.tags.filter((t) => t.includes("bitte") || t.includes("evtl.") || t.includes("überstrahlt")));
  if (problems.length) parts.push(`Hinweise: ${[...new Set(problems)].join("; ")}`);
  return `Foto-Check: ${parts.join(" – ")}`;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Bild konnte nicht gelesen werden."));
    img.src = src;
  });
}
