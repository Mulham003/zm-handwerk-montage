// Deterministische Rechnungslogik. Alle Geldbetraege intern als ganze Cent (kein Float-Geld).
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
export const todayISO = () => new Date().toISOString().slice(0, 10);
export function addDays(iso, days) {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}
export const fmtDate = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-'); return `${d}.${m}.${y}`;
};
export function fmtEuro(cents, withSymbol = false) {
  const v = (Number(cents) || 0) / 100;
  const s = v.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return withSymbol ? `${s} €` : s;
}
/** "1.234,56" / "450" / "45,5" -> Cent (kaufmännisch gerundet) */
export function parsePriceToCents(input) {
  if (input == null || input === '') return 0;
  if (typeof input === 'number') return Math.round(input * 100);
  let s = String(input).replace(/€|EUR/gi, '').trim().replace(/\s/g, '');
  if (!s) return 0;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const n = parseFloat(s);
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}
export const centsToInput = (c) => ((Number(c) || 0) / 100).toFixed(2).replace('.', ',').replace(/,00$/, ',00');
export const roundHalfUp = (n) => Math.floor(n + 0.5);

export const DOC_LABELS = {
  rechnung: { title: 'RECHNUNG', nrLabel: 'RECHNUNGSNR.', kind: 'Rechnung' },
  angebot: { title: 'ANGEBOT', nrLabel: 'ANGEBOTSNR.', kind: 'Angebot' },
  kostenvoranschlag: { title: 'KOSTENVORANSCHLAG', nrLabel: 'KVS-NR.', kind: 'Kostenvoranschlag' },
  abschlag: { title: 'ABSCHLAGSRECHNUNG', nrLabel: 'RECHNUNGSNR.', kind: 'Abschlagsrechnung' },
  schluss: { title: 'SCHLUSSRECHNUNG', nrLabel: 'RECHNUNGSNR.', kind: 'Schlussrechnung' },
  storno: { title: 'STORNORECHNUNG', nrLabel: 'RECHNUNGSNR.', kind: 'Stornorechnung' },
  auftrag: { title: 'AUFTRAGSBESTÄTIGUNG', nrLabel: 'AUFTRAGSNR.', kind: 'Auftragsbestätigung' },
  erinnerung: { title: 'ZAHLUNGSERINNERUNG', nrLabel: 'RECHNUNGSNR.', kind: 'Zahlungserinnerung' },
  mahnung: { title: 'MAHNUNG', nrLabel: 'RECHNUNGSNR.', kind: 'Mahnung' },
  quittung: { title: 'QUITTUNG', nrLabel: 'QUITTUNGSNR.', kind: 'Quittung' },
};
export const STATUS_LABELS = { bezahlt: 'Bezahlt', teilbezahlt: 'Teilbezahlt', offen: 'Unbezahlt', ueberfaellig: 'Überfällig', entwurf: 'Entwurf' };

export function vatRateFor(inv) {
  if (!inv || inv.vatMode === 'klein') return 0;
  return Number(inv.vatRate) > 0 ? Number(inv.vatRate) : 19;
}
/**
 * Berechnung einer Rechnung. priceType pro Position: 'netto' (Preis ohne USt)
 * oder 'brutto' (Preis inkl. USt -> wird korrekt auf Netto heruntergerechnet).
 * Rabatt: Prozent auf Netto oder fixer Cent-Betrag. Zahlungen/Anzahlungen werden abgezogen.
 * Storno: Beträge werden negativ ausgegeben.
 */
export function calcInvoice(inv) {
  const rate = vatRateFor(inv);
  const sign = inv && inv.docType === 'storno' ? -1 : 1;
  const lines = (inv.items || []).map((it) => {
    const qty = Number(it.qty) || 0;
    const unitCents = Math.round(Number(it.unitPriceCents) || 0);
    let net = roundHalfUp(qty * unitCents);
    if (it.priceType === 'brutto' && rate > 0) net = roundHalfUp((qty * unitCents) / (1 + rate / 100));
    const grossLine = it.priceType === 'brutto' && rate > 0 ? roundHalfUp(qty * unitCents) : roundHalfUp(net * (1 + rate / 100));
    return { ...it, qty, unitPriceCents: unitCents, lineNetCents: net, lineVatCents: grossLine - net, lineGrossCents: grossLine };
  });
  const subtotalNet = lines.reduce((a, l) => a + l.lineNetCents, 0);
  let discountCents = 0;
  if (Number(inv.discountPercent) > 0) discountCents = roundHalfUp(subtotalNet * Number(inv.discountPercent) / 100);
  else if (Number(inv.discountFixedCents) > 0) discountCents = Math.min(Number(inv.discountFixedCents), subtotalNet);
  const net = subtotalNet - discountCents;
  const vat = rate > 0 ? roundHalfUp(net * rate / 100) : 0;
  const gross = net + vat;
  const paid = (inv.payments || []).reduce((a, p) => a + (Number(p.amountCents) || 0), 0);
  const already = inv.docType === 'schluss' ? (Number(inv.alreadyInvoicedCents) || 0) : 0;
  const remaining = gross - paid - already;
  return {
    lines, rate, subtotalNetCents: subtotalNet, discountCents, netCents: net, vatCents: vat,
    grossCents: sign * gross, grossUnsignedCents: gross, paidCents: paid,
    alreadyInvoicedCents: already, remainingCents: sign * remaining, remainingUnsignedCents: remaining,
  };
}
export function effectiveStatus(inv, calc) {
  // Manuell gewaehlter Status hat Vorrang vor der automatischen Ableitung.
  const manual = inv && inv.status;
  if (manual === 'entwurf' || manual === 'bezahlt' || manual === 'teilbezahlt') return manual;
  const c = calc || calcInvoice(inv);
  // Offene Rechnungen mit 0,00 € Gesamtbetrag (z. B. frischer Entwurf) gelten nicht als bezahlt.
  if (c.remainingUnsignedCents <= 0 && c.paidCents > 0) return 'bezahlt';
  if (c.paidCents > 0) return 'teilbezahlt';
  if (inv.dueDate && inv.dueDate < todayISO() && c.remainingUnsignedCents > 0) return 'ueberfaellig';
  return 'offen';
}
/** Nächste freie Nummer im Format "NN/JJJJ" auf Basis vorhandener Nummern (warnt bei Duplikaten extern). */
export function nextInvoiceNumber(invoices, dateISO) {
  const year = (dateISO || todayISO()).slice(0, 4);
  let max = 0;
  const used = new Set();
  for (const inv of invoices || []) {
    const m = String(inv.number || '').match(/^(\d+)\s*\/\s*(\d{4})$/);
    if (m && (!inv.year || inv.year === m[2])) { used.add(`${m[1]}/${m[2]}`); if (m[2] === year) max = Math.max(max, parseInt(m[1], 10)); }
  }
  let n = max + 1;
  while (used.has(`${n}/${year}`)) n++;
  return `${n}/${year}`;
}
export function duplicateNumbers(invoices) {
  const seen = new Map(); const dups = [];
  for (const inv of invoices || []) {
    const n = String(inv.number || '').trim(); if (!n) continue;
    if (seen.has(n) && inv.docType !== 'storno') dups.push(n);
    seen.set(n, inv);
  }
  return [...new Set(dups)];
}
export function sanitizeFilePart(s) {
  // Dateiname-tauglich, aber Umlaute und "+" bleiben erhalten (z. B. "Bertold_Höcker", "Fehlersuche+Reparatur").
  return String(s || '')
    .normalize('NFC')
    .replace(/\s*\+\s*/g, '+')
    .replace(/[^\p{L}\p{N}+_-]+/gu, '_')
    .replace(/_+/g, '_')
    .replace(/^[_-]+|[_-]+$/g, '')
    .slice(0, 60)
    .replace(/[_-]+$/g, '');
}
export function invoiceFileName(inv, calc) {
  const c = calc || calcInvoice(inv);
  const d = (inv.date || todayISO()).replace(/-/g, '').slice(2); // YYMMDD wie in deinen bisherigen Dateinamen
  const rawNr = String(inv.number || '').trim();
  const nr = rawNr ? sanitizeFilePart(rawNr.replace('/', '_')) : '';
  const kind = (DOC_LABELS[inv.docType] || DOC_LABELS.rechnung).kind;
  const status = effectiveStatus(inv, c);
  const statusFile = status === 'bezahlt' ? 'bezahlt' : status === 'teilbezahlt' ? 'teilbezahlt' : status === 'offen' || status === 'ueberfaellig' ? 'unbezahlt' : 'entwurf';
  const topicRaw = inv.serviceTitle || ((inv.items || []).find((i) => i && i.description) || {}).description || '';
  const parts = [d, nr, kind, sanitizeFilePart(inv.customerName), sanitizeFilePart(topicRaw), statusFile].filter(Boolean);
  return parts.join('_').replace(/_+/g, '_') + '.pdf';
}
export function normalizeText(s) {
  return String(s || '').toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
}
export function looksBack2FormatDate(iso) { return fmtDate(iso); }
