// Lokale, regelbasierte Sprachextraktion (Deutsch + Arabisch-Begriffe).
// Erfindet nichts: fehlende/unsichere Werte werden als Warnungen markiert.
// Optional kann ein LLM-Anbieter dieselbe Aufgabe besser lösen (siehe providers.js) -
// die Beträge werden danach trotzdem lokal nachgerechnet.
import { normalizeText, parsePriceToCents, uid } from './core.js';

const AR_DIGITS = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9', '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4', '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9' };
export function normalizeDigits(s) {
  return String(s || '').replace(/[٠-٩۰-۹]/g, (c) => AR_DIGITS[c] || c);
}

// Deutsche Zahlwörter (einfach, bis 9999) -> Wert
const DE_ONES = { null: 0, eins: 1, ein: 1, zwei: 2, drei: 3, vier: 4, fuenf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwoelf: 12, dreizehn: 13, vierzehn: 14, fuenfzehn: 15, sechzehn: 16, siebzehn: 17, achtzehn: 18, neunzehn: 19 };
const DE_TENS = { zwanzig: 20, dreissig: 30, vierzig: 40, fuenfzig: 50, sechzig: 60, siebzig: 70, achtzig: 80, neunzig: 90 };
export function germanNumberWord(raw) {
  const w = normalizeText(raw).replace(/[^a-z]/g, '');
  if (!w) return null;
  if (w === 'hundert' || w === 'einhundert') return 100;
  if (DE_ONES[w] != null) return DE_ONES[w];
  if (DE_TENS[w] != null) return DE_TENS[w];
  let m = w.match(/^([a-z]+)hundert([a-z]*)$/);
  if (m) { const a = DE_ONES[m[1]] || (m[1] === 'ein' ? 1 : 0); return a * 100 + (m[2] ? germanNumberWord(m[2]) || 0 : 0); }
  m = w.match(/^([a-z]+)und([a-z]+)$/);
  if (m) return (DE_ONES[m[1]] ?? 0) + (DE_TENS[m[2]] ?? 0);
  m = w.match(/^([a-z]+)tausend([a-z]*)$/);
  if (m) { const a = DE_ONES[m[1]] || (m[1] === 'ein' ? 1 : 0); return a * 1000 + (m[2] ? germanNumberWord(m[2]) || 0 : 0); }
  if (w === 'tausend') return 1000;
  return null;
}

const FILLER = /\b(bitte|mal|schnell|kurz|einfach|eigentlich|halt|so|da|dort|wieder|noch einmal)\b/gi;
export function professionalize(description) {
  let s = String(description || '').replace(FILLER, ' ');
  s = s.replace(/\b(ich habe|ich hab|wir haben|habe ich|hab ich)\b/gi, ' ');
  s = s.replace(/\s+/g, ' ').trim();
  s = s.replace(/^(und|für|fuer|wegen|,|;|:)+\s*/i, '').trim();
  s = s.replace(/\s+(für|fuer|kostet|kosten|macht|insgesamt|gesamt|zusammen|pauschal|ungefähr|ca\.?|circa|rund)\s*$/i, '').trim();
  // umgangssprachlich -> professionell
  const map = [
    [/^herd\s*(anschliessen|anschließen)/i, 'Anschluss eines Elektroherds'],
    [/^kochfeld\s*(anschliessen|anschließen)/i, 'Anschluss eines Kochfelds'],
    [/^wasserhahn\s*(montieren|einbauen|installieren)/i, 'Montage eines Wasserhahns'],
    [/^kueche(n)?\s*(aufbauen|montieren|zusammenbauen)/i, 'Montage einer Küche'],
    [/^duschkabine\s*(aufbauen|montieren)/i, 'Aufbau einer Duschkabine'],
    [/^material(kosten)?/i, 'Materialkosten'],
  ];
  for (const [re, rep] of map) { if (re.test(s)) { s = rep + s.replace(re, ''); break; } }
  s = s.replace(/\s+/g, ' ').trim();
  if (s) s = s.charAt(0).toUpperCase() + s.slice(1);
  return s;
}

function fuzzyCustomerMatch(text, customers) {
  const nt = ' ' + normalizeText(text) + ' ';
  let best = null;
  for (const c of customers || []) {
    const name = normalizeText(c.name || '');
    if (!name) continue;
    const tokens = name.split(/\s+/).filter((t) => t.length > 2 && !['gmbh', 'firma', 'familie'].includes(t));
    if (!tokens.length) continue;
    let hits = 0;
    for (const tok of tokens) if (nt.includes(tok)) hits++;
    const score = hits / tokens.length;
    if (score >= 0.6 && hits >= 1 && (!best || score > best.score)) best = { customer: c, score };
  }
  return best;
}

const AMOUNT_RE = /(\d[\d.]*,\d{2}|\d[\d.]*\s*,\s*\d|\d[\d.]*)\s*(?:€|Euro|EUR|يورو)\b/gi;
const WORD_AMOUNT_RE = /\b([a-zäöüß]{3,30})\s*(?:€|Euro|EUR|يورو)\b/gi;
const HOURS_RATE_RE = /(\d+(?:[.,]\d+)?)\s*(?:stunden|std\.?|h)\b[^.\n]{0,60}?(\d+(?:[.,]\d+)?)\s*(?:€|Euro|EUR)\s*\/\s*(?:h|stunde|std)/gi;

export function parseFreeText(rawText, ctx = {}) {
  const customers = ctx.customers || [];
  const services = ctx.services || [];
  const text0 = normalizeDigits(String(rawText || ''));
  const warnings = [];
  const uncertain = [];
  const items = [];
  const payments = [];
  let discountPercent = 0;

  // --- Rabatt ---
  const discM = text0.match(/(\d+(?:[.,]\d+)?)\s*%\s*(?:rabatt|nachlass|skonto)?/i);
  if (discM && /(rabatt|nachlass|skonto)/i.test(text0)) discountPercent = parseFloat(discM[1].replace(',', '.'));

  // --- Stunden x Satz zuerst ---
  const consumedRanges = [];
  let hm;
  HOURS_RATE_RE.lastIndex = 0;
  while ((hm = HOURS_RATE_RE.exec(text0)) !== null) {
    const qty = parseFloat(hm[1].replace(',', '.'));
    const rateC = parsePriceToCents(hm[2]);
    const before = text0.slice(Math.max(0, hm.index - 60), hm.index);
    const desc = professionalize(before.split(/[.,;:\n]/).pop() || 'Arbeitszeit nach Aufwand') || 'Arbeitszeit nach Aufwand';
    items.push({ id: uid(), description: desc, qty, unit: 'Stunde', unitPriceCents: rateC, priceType: 'netto', category: /material/i.test(desc) ? 'material' : 'arbeit', uncertain: false });
    consumedRanges.push([hm.index, hm.index + hm[0].length]);
  }

  // --- "12 Stunden" ohne Satz: Katalog-Stundensatz vorschlagen, markiert ---
  const hoursOnly = text0.match(/(\d+(?:[.,]\d+)?)\s*(?:stunden|std\.?)\b/gi);
  // (Stunden ohne Preis werden unten über Beträge nicht erfasst -> gezielt ergänzen, wenn kein Betrag folgt)
  // --- Beträge in Reihenfolge, Segmenttext davor = Leistungsbeschreibung ---
  const amountMatches = [...text0.matchAll(AMOUNT_RE)];
  let prevEnd = 0;
  const usedSpans = [];
  for (let mi = 0; mi < amountMatches.length; mi++) {
    const m = amountMatches[mi];
    const start = m.index, end = m.index + m[0].length;
    if (consumedRanges.some(([a, b]) => start >= a && start < b)) { prevEnd = end; continue; }
    const segBefore = text0.slice(Math.max(prevEnd, start - 140), start);
    const cents = parsePriceToCents(m[1]);
    const segWithBefore = segBefore;
    // Anzahlung erkennen: "hat 100 Euro angezahlt" oder "Anzahlung 100 Euro".
    // Wichtig: "angezahlt" nur bis zum naechsten Betrag werten (sonst wird der
    // vorherige Posten faelschlich als Anzahlung gelesen).
    const nextStart = (amountMatches[mi + 1] && amountMatches[mi + 1].index) ?? text0.length;
    const after = text0.slice(end, Math.min(end + 40, nextStart));
    const isPayment = /(anzahlung|angezahlt|bereits\s+(?:bezahlt|gezahlt)|im\s*voraus\s+gezahlt)/i.test(segWithBefore) || /(angezahlt|anzahlung)/i.test(after);
    if (isPayment) {
      payments.push({ id: uid(), date: ctx.defaultDate || '', amountCents: cents, method: 'Anzahlung', note: 'Aus Texteingabe erkannt – bitte prüfen', uncertain: true });
      uncertain.push(`Anzahlung über ${cents / 100} € erkannt – bitte bestätigen.`);
      prevEnd = end; usedSpans.push([start, end]); continue;
    }
    // Beschreibung: Text vor dem Betrag, vom letzten Satzanfang bis zum Betrag.
    // Bindung an das Satzende ist wichtig ("... Frau Müller. Küchenmontage für 450 Euro"),
    // darf aber nicht an "und/für" in der Mitte zerreißen.
    let seg = segBefore.replace(/\s*(?:für|fuer|und|kostet|kosten|=|:)\s*$/i, '');
    seg = seg.split(/[.!?;\n]/).pop() || seg;
    seg = seg.replace(/^[^A-Za-zÄÖÜäöüß]+/, '').replace(/[^A-Za-zÄÖÜäöüß0-9\- ]*$/, '');
    seg = seg.replace(/^.*?(?:erledigt|gemacht|ausgeführt|ausgefuehrt)\s+/i, '');
    seg = seg.replace(/\s*(?:für|fuer|und)\s*$/i, '');
    let desc = professionalize(seg);
    if (!desc || desc.length < 3 || /^(der|die|das|ein|eine|für|fuer|und|kostet|gesamt|insgesamt|betrag)$/i.test(desc)) {
      // Text nach dem Betrag kann die Beschreibung sein ("450 Euro für Küchenmontage")
      const afterSeg = (text0.slice(end, end + 80).split(/[.,;\n]/).find((x) => x && x.trim().length >= 3) || '');
      const cand = professionalize(afterSeg.replace(/^(für|fuer|wegen)\s+/i, ''));
      desc = cand.length >= 3 ? cand : 'Leistung (bitte beschreiben)';
      if (desc === 'Leistung (bitte beschreiben)') uncertain.push('Für einen Betrag fehlt die Leistungsbeschreibung – bitte ergänzen.');
    }
    // Zahlwort-Beträge ("neunzig Euro") nur falls keine Ziffern vorhanden und Beschreibung ohne Betrag plausibel
    const cat = /material|farbe|silicon|silikon|kleber/i.test(desc) ? 'material' : /anfahrt|fahrtkosten/i.test(desc) ? 'anfahrt' : 'arbeit';
    let unit = /pauschal/i.test(desc) || true ? 'Pauschale' : 'Stück';
    if (/\b(stück|stck|stk)\b/i.test(segBefore)) unit = 'Stück';
    if (/pauschale/i.test(segBefore)) unit = 'Pauschale';
    items.push({ id: uid(), description: desc, qty: 1, unit, unitPriceCents: cents, priceType: 'netto', category: cat, uncertain: false });
    usedSpans.push([start, end]);
    prevEnd = end;
  }

  // Zahlwort-Beträge ergänzen (z. B. "neunzig Euro"), wenn noch keine Position existiert
  if (items.length === 0) {
    let wm;
    WORD_AMOUNT_RE.lastIndex = 0;
    while ((wm = WORD_AMOUNT_RE.exec(normalizeText(text0))) !== null) {
      const val = germanNumberWord(wm[1]);
      if (val != null && val > 0) {
        items.push({ id: uid(), description: 'Leistung (Zahlwort-Betrag erkannt – bitte beschreiben)', qty: 1, unit: 'Pauschale', unitPriceCents: val * 100, priceType: 'netto', category: 'arbeit', uncertain: true });
        uncertain.push(`Zahlwort-Betrag „${wm[1]}“ = ${val} € erkannt – Beschreibung fehlt.`);
        break;
      }
    }
  }

  // Stunden ohne Satz -> Position mit Katalog-Hinweis, Preis 0 + unsicher
  if (hoursOnly && items.length === 0) {
    const q = parseFloat(hoursOnly[0].replace(/[^0-9.,]/g, '').replace(',', '.'));
    if (q > 0) {
      items.push({ id: uid(), description: 'Arbeitszeit', qty: q, unit: 'Stunde', unitPriceCents: 0, priceType: 'netto', category: 'arbeit', uncertain: true });
      uncertain.push(`${q} Stunden erkannt, aber kein Stundensatz genannt – Satz bitte eintragen (Hinweis: bisher 75 €/h Handwerker, 45 €/h Helfer).`);
    }
  }

  // --- Katalog-Abgleich: Synonyme -> professionelle Beschreibung; Preisvorschlag wenn Betrag fehlt ---
  const normSvc = services.map((s) => ({ s, keys: [normalizeText(s.name), ...(s.synonyms || []).map(normalizeText)] }));
  for (const it of items) {
    const nd = normalizeText(it.description);
    let bestSvc = null, bestLen = 0;
    for (const { s, keys } of normSvc) {
      for (const k of keys) { if (k && nd.includes(k) && k.length > bestLen) { bestSvc = s; bestLen = k.length; } }
    }
    if (bestSvc) {
      it.catalogServiceId = bestSvc.id;
      if (normalizeText(bestSvc.description) && bestSvc.description.length > it.description.length) {
        // nur ersetzen, wenn die Erkennung eindeutig_lang ist (keine kurzen Zufallstreffer)
        if (bestLen >= 5) it.description = bestSvc.description;
      }
      if ((!it.unitPriceCents || it.unitPriceCents === 0) && bestSvc.unitPriceCents > 0) {
        it.unitPriceCents = bestSvc.unitPriceCents; it.unit = bestSvc.unit || it.unit; it.uncertain = true;
        uncertain.push(`Preisvorschlag aus dem Leistungskatalog für „${bestSvc.name}“: ${(bestSvc.unitPriceCents / 100).toFixed(2)} € – bitte bestätigen.`);
      }
    }
  }
  // Katalogleistungen die im Text nur erwähnt (ohne Betrag) wurden -> als unsichere Position vorschlagen
  const nt = normalizeText(text0);
  const alreadyDesc = items.map((i) => normalizeText(i.description)).join(' ');
  for (const { s, keys } of normSvc) {
    if (!s.active) continue;
    const hit = keys.find((k) => k && k.length >= 6 && nt.includes(k));
    const alreadyPriced = items.some((i) => i.catalogServiceId === s.id || keys.some((k) => k && normalizeText(i.description).includes(k)));
    if (hit && !alreadyDesc.includes(normalizeText(s.name)) && !alreadyPriced) {
      // nur vorschlagen, wenn es keinen Betrag dafür gab (sonst wäre sie oben erfasst)
      items.push({ id: uid(), description: s.description || s.name, qty: 1, unit: s.unit || 'Pauschale', unitPriceCents: s.unitPriceCents || 0, priceType: 'netto', category: s.category || 'arbeit', uncertain: true, catalogServiceId: s.id });
      uncertain.push(`Leistung „${s.name}“ wurde im Text erwähnt, aber kein Preis gefunden – Katalogpreis ${(s.unitPriceCents / 100).toFixed(2)} € vorgeschlagen, bitte prüfen.`);
    }
  }

  // --- Doppelte Positionen erkennen ---
  const seenDesc = new Map();
  for (const it of items) {
    const k = normalizeText(it.description).replace(/\s+/g, ' ').trim();
    if (k && seenDesc.has(k)) warnings.push(`Mögliche doppelte Position: „${it.description}“ kommt mehrfach vor.`);
    seenDesc.set(k, it);
  }

  // --- Kunde ---
  const custMatch = fuzzyCustomerMatch(text0, customers);
  let customer = null;
  if (custMatch) {
    customer = custMatch.customer;
    if (custMatch.score < 1) uncertain.push(`Kunde vermutlich „${customer.name}“ (unsichere Zuordnung) – bitte prüfen.`);
  } else {
    const m = text0.match(/(?:rechnung\s+)?f(?:ü|ue)r\s+(?:frau|herr|familie)?\s*([A-ZÄÖÜ][a-zäöüß]+(?:\s+[A-ZÄÖÜ][a-zäöüß\-]+){1,2})/);
    if (m) {
      const cleanName = m[1].trim().replace(/^(frau|herr|familie)\s+/i, '');
      customer = { id: '', name: cleanName, address: '', isNew: true };
      uncertain.push(`Kundenname „${cleanName}“ aus dem Text erkannt – Adresse fehlt ggf.`);
    }
  }
  // --- Adresse (PLZ + Ort) ---
  let address = customer && !customer.isNew ? (customer.address || '') : '';
  const plz = text0.match(/\b(\d{5})\s+([A-ZÄÖÜ][\wÄÖÜäöüß\- ]{2,30})/);
  if (plz && !address) { address = `${plz[1]} ${plz[2].trim()}`; uncertain.push('Adresse wurde nur teilweise erkannt (PLZ/Ort) – Straße bitte ergänzen.'); }
  // --- Datum ---
  let serviceDate = '';
  const dm = text0.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  if (dm) serviceDate = `${dm[3]}-${dm[2].padStart(2, '0')}-${dm[1].padStart(2, '0')}`;

  // --- Fehlende Angaben ---
  if (!customer) warnings.push('Kein Kunde erkannt – bitte Kundenname eintragen.');
  else if (customer.isNew && !address) warnings.push('Für den neuen Kunden fehlt die Adresse.');
  if (!items.length) warnings.push('Keine Leistung mit Preis erkannt – Positionen bitte manuell eintragen oder den Text mit Beträgen ergänzen (z. B. „Küchenmontage 450 Euro“).');

  return {
    customer: customer || null,
    customerAddress: address,
    serviceDate,
    serviceTitle: items.length ? items[0].description.replace(/\.$/, '').slice(0, 80) : '',
    items, payments, discountPercent,
    warnings, uncertain,
    source: 'lokaler Parser',
  };
}
