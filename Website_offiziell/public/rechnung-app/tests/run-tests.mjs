import assert from 'node:assert/strict';
import { calcInvoice, parsePriceToCents, fmtEuro, nextInvoiceNumber, invoiceFileName, effectiveStatus } from '../core.js';
import { parseFreeText, germanNumberWord, normalizeDigits } from '../parser.js';
import { SEED } from '../seed.js';

let passed = 0;
const t = (name, fn) => { fn(); passed++; console.log('ok -', name); };

t('Preisparsing DE', () => {
  assert.equal(parsePriceToCents('1.234,56'), 123456);
  assert.equal(parsePriceToCents('450'), 45000);
  assert.equal(parsePriceToCents('45,5'), 4550);
  assert.equal(parsePriceToCents(''), 0);
});
t('Format', () => assert.equal(fmtEuro(45000), '450,00'));
t('Kleinunternehmer §19: keine USt, Pauschalen summiert', () => {
  const c = calcInvoice({ vatMode: 'klein', items: [
    { description: 'a', qty: 1, unitPriceCents: 45000, priceType: 'netto' },
    { description: 'b', qty: 1, unitPriceCents: 9000, priceType: 'netto' },
    { description: 'c', qty: 1, unitPriceCents: 3500, priceType: 'netto' },
  ], payments: [{ amountCents: 10000 }] });
  assert.equal(c.netCents, 57500); assert.equal(c.vatCents, 0); assert.equal(c.grossUnsignedCents, 57500);
  assert.equal(c.remainingUnsignedCents, 47500);
});
t('Regelbesteuerung: Netto 100 -> 119 brutto; Brutto 119 -> 100 netto', () => {
  const n = calcInvoice({ vatMode: 'regel', vatRate: 19, items: [{ qty: 1, unitPriceCents: 10000, priceType: 'netto' }], payments: [] });
  assert.equal(n.vatCents, 1900); assert.equal(n.grossUnsignedCents, 11900);
  const b = calcInvoice({ vatMode: 'regel', vatRate: 19, items: [{ qty: 1, unitPriceCents: 11900, priceType: 'brutto' }], payments: [] });
  assert.equal(b.netCents, 10000); assert.equal(b.grossUnsignedCents, 11900);
});
t('Stunden x Satz und Rabatt %', () => {
  const c = calcInvoice({ vatMode: 'klein', discountPercent: 10, items: [{ qty: 15, unitPriceCents: 7500, priceType: 'netto' }], payments: [] });
  assert.equal(c.subtotalNetCents, 112500); assert.equal(c.discountCents, 11250); assert.equal(c.netCents, 101250);
});
t('Schlussrechnung: bereits Abgerechnetes wird abgezogen', () => {
  const c = calcInvoice({ docType: 'schluss', vatMode: 'klein', alreadyInvoicedCents: 50000, items: [{ qty: 1, unitPriceCents: 120000, priceType: 'netto' }], payments: [] });
  assert.equal(c.remainingUnsignedCents, 70000);
});
t('Storno ist negativ', () => {
  const c = calcInvoice({ docType: 'storno', vatMode: 'klein', items: [{ qty: 1, unitPriceCents: 10000, priceType: 'netto' }], payments: [] });
  assert.equal(c.grossCents, -10000);
});
t('Nächste freie Nummer', () => {
  const invs = [{ number: '63/2026' }, { number: '61/2026' }, { number: '1/2025' }];
  assert.equal(nextInvoiceNumber(invs, '2026-12-18'), '64/2026');
  assert.equal(nextInvoiceNumber(invs, '2027-01-05'), '1/2027');
});
t('Dateiname wie bisherige Ablage', () => {
  const f = invoiceFileName({ date: '2026-12-01', docType: 'rechnung', number: '61/2026', customerName: 'Max Mustermann', serviceTitle: '5 Küchenblenden ausgebessert', status: 'bezahlt', vatMode: 'klein', items: [{ qty: 1, unitPriceCents: 45000 }], payments: [{ amountCents: 45000 }] });
  assert.match(f, /^261201_61_2026_Rechnung_Max_Mustermann_5_Küchenblenden_ausgebessert_bezahlt\.pdf$/);
});
t('Dateiname mit Umlaut und Plus (Beispiel Auftrag)', () => {
  const f = invoiceFileName({ date: '2026-12-17', docType: 'rechnung', number: '63/2026', customerName: 'Bertold Höcker', serviceTitle: 'Fehlersuche + Reparatur Wasserschaden', status: 'offen', vatMode: 'klein', items: [{ qty: 1, unitPriceCents: 45000 }] });
  assert.equal(f, '261217_63_2026_Rechnung_Bertold_Höcker_Fehlersuche+Reparatur_Wasserschaden_unbezahlt.pdf');
});
t('Dateiname ohne Projekt nutzt erste Position', () => {
  const f = invoiceFileName({ date: '2026-12-17', docType: 'rechnung', number: '63/2026', customerName: 'Bertold Höcker', serviceTitle: '', status: 'offen', vatMode: 'klein', items: [{ description: 'Fehlersuche + Reparatur Wasserschaden', qty: 1, unitPriceCents: 45000 }] });
  assert.equal(f, '261217_63_2026_Rechnung_Bertold_Höcker_Fehlersuche+Reparatur_Wasserschaden_unbezahlt.pdf');
});
t('Status: teilbezahlt / überfällig', () => {
  const inv = { vatMode: 'klein', dueDate: '2020-01-01', items: [{ qty: 1, unitPriceCents: 10000 }], payments: [] };
  assert.equal(effectiveStatus(inv), 'ueberfaellig');
  inv.payments = [{ amountCents: 5000 }];
  assert.equal(effectiveStatus(inv), 'teilbezahlt');
});
t('Status: manuelle Auswahl hat Vorrang', () => {
  const inv = { vatMode: 'klein', dueDate: '2020-01-01', items: [{ qty: 1, unitPriceCents: 10000 }], payments: [] };
  assert.equal(effectiveStatus({ ...inv, status: 'bezahlt' }), 'bezahlt');
  assert.equal(effectiveStatus({ ...inv, status: 'teilbezahlt' }), 'teilbezahlt');
  assert.equal(effectiveStatus({ ...inv, status: 'entwurf' }), 'entwurf');
  assert.equal(effectiveStatus({ ...inv, status: 'offen' }), 'ueberfaellig');
});
t('Status: leerer Entwurf (0,00 €) ist nicht automatisch bezahlt', () => {
  const inv = { vatMode: 'klein', dueDate: '2099-01-01', items: [{ qty: 1, unitPriceCents: 0 }], payments: [], status: 'offen' };
  assert.equal(effectiveStatus(inv), 'offen');
  assert.equal(effectiveStatus({ ...inv, status: 'bezahlt' }), 'bezahlt');
});
t('Deutsche Zahlwörter', () => {
  assert.equal(germanNumberWord('neunzig'), 90);
  assert.equal(germanNumberWord('fünfunddreißig'), 35);
  assert.equal(germanNumberWord('vierhundertfünfzig'), 450);
});
t('Arabische Ziffern werden normalisiert', () => assert.equal(normalizeDigits('٤٥٠ يورو'), '450 يورو'));
t('Parser: Beispiel aus der Anforderung', () => {
  const txt = 'Erstelle eine Rechnung für Frau Müller. Küchenmontage für 450 Euro, Herdanschluss für 90 Euro, Materialkosten 35 Euro. Sie hat bereits 100 Euro angezahlt.';
  const r = parseFreeText(txt, { customers: [{ id: 'x1', name: 'Müller', address: '' }], services: [] });
  assert.equal(r.customer?.name, 'Müller');
  assert.deepEqual(r.items.map((i) => i.unitPriceCents).sort((a, b) => a - b), [3500, 9000, 45000]);
  assert.equal(r.payments.length, 1); assert.equal(r.payments[0].amountCents, 10000);
});
t('Parser: Stunden x Satz', () => {
  const r = parseFreeText('Fehlersuche (Handwerker: 75€/h) 15 Stunden: 15h zu 75 €/h', { customers: [], services: [] });
  assert.ok(r.items.some((i) => i.qty === 15 && i.unitPriceCents === 7500), JSON.stringify(r.items));
});
t('Parser: fehlende Angaben werden gewarnt, nichts erfunden', () => {
  const r = parseFreeText('Ich habe beim Kunden etwas gemacht', { customers: [], services: [] });
  assert.ok(r.warnings.length >= 1); assert.equal(r.items.length, 0);
});
t('Parser mit echtem Katalog: keine Duplikate, Beschreibungen erkannt', () => {
  const txt = 'Erstelle eine Rechnung für Frau Müller. Küchenmontage für 450 Euro, Herdanschluss für 90 Euro, Materialkosten 35 Euro. Sie hat bereits 100 Euro angezahlt.';
  const r = parseFreeText(txt, { customers: [], services: SEED.services });
  assert.equal(r.items.length, 3, JSON.stringify(r.items));
  assert.deepEqual(r.items.map((i) => i.unitPriceCents), [45000, 9000, 3500]);
  assert.ok(r.items[0].description.includes('Küche') || /kueche/i.test(r.items[0].description), r.items[0].description);
  assert.equal(r.customer?.name, 'Müller');
  assert.ok(!r.warnings.some((w) => /doppelte/i.test(w)));
});
t('Parser: Dublette wird erkannt', () => {
  const r = parseFreeText('Material 10 Euro, Material 10 Euro', { customers: [], services: [] });
  assert.ok(r.warnings.some((w) => /doppelte/i.test(w)), JSON.stringify(r.warnings));
});
console.log(`\nALLE TESTS BESTANDEN (${passed})`);
