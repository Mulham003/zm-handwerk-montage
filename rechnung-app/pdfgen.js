// PDF-Export exakt im Layout der Word-Vorlage (Rechnungsvorlage, A4):
// Arial/Helvetica, Kopf 16,5/25/10/9 pt, Kundenblock, Meta rechts, Positionstabelle,
// Hinweis + Summen, Zahlungsinfo + QR, 3-spaltige Fusszeile auf jeder Seite.
// Farben/Logo/Texte/Gruessformel lassen sich ueber die Einstellungen ueberschreiben.
import { DOC_LABELS, effectiveStatus, fmtDate, fmtEuro } from './core.js';

const GRAY = '#66727e', LINE = '#c6cdd2', MUTED = '#766e69', PAYBLUE = '#2a6099';
const GREEN = '#00a933', RED = '#c9211e', ORANGE = '#d97706';
const INK_DEF = '#1d2733', BLUE_DEF = '#213a52';
const M_L = 56.7, M_R = 552.8;            // Satzspiegel (Paragraph)
const T_L = 51.3, T_R = 546.8, T_W = T_R - T_L; // Tabelle (leicht links eingerueckt)
const COL_L = 85.2, COL_M = 360.85, COL_B = 456.35, PAD = 5;
const SUMS_L = 330.3, SUMS_R = 537.4;
const FOOT_LINE = 764.5;
const CONT_TOP = 60;                      // Tabellenkopf auf Folgeseiten

function safeHex(v, fallback) { return /^#[0-9a-fA-F]{6}$/.test(String(v || '')) ? String(v) : fallback; }
function hex(doc, c) { doc.setTextColor(c); }
async function loadLogo(dataUrl) {
  if (!dataUrl) return null;
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = dataUrl;
    });
    const fmt = /^data:image\/jpe?g/i.test(dataUrl) ? 'JPEG' : 'PNG';
    return { data: dataUrl, fmt, w: img.naturalWidth || 200, h: img.naturalHeight || 60 };
  } catch (_) { return null; }
}
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script'); s.src = src; s.onload = resolve; s.onerror = () => reject(new Error('Bibliothek konnte nicht geladen werden: ' + src));
    document.head.appendChild(s);
  });
}
let jsPdfPromise = null;
async function getJsPDF() {
  if (window.jspdf && window.jspdf.jsPDF) return window.jspdf.jsPDF;
  if (!jsPdfPromise) jsPdfPromise = loadScript('https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js');
  await jsPdfPromise;
  return window.jspdf.jsPDF;
}
async function qrDataUrl() {
  try {
    const r = await fetch(new URL('./assets/qr-website.png', import.meta.url));
    if (!r.ok) return null;
    const b = await r.blob();
    return await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = () => res(null); fr.readAsDataURL(b); });
  } catch (_) { return null; }
}
function fmtQty(q) { return (Math.round((Number(q) || 0) * 100) / 100).toLocaleString('de-DE', { maximumFractionDigits: 2 }); }
function wrapLines(doc, text, maxW) {
  const out = [];
  for (const raw of String(text == null ? '' : text).split('\n')) {
    if (!raw.trim()) continue;
    const ls = doc.splitTextToSize(raw, maxW);
    for (const l of ls) out.push(l);
  }
  return out;
}

export async function generateInvoicePdfBlob(inv, company, calc) {
  const { jsPDF } = { jsPDF: await getJsPDF() };
  const doc = new jsPDF({ unit: 'pt', format: 'a4', compress: true });
  const label = DOC_LABELS[inv.docType] || DOC_LABELS.rechnung;
  const status = effectiveStatus(inv, calc);
  doc.setProperties({
    title: `${label.kind} ${inv.number || ''} - ${inv.customerName || ''}`.trim(),
    author: `${company.name || 'Zakaria Maat'} - ${company.brand || 'Handwerk & Montage'}`,
    subject: label.kind, creator: 'ZM Rechnungsapp',
  });
  const INK = safeHex(company.ink, INK_DEF), BLUE = safeHex(company.accent, BLUE_DEF);
  const qr = await qrDataUrl();
  const logo = await loadLogo(company.logo);
  const coName = company.name || 'Zakaria Maat';
  const addrLines = String(company.address || '').split('\n').map((s) => s.trim()).filter(Boolean);

  // ---------- Kopf ----------
  if (logo) {
    try {
      const maxW = 205, maxH = 33;
      const sc = Math.min(maxW / logo.w, maxH / logo.h);
      const lw = Math.max(1, logo.w * sc), lh = Math.max(1, logo.h * sc);
      doc.addImage(logo.data, logo.fmt, T_L, 68.5 - lh, lw, lh);
    } catch (_) { /* Logo fehlt -> Text */ }
  }
  if (!logo) {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(16.5); hex(doc, INK);
    doc.text(String(coName).toUpperCase(), T_L, 53.5);
    doc.setFontSize(10); hex(doc, GRAY);
    doc.text(String(company.brand || 'HANDWERK & MONTAGE').toUpperCase(), T_L, 66.2);
  }
  doc.setFont('helvetica', 'bold'); doc.setFontSize(25); hex(doc, INK);
  doc.text(label.title, T_R, 60.6, { align: 'right' });
  if (inv.number) {
    doc.setFontSize(10); hex(doc, BLUE);
    doc.text(`${label.nrLabel} ${inv.number}`, T_R, 75.1, { align: 'right' });
  }
  doc.setDrawColor(INK); doc.setLineWidth(1.5); doc.line(M_L, 92.0, M_R, 92.0);

  // Kontaktzeile
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); hex(doc, GRAY);
  if (company.phone) doc.text(String(company.phone), 56.8, 106.3);
  if (company.email) doc.text(String(company.email), 164.8, 106.3);
  if (company.website) {
    const web = String(company.website);
    doc.text(web, 344.8, 106.3);
    const ww = doc.getTextWidth(web);
    doc.setDrawColor(GRAY); doc.setLineWidth(0.5); doc.line(344.8, 107.2, 344.8 + ww, 107.2);
  }

  // Absenderzeile
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8);
  let sx = 52.4;
  hex(doc, GRAY);
  const senderPrefix = `${coName} · `;
  doc.text(senderPrefix, sx, 148.5); sx += doc.getTextWidth(senderPrefix);
  if (addrLines[0]) {
    hex(doc, '#000000'); doc.text(addrLines[0], sx, 148.5); sx += doc.getTextWidth(addrLines[0]);
    const rest = addrLines.slice(1).join(' · ');
    if (rest) { hex(doc, GRAY); doc.text(' · ' + rest, sx, 148.5); }
  }

  // ---------- Kundenblock links ----------
  let cy = 166.1, addrLast = 0;
  const custLines = [inv.customerName, ...String(inv.customerAddress || '').split('\n')]
    .map((s) => String(s || '').trim()).filter(Boolean);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(11); hex(doc, INK);
  for (const ln of custLines) {
    const parts = wrapLines(doc, ln, 283);
    for (const p of parts) { doc.text(p, 52.2, cy); addrLast = cy; cy += 16.15; }
  }

  // ---------- Meta rechts ----------
  doc.setDrawColor(LINE); doc.setLineWidth(0.5); doc.line(344.5, 154.3, 547.0, 154.3);
  const metaX = 344.6, metaR = 548.5;
  let my = 169.0;
  const metaRow = (k, v, vBold = true, vColor = INK) => {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10); hex(doc, GRAY); doc.text(k, metaX, my);
    doc.setFont('helvetica', vBold ? 'bold' : 'normal'); hex(doc, vColor);
    doc.text(String(v), metaR, my, { align: 'right' });
    my += 20;
  };
  if (inv.date) metaRow('Rechnungsdatum', fmtDate(inv.date));
  if (inv.serviceDate) metaRow('Leistungsdatum', fmtDate(inv.serviceDate));
  if (inv.dueDate) metaRow('Zahlbar bis', fmtDate(inv.dueDate));
  my += 16;
  if (company.taxNumber) metaRow('Steuernummer', company.taxNumber, false, '#000000');
  my += 31.6 - 20; // Abstand wie in der Vorlage
  const bezY = my;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); hex(doc, '#000000');
  doc.text('Bezahlung:', metaX, bezY);
  const statusText = status === 'bezahlt' ? 'Bezahlt' : status === 'teilbezahlt' ? 'teilbezahlt'
    : status === 'ueberfaellig' ? 'Überfällig' : status === 'entwurf' ? 'Entwurf' : 'unbezahlt';
  const statusColor = status === 'bezahlt' ? GREEN : status === 'teilbezahlt' ? ORANGE
    : status === 'entwurf' ? GRAY : RED;
  doc.setFont('helvetica', 'bold'); hex(doc, statusColor);
  doc.text(statusText, metaR, bezY, { align: 'right' });
  hex(doc, INK);

  // ---------- Auftragsadresse ----------
  const jobSame = !inv.jobAddress || inv.jobAddress === inv.customerAddress;
  const jobY = Math.max(302.5, addrLast + 45.9, bezY + 45.9);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); hex(doc, BLUE);
  const jobLabel = 'AUFTRAGSADRESSE / LEISTUNGSORT';
  doc.text(jobLabel, 56.8, jobY);
  let lastJobBase = jobY;
  if (jobSame) {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); hex(doc, INK);
    doc.text('entspricht Rechnungsadresse', 56.8 + doc.getTextWidth(jobLabel) + 0.3, jobY);
  } else {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); hex(doc, INK);
    for (const ln of wrapLines(doc, inv.jobAddress, 430)) {
      lastJobBase += 14.5; doc.text(ln, 56.8, lastJobBase);
    }
  }

  // ---------- Ueberschrift / Projekt (14 pt bold) ----------
  let titleBase = Math.max(345.0, lastJobBase + (jobSame ? 0 : 34.4));
  let nTitle = 0;
  if (inv.serviceTitle) {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(14); hex(doc, INK);
    const tl = wrapLines(doc, inv.serviceTitle, 462);
    nTitle = tl.length;
    tl.forEach((ln, i) => doc.text(ln, 56.8, titleBase + i * 18.5));
  }

  // ---------- Anrede + Einleitung ----------
  let gBase = titleBase + 34.4 + Math.max(0, nTitle - 1) * 18.5;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(11); hex(doc, INK);
  const greet = inv.customerName ? `Sehr geehrte/r ${String(inv.customerName).trim()},` : 'Sehr geehrte Damen und Herren,';
  const gl = wrapLines(doc, greet, 462);
  gl.forEach((ln, i) => doc.text(ln, 56.8, gBase + i * 14.5));
  let lastText = gBase + (gl.length - 1) * 14.5;
  if (inv.intro) {
    gBase = lastText + 14.5;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(11); hex(doc, '#000000');
    const il = wrapLines(doc, inv.intro, 462);
    il.forEach((ln, i) => doc.text(ln, 56.8, gBase + i * 14.5));
    lastText = gBase + (il.length - 1) * 14.5;
  }

  // ---------- Positionstabelle ----------
  const tableHeader = (yTop) => {
    doc.setDrawColor(INK); doc.setLineWidth(1); doc.line(T_L, yTop, T_R, yTop);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); hex(doc, BLUE);
    const hb = yTop + 12.7;
    doc.text('POS.', 56.3, hb);
    doc.text('LEISTUNG', 90.2, hb);
    doc.text('MENGE', COL_M + PAD, hb);
    doc.text('BETRAG in €', T_R - PAD, hb, { align: 'right' });
    doc.setDrawColor(LINE); doc.setLineWidth(0.5); doc.line(T_L, yTop + 18.9, T_R, yTop + 18.9);
    return yTop + 18.9;
  };
  const newPage = () => { doc.addPage(); return CONT_TOP; };

  let yTop = Math.max(421.5, lastText + 27.6);
  // Falls die Tabelle nicht mehr auf die Seite passt -> neue Seite
  if (yTop + 80 > 748) { yTop = newPage(); }
  let rowTop = tableHeader(yTop);
  let idx = 0;
  for (const line of calc.lines || []) {
    idx++;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    const descLines = wrapLines(doc, line.description || '', 234);
    const noteLines = line.note ? (() => { doc.setFontSize(8); return wrapLines(doc, line.note, 234); })() : [];
    if (!descLines.length) descLines.push('');
    const descN = descLines.length, noteN = noteLines.length;
    const lastOffset = 14.5 + (descN - 1) * 11.5 + (noteN ? 10.5 + (noteN - 1) * 10 : 0);
    const rowH = Math.max(23.8, lastOffset + 9.3);
    if (rowTop + rowH > 744) {
      rowTop = tableHeader(newPage());
    }
    const base = rowTop + 14.5;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); hex(doc, INK);
    doc.text(String(idx).padStart(2, '0'), 56.3, base);
    descLines.forEach((ln, i) => doc.text(ln, 90.2, base + i * 11.5));
    if (noteN) {
      doc.setFontSize(8); hex(doc, GRAY);
      noteLines.forEach((ln, i) => doc.text(ln, 90.2, base + (descN - 1) * 11.5 + 10.5 + i * 10));
    }
    doc.setFontSize(9); hex(doc, GRAY);
    const qParts = wrapLines(doc, `${fmtQty(line.qty)} ${line.unit || ''}`.trim(), 82);
    qParts.forEach((ln, i) => doc.text(ln, COL_M + PAD, base + i * 11.5));
    doc.setFont('helvetica', 'bold'); hex(doc, INK);
    const amt = inv.docType === 'storno' ? -line.lineNetCents : line.lineNetCents;
    doc.text(fmtEuro(amt), T_R - PAD, base, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setDrawColor(LINE); doc.setLineWidth(0.5);
    doc.line(T_L, rowTop + rowH, T_R, rowTop + rowH);
    rowTop += rowH;
  }
  if (!calc.lines || !calc.lines.length) {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); hex(doc, GRAY);
    doc.text('- keine Positionen -', 90.2, rowTop + 14.5);
    doc.setDrawColor(LINE); doc.setLineWidth(0.5); doc.line(T_L, rowTop + 23.8, T_R, rowTop + 23.8);
    rowTop += 23.8;
  }
  let lastLineY = rowTop;

  // ---------- Hinweis / Notizen (links) + Summen (rechts) ----------
  const paidRows = (inv.payments || []).map((p) => ['bezahlt:', -Number(p.amountCents || 0), GREEN, false]);
  const hasAfter = calc.paidCents > 0 || calc.alreadyInvoicedCents > 0;
  const afterRows = [];
  if (calc.paidCents > 0) for (const p of paidRows) afterRows.push(p);
  if (calc.alreadyInvoicedCents > 0) afterRows.push(['bereits abgerechnet:', -calc.alreadyInvoicedCents, GREEN, false]);
  if (hasAfter) afterRows.push(['RESTBETRAG', calc.remainingCents, INK, true]);

  const sumRows = [];
  const netShown = inv.docType === 'storno' ? -calc.subtotalNetCents : calc.subtotalNetCents;
  sumRows.push(['Zwischensumme', fmtEuro(netShown)]);
  if (calc.discountCents > 0) sumRows.push([inv.discountPercent ? `Rabatt (${inv.discountPercent}%)` : 'Rabatt', fmtEuro(-calc.discountCents)]);
  if (inv.vatMode === 'klein') sumRows.push(['Umsatzsteuer', '0 %']);
  else sumRows.push([`Umsatzsteuer ${calc.rate} %`, fmtEuro(calc.vatCents)]);
  sumRows.push(['GESAMTBETRAG', fmtEuro(calc.grossCents), true]);

  // linke Spalte: Hinweis + Notizen
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
  const hintLines = (inv.vatMode === 'klein')
    ? wrapLines(doc, 'Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.', 232) : [];
  const noteLinesL = inv.notes ? wrapLines(doc, inv.notes, 232) : [];
  const leftBlockH = hintLines.length ? 0 : (noteLinesL.length ? (noteLinesL.length - 1) * 11.5 : 0);

  const sumStep = 15.3;
  const grossLineY = (lastLineY + 13.2) + (sumRows.length - 1) * sumStep + 5.6;
  let afterLast = grossLineY;
  if (afterRows.length) afterLast = grossLineY + 12.0 + (afterRows.length - 1) * 14.5;
  const payTop = afterLast + 18.2;
  const payBottom = payTop + 41.4; // QR-Beschriftung
  const closingText = String(company.closing == null ? '' : company.closing).trim();
  let closeLines = [];
  if (closingText) { doc.setFont('helvetica', 'normal'); doc.setFontSize(11); closeLines = wrapLines(doc, closingText, 440); }
  const nameLinesC = wrapLines(doc, coName, 440);
  const closeFirst = payBottom + 19.6;
  const closeLast = closingText
    ? closeFirst + (closeLines.length - 1) * 14.5 + 14.5 + (nameLinesC.length - 1) * 14.5 + 14.5
    : payTop + 28;

  // Zu wenig Platz -> Summen/Zahlungsblock auf neue Seite
  if (Math.max(closeLast, payTop + 30) > 752) {
    doc.addPage();
    lastLineY = 44;
  }

  const sy = lastLineY + 13.2;
  // Hinweis links
  if (inv.vatMode === 'klein') {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); hex(doc, GRAY);
    doc.text('Hinweis:', 51.4, sy);
    doc.setFont('helvetica', 'normal');
    hintLines.forEach((ln, i) => doc.text(ln, 90.9, sy + i * 11.5));
  }
  if (noteLinesL.length) {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); hex(doc, GRAY);
    const nStart = sy + (hintLines.length ? hintLines.length * 11.5 + 6 : 0);
    noteLinesL.forEach((ln, i) => doc.text(ln, 51.4, nStart + i * 11.5));
  }

  // Summen rechts
  let ty = sy;
  for (const [k, v, bold] of sumRows) {
    doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(9);
    hex(doc, bold ? INK : GRAY); doc.text(k, SUMS_L + 0.1, ty);
    doc.setFont('helvetica', 'bold'); hex(doc, INK);
    doc.text(v, SUMS_R, ty, { align: 'right' });
    if (!bold) { /* weiter */ }
    ty += sumStep;
  }
  const grossBase = sy + (sumRows.length - 1) * sumStep;
  const gLineY = grossBase + 5.6;
  doc.setDrawColor(INK); doc.setLineWidth(1.5); doc.line(SUMS_L, gLineY, T_R, gLineY);
  let ay = gLineY + 12.0;
  for (const [k, v, col, bold] of afterRows) {
    doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(9);
    hex(doc, bold ? INK : GRAY); doc.text(k, SUMS_L + 0.1, ay);
    if (bold) doc.setFont('helvetica', 'bold');
    hex(doc, bold ? INK : col);
    doc.text(fmtEuro(v), SUMS_R, ay, { align: 'right' });
    ay += 14.5;
  }
  hex(doc, INK);
  const afterLastFinal = afterRows.length ? gLineY + 12.0 + (afterRows.length - 1) * 14.5 : gLineY;

  // ---------- Zahlungsinformation + QR ----------
  const payTopFinal = afterLastFinal + 18.2;
  const showPay = inv.showPaymentInfo !== false && !!company.iban;
  if (showPay) {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); hex(doc, PAYBLUE);
    doc.text('ZAHLUNGSINFORMATION', 51.4, payTopFinal);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); hex(doc, MUTED);
    doc.text(`Kontoinhaber: ${coName}  ·   IBAN: ${company.iban}`, 51.4, payTopFinal + 14.4);
    const bic = String(company.bic || '');
    doc.setFont('helvetica', 'bold');
    doc.text(`BIC: ${bic}`, 51.4, payTopFinal + 25.2);
    doc.text(`Verwendungszweck: ${String(inv.number || '')}`, 183.0, payTopFinal + 25.2);
    hex(doc, INK);
  }
  if (qr) {
    const qx = 500.1, qy = payTopFinal - 8.1;
    try { doc.addImage(qr, 'PNG', qx, qy, 37, 37); } catch (_) {}
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); hex(doc, BLUE);
    doc.text('WEBSITE', qx, qy + 39.2, { align: 'right' });
    doc.text('ÖFFNEN', 546.8, qy + 49.5, { align: 'right' });
    hex(doc, INK);
  }

  // ---------- Grussformel (Anpassung, unterhalb Zahlungsinfo) ----------
  doc.setFont('helvetica', 'normal'); doc.setFontSize(11);
  if (closingText) {
    hex(doc, INK);
    const cb = payTopFinal + 41.4 + 19.6;
    closeLines.forEach((ln, i) => doc.text(ln, 56.7, cb + i * 14.5));
    const nb = cb + (closeLines.length - 1) * 14.5 + 14.5;
    nameLinesC.forEach((ln, i) => doc.text(ln, 56.7, nb + i * 14.5));
  }

  // ---------- Fusszeile auf JEDER Seite ----------
  const drawFooter = () => {
    doc.setDrawColor(LINE); doc.setLineWidth(0.5); doc.line(51.3, FOOT_LINE, 546.9, FOOT_LINE);
    const hy = 777.6, by = 791.1, by2 = 803.6, lh = 12.5;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10); hex(doc, BLUE);
    doc.text('HANDWERKERADRESSE', 51.3, hy);
    doc.text('KONTAKT', 201.4, hy);
    doc.text('WEBSEITE', 369.0, hy);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10); hex(doc, GRAY);
    // Spalte 1
    let y1 = by;
    for (const ln of wrapLines(doc, coName, 146)) { doc.text(ln, 51.3, y1); y1 += lh; }
    if (addrLines.length) {
      let ax = 51.3;
      const street = addrLines[0], rest = addrLines.slice(1).join(' ');
      const baseLine = Math.max(by2, y1);
      if (street) {
        doc.setFontSize(9); doc.text(street, ax, baseLine);
        ax += doc.getTextWidth(street);
        if (rest) doc.text(' · ' + rest, ax, baseLine);
        doc.setFontSize(10);
      } else if (rest) doc.text(rest, ax, baseLine);
      let yExtra = baseLine + lh;
      for (const ln of wrapLines(doc, addrLines.slice(2).join(' '), 146)) { doc.text(ln, 51.3, yExtra); yExtra += lh; }
    }
    // Spalte 2
    let y2 = by;
    if (company.phone) { doc.text(String(company.phone), 201.4, y2); y2 += lh; }
    if (company.email) for (const ln of wrapLines(doc, company.email, 163.5)) { doc.text(ln, 201.4, y2); y2 += lh; }
    // Spalte 3
    if (company.website) {
      let y3 = by;
      doc.setDrawColor(GRAY); doc.setLineWidth(0.5);
      for (const ln of wrapLines(doc, company.website, 173.5)) {
        doc.text(ln, 369.0, y3);
        const w = doc.getTextWidth(ln);
        doc.line(369.0, y3 + 0.9, 369.0 + w, y3 + 0.9);
        y3 += lh;
      }
    }
    hex(doc, INK);
  };
  const pages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    drawFooter();
    if (pages > 1) {
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8); hex(doc, GRAY);
      doc.text(`Seite ${i}/${pages}`, 546.9, 828, { align: 'right' });
    }
  }
  const buf = doc.output('arraybuffer');
  return new Blob([buf], { type: 'application/pdf' });
}
