// Lokaler Preisrechner – kalkuliert transparent nach der veröffentlichten Preisliste.
// Tarife (Stand 10/2026), Endpreise – gemäß § 19 UStG wird keine Umsatzsteuer berechnet.
//
//  Montage 70 €/h · Hausmeister 60 €/h · Elektro 85 €/h · Alarm-/Sicherheitstechnik 105 €/h
//  Besichtigung 50 € (bis 30 min, +5 € je weitere 10 min) · Küchenmontage 200 €/lfm
//  Anfahrt kostenlos (Berlin) · Mindestbuchung 1 h · danach je angefangene 15 Minuten
export const RATES = {
  montage: 70,
  hausmeister: 60,
  elektro: 85,
  sicherheit: 105,
  travelFlat: 0, // Anfahrt kostenlos – bewusstes Verkaufsargument
  minHours: 1,
  roundMinutes: 15,
  rushFactor: 1.2
};

// Katalog für den Preisrechner und das Buchungsformular.
// type: "hourly" (€ je Stunde · Menge = Stunden) | "fixed" (€ je Stück · Menge = Anzahl)
//       | "perMeter" (€ je lfm · Menge = Meter) | "perArea" (€ je m² · Menge = m², Ab-Preis)
//       | "inspection" (50 € bis 30 min · Menge = Minuten, danach +5 € je 10 min)
export const PRICE_ITEMS = [
  // Besichtigung
  { id: "besichtigung", group: "Besichtigung", name: "Besichtigung / Kostenvoranschlag vor Ort", type: "inspection", price: 50, hint: "50 € bis 30 min, je weitere 10 min +5 € · inkl. Anfahrt" },
  // Montage & Hausmeister
  { id: "montage", group: "Montage & Möbelaufbau", name: "Montage & Möbelaufbau", type: "hourly", price: RATES.montage, hint: "70 €/h je Monteur" },
  { id: "hausmeister", group: "Montage & Möbelaufbau", name: "Hausmeister- & Kleinreparaturen", type: "hourly", price: RATES.hausmeister, hint: "60 €/h" },
  // Maler
  { id: "maler", group: "Maler & Spachtelarbeiten", name: "Maler- & Spachtelarbeiten (inkl. Raufasertapeten)", type: "hourly", price: 60, hint: "60 €/h · Raufaser inklusive, Material extra" },
  // Küche & Arbeitsplatten
  { id: "kueche", group: "Küche & Arbeitsplatten", name: "Küchenmontage (alle Küchen)", type: "perMeter", price: 200, hint: "200 €/lfm inkl. örtlicher Anfahrt" },
  { id: "kueche-anschluss", group: "Küche & Arbeitsplatten", name: "Anschlusspaket Wasser + Elektro", type: "fixed", price: 100, hint: "100 € je Küchenauftrag" },
  { id: "platte-neu", group: "Küche & Arbeitsplatten", name: "Arbeitsplatte montieren (ab 2,40 m)", type: "perMeter", price: 80, hint: "80 €/lfm, Material extra" },
  { id: "platte-hpl", group: "Küche & Arbeitsplatten", name: "HPL/Laminat-Arbeitsplatte austauschen", type: "perMeter", price: 80, hint: "80 €/lfm inkl. Entsorgung" },
  { id: "platte-holz", group: "Küche & Arbeitsplatten", name: "Massivholz-Arbeitsplatte austauschen", type: "perMeter", price: 120, hint: "120 €/lfm inkl. Entsorgung" },
  { id: "altkueche", group: "Küche & Arbeitsplatten", name: "Altküche abbauen und entsorgen", type: "perMeter", price: 120, hint: "120 €/lfm inkl. Entsorgung" },
  // Elektro & Geräteservice
  { id: "elektro", group: "Elektro & Geräteservice", name: "Elektroarbeiten (Stundensatz)", type: "hourly", price: RATES.elektro, hint: "85 €/h" },
  { id: "waschmaschine", group: "Elektro & Geräteservice", name: "Waschmaschine anschließen", type: "fixed", price: 80, hint: "80 € inkl. Anfahrt" },
  { id: "waschmaschine-ub", group: "Elektro & Geräteservice", name: "Waschmaschine ein-/unterbauen", type: "fixed", price: 100, hint: "100 € inkl. Anfahrt" },
  { id: "geschirrspueler", group: "Elektro & Geräteservice", name: "Geschirrspüler anschließen", type: "fixed", price: 80, hint: "80 € inkl. Anfahrt" },
  { id: "geschirrspueler-ub", group: "Elektro & Geräteservice", name: "Geschirrspüler ein-/unterbauen", type: "fixed", price: 100, hint: "100 € inkl. Anfahrt" },
  { id: "herd", group: "Elektro & Geräteservice", name: "Elektroherd anschließen", type: "fixed", price: 100, hint: "100 € an vorhandener Dose" },
  { id: "sicherheit", group: "Elektro & Geräteservice", name: "Alarm- & Sicherheitstechnik", type: "hourly", price: RATES.sicherheit, hint: "105 €/h" },
  // Außen & Garten
  { id: "zaun-abbau", group: "Außen & Garten", name: "Alten Zaun demontieren + entsorgen", type: "perMeter", price: 40, hint: "40 €/lfm inkl. Entsorgung" },
  { id: "zaun-bau", group: "Außen & Garten", name: "Zaun aufbauen / austauschen", type: "hourly", price: RATES.montage, hint: "70 €/h, Material extra" },
  // Bodenrückbau
  { id: "boden", group: "Bodenrückbau", name: "Bodenbelag aufnehmen und entsorgen", type: "perArea", price: 8, hint: "ab 8 €/m², je nach Belag" },
  { id: "sonstiges", group: "Sonstiges", name: "Sonstiges / nicht aufgeführt", type: "hourly", price: RATES.montage, hint: "70 €/h Montageansatz" }
];

// Einheiten je Typ
export const UNIT_LABEL = {
  hourly: "Stunden",
  fixed: "Stück",
  perMeter: "lfm",
  perArea: "m²",
  inspection: "Minuten"
};

// Preis-Überschreibungen (vom Admin-Assistenten gesetzt, localStorage).
// Der Code bleibt Quelle der Wahrheit; Überschreibungen werden beim Laden angewendet –
// nach einer Änderung lädt die Seite neu (macht der Assistent automatisch).
const OVERRIDE_KEY = "zmhw_price_overrides";

export function loadPriceOverrides() {
  try {
    return JSON.parse(localStorage.getItem(OVERRIDE_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

export function savePriceOverrides(overrides) {
  try {
    localStorage.setItem(OVERRIDE_KEY, JSON.stringify(overrides || {}));
  } catch {
    // localStorage nicht verfügbar – Überschreibung bleibt wirkungslos
  }
}

export function applyPriceOverrides() {
  const ov = loadPriceOverrides();
  for (const item of PRICE_ITEMS) {
    // Original merken, damit Rücknahme eines Overrides wieder die Code-Preise herstellt
    const orig = ORIGINAL_PRICES[item.id];
    const p = typeof ov[item.id] === "number" && ov[item.id] > 0 ? ov[item.id] : orig;
    if (typeof p === "number" && p > 0) item.price = p;
  }
  if (ov.rates && typeof ov.rates === "object") {
    for (const k of Object.keys(RATES)) {
      const v = ov.rates[k];
      RATES[k] = typeof v === "number" && v > 0 ? v : ORIGINAL_RATES[k];
    }
  }
}

// Snapshots der Code-Werte (vor dem ersten Anwenden von Overrides)
const ORIGINAL_PRICES = Object.fromEntries(PRICE_ITEMS.map((i) => [i.id, i.price]));
const ORIGINAL_RATES = { ...RATES };

applyPriceOverrides();

const round15 = (hours) => Math.max(Math.round(hours / (RATES.roundMinutes / 60)) * (RATES.roundMinutes / 60), RATES.minHours);

function parseNumber(value) {
  if (value === null || value === undefined) return null;
  const normalized = String(value).replace(",", ".").replace(/[^0-9.]/g, "");
  if (!normalized) return null;
  const n = Number(normalized);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/**
 * Kalkuliert ein unverbindliches Angebot.
 * jobs: [{ itemId, quantity, description? }]
 * options: { urgency: "normal" | "eilig", location: string, materialCost?: number }
 */
export function calculateEstimate(jobs, options = {}) {
  const rush = options.urgency === "eilig";
  const materialCost = Math.max(0, Number(options.materialCost) || 0);
  const breakdown = [];
  let laborCost = 0;
  let fixedCost = 0;
  let estimatedHours = 0;

  for (const job of jobs) {
    const item = PRICE_ITEMS.find((x) => x.id === job.itemId) || null;
    const name = item ? item.name : String(job.name || "Auftrag");
    const qty = parseNumber(job.quantity) || null;
    let lineCost = 0;
    let lineHours = 0;
    let label = name;

    if (item && item.type === "hourly") {
      lineHours = round15(qty || 1);
      lineCost = lineHours * item.price;
      laborCost += lineCost;
      if (qty && qty !== 1) label = `${name} × ${qty} h`;
    } else if (item && item.type === "inspection") {
      const minutes = Math.max(10, Math.round(qty || 30));
      const extraBlocks = Math.max(0, Math.ceil((minutes - 30) / 10));
      lineCost = item.price + extraBlocks * 5;
      fixedCost += lineCost;
      label = `${name} (${minutes} min${extraBlocks ? " · +5 € je 10 min" : ""})`;
    } else if (item) {
      // "fixed", "perMeter", "perArea": Stück-/Meter-/Flächenpreis × Menge
      // Optionaler Einheitspreis je Auftrag (z. B. Bodenrückbau je Belag).
      const unitPrice = Number.isFinite(job.unitPrice) ? job.unitPrice : item.price;
      const qtyN = qty || 1;
      lineCost = qtyN * unitPrice;
      fixedCost += lineCost;
      label = `${name}${job.unitNote ? ` – ${job.unitNote}` : ""}`;
      if (qtyN !== 1) label += ` × ${qtyN} ${UNIT_LABEL[item.type]}`;
    } else {
      // Unbekannte Leistung: Montage-Stundensatz, Menge als Stunden interpretiert
      lineHours = round15(qty || 1);
      lineCost = lineHours * RATES.montage;
      laborCost += lineCost;
    }

    estimatedHours += lineHours;
    breakdown.push({
      item: label,
      cost: Math.round(lineCost * 100) / 100,
      hours: lineHours
    });
  }

  let total = laborCost + fixedCost;
  if (rush) {
    const extra = (laborCost + fixedCost) * (RATES.rushFactor - 1);
    if (extra > 0) breakdown.push({ item: "Eilauftrag (+20 %)", cost: Math.round(extra * 100) / 100, hours: 0 });
    total *= RATES.rushFactor;
  }

  const location = (options.location || "").trim();
  const inBerlin = !location || /berlin/i.test(location);
  // Anfahrt ist kostenlos – bewusst kein Kostenposten mehr.
  const travelCost = 0;

  if (materialCost) {
    breakdown.push({ item: "Material (Kundenschätzung)", cost: materialCost, hours: 0 });
    total += materialCost;
  }

  const notes = [
    "Unverbindliche Schätzung auf Basis der veröffentlichten Preisliste.",
    `Mindestberechnung ${RATES.minHours} h, danach je angefangene ${RATES.roundMinutes} Minuten.`,
    "Materialkosten sind nur enthalten, wenn Sie oben eine Schätzung eingetragen haben – andernfalls nach Verbrauch.",
    inBerlin
      ? "Anfahrt innerhalb des Berliner Einsatzgebiets kostenlos – ausgenommen reine Besichtigungen bzw. Anfahrten ohne Auftragserledigung (pauschal 50 € inkl. Anfahrt)."
      : "Einsatzort außerhalb Berlins: Anfahrt nach Absprache – bitte telefonisch kurz klären.",
    "Verbindlichen Festpreis erhalten Sie nach kurzer Auftragsprüfung."
  ].join(" ");

  return {
    estimatedHours: Math.round(estimatedHours * 100) / 100,
    laborCost: Math.round((laborCost + fixedCost) * 100) / 100,
    travelCost,
    travelHours: 0,
    materialCost,
    totalCost: Math.round(total * 100) / 100,
    breakdown,
    notes
  };
}

/** Buchungs-Schätzung anhand von Leistung + optionalem Mengen-Feld. */
export function estimateForBooking(serviceName, quantity, urgency, location) {
  const item = PRICE_ITEMS.find((x) => x.name === serviceName);
  if (item) {
    return calculateEstimate([{ itemId: item.id, quantity: quantity || 1 }], { urgency, location });
  }
  return null;
}
