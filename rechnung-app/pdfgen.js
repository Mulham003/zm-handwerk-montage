// PDF-Export im Layout deiner bisherigen Rechnungen (Arial, #1D2733/#213A52/#66727E,
// Seitenränder ~18mm, Kopfzeile, Fußzeile auf jeder Seite, automatischer Seitenumbruch).
import { DOC_LABELS, effectiveStatus, fmtDate, fmtEuro } from './core.js';

const GRAY = '#66727e', LINE = '#c6ccd2';
function safeHex(v, fallback) { return /^#[0-9a-fA-F]{6}$/.test(String(v || '')) ? String(v) : fallback; }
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
function hex(doc, c) { doc.setTextColor(c); }

export async function generateInvoicePdfBlob(inv, company, calc) {
  const { jsPDF } = { jsPDF: await getJsPDF() };
  const doc = new jsPDF({ unit: 'pt', format: 'a4', compress: true });
  const label = DOC_LABELS[inv.docType] || DOC_LABELS.rechnung;
  const status = effectiveStatus(inv, calc);
  doc.setProperties({
    title: `${label.kind} ${inv.number || ''} – ${inv.customerName || ''}`.trim(),
    author: `${company.name || 'Zakaria Maat'} – ${company.brand || 'Handwerk & Montage'}`,
    subject: label.kind, creator: 'ZM Rechnungsapp',
  });
  const L = 51, R = 547, W = R - L;
  const INK = safeHex(company.ink, '#1d2733'), BLUE = safeHex(company.accent, '#213a52'), LINKBLUE = BLUE;
  const qr = await qrDataUrl();
  const logo = await loadLogo(company.logo);

  function footer(pageTitle) {
    const y = 776;
    doc.setDrawColor(LINE); doc.setLineWidth(0.5); doc.line(L, y, R, y);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); hex(doc, BLUE);
    doc.text('HANDWERKERADRESSE', L, y + 14); doc.text('KONTAKT', 210, y + 14); doc.text(pageTitle === 'QUITTUNG' ? 'WEB' : 'WEB', 365, y + 14);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); hex(doc, GRAY);
    const addr = (company.address || '').split('\n');
    doc.text(company.name || 'Zakaria Maat', L, y + 26);
    addr.forEach((ln, i) => doc.text(ln, L, y + 38 + i * 11));
    doc.text(company.phone || '', 210, y + 26);
    doc.text(company.email || '', 210, y + 38);
    doc.setTextColor(LINKBLUE); doc.text(company.website || '', 365, y + 26);
    hex(doc, INK);
  }
  function header() {
    let drewLogo = false;
    if (logo) {
      try {
        const maxW = 130, maxH = 36;
        const sc = Math.min(maxW / logo.w, maxH / logo.h);
        const lw = Math.max(1, logo.w * sc), lh = Math.max(1, logo.h * sc);
        doc.addImage(logo.data, logo.fmt, L, 76 - lh, lw, lh);
        drewLogo = true;
      } catch (_) {}
    }
    if (!drewLogo) {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(23); hex(doc, INK);
      doc.text((company.name || 'ZAKARIA MAAT').toUpperCase(), L, 60);
      doc.setFontSize(11.5); hex(doc, GRAY);
      doc.text((company.brand || 'HANDWERK & MONTAGE').toUpperCase(), L, 76);
    }
    doc.setFont('helvetica', 'bold'); doc.setFontSize(23); hex(doc, INK);
    doc.text(label.title, R, 60, { align: 'right' });
    if (inv.number) {
      doc.setFontSize(11); hex(doc, BLUE);
      doc.text(`${label.nrLabel} ${inv.number}`, R, 76, { align: 'right' });
    }
    doc.setDrawColor(INK); doc.setLineWidth(1.5); doc.line(57, 92, 553, 92);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); hex(doc, GRAY);
    doc.text(company.phone || '', L, 108);
    doc.text(company.email || '', 190, 108);
    doc.setTextColor(LINKBLUE); doc.text(company.website || '', 365, 108);
    doc.setDrawColor(LINE); doc.setLineWidth(0.4); doc.line(365, 110, 365 + (doc.getTextWidth(company.website || '') || 0), 110);
    hex(doc, INK);
  }
  function tableHeader(y) {
    doc.setDrawColor(INK); doc.setLineWidth(1); doc.line(L, y, R, y);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); hex(doc, BLUE);
    doc.text('POS.', L, y + 15); doc.text('LEISTUNG', L + 46, y + 15); doc.text('MENGE', 360, y + 15);
    doc.text('BETRAG in €', R, y + 15, { align: 'right' });
    doc.setDrawColor(LINE); doc.setLineWidth(0.5); doc.line(L, y + 21, R, y + 21);
    doc.setFont('helvetica', 'normal'); hex(doc, INK);
    return y + 21;
  }
  function newPage(withTableHeader) {
    doc.addPage(); // Fusszeile wird am Ende fuer alle Seiten gezeichnet
    if (withTableHeader) return tableHeader(48);
    return 64;
  }

  header();
  let y = 132;
  doc.setFontSize(9.5); hex(doc, GRAY);
  doc.text(`${company.name || 'Zakaria Maat'} · ${(company.address || '').replace(/\n/g, ' · ')}`, L, y);
  // Kundenadresse links
  doc.setFontSize(10.5); hex(doc, INK);
  let cy = y + 16;
  const custLines = [inv.customerName, ...(inv.customerAddress || '').split('\n')].filter(Boolean);
  for (const ln of custLines) { doc.text(ln, L, cy); cy += 13; }
  // Meta rechts
  const mx = 372, mv = R; let my = y + 10;
  doc.setDrawColor(LINE); doc.setLineWidth(0.5); doc.line(mx - 8, my - 8, R, my - 8);
  const meta = [];
  if (inv.date) meta.push(['Rechnungsdatum', fmtDate(inv.date)]);
  if (inv.serviceDate) meta.push(['Leistungsdatum', fmtDate(inv.serviceDate)]);
  if (company.taxNumber) meta.push(['Steuernummer', company.taxNumber]);
  if (inv.dueDate) meta.push(['Zahlbar bis', fmtDate(inv.dueDate)]);
  for (const [k, v] of meta) {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10); hex(doc, GRAY); doc.text(k, mx, my);
    doc.setFont('helvetica', 'bold'); hex(doc, INK); doc.text(v, mv, my, { align: 'right' });
    my += 14;
  }
  meta.length && (my += 2);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); hex(doc, INK); doc.text('Bezahlung:', mx, my);
  const statusText = status === 'bezahlt' ? (inv.status === 'bezahlt' && inv.payments && inv.payments.some((p) => p.method === 'Bar') ? 'Bar bezahlt' : 'Bezahlt') : status === 'teilbezahlt' ? 'teilbezahlt' : status === 'ueberfaellig' ? 'überfällig' : status === 'entwurf' ? 'Entwurf' : 'unbezahlt';
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(status === 'bezahlt' ? '#009300' : status === 'teilbezahlt' ? '#d97706' : status === 'entwurf' ? GRAY : '#c9211e');
  doc.text(statusText, mv, my, { align: 'right' });
  hex(doc, INK);

  y = Math.max(cy, my) + 26;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); hex(doc, BLUE);
  doc.text('AUFTRAGSADRESSE / LEISTUNGSORT', L, y);
  const jobSame = !inv.jobAddress || inv.jobAddress === inv.customerAddress;
  if (jobSame) {
    doc.setFont('helvetica', 'normal'); hex(doc, INK);
    doc.text('entspricht Rechnungsadresse', L + doc.getTextWidth('AUFTRAGSADRESSE / LEISTUNGSORT') + 6, y);
    y += 18;
  } else {
    y += 15;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); hex(doc, INK);
    for (const ln of inv.jobAddress.split('\n')) { doc.text(ln, L, y); y += 13; }
    y += 5;
  }
  if (inv.serviceTitle) {
    y += 14; doc.setFont('helvetica', 'bold'); doc.setFontSize(14.5); hex(doc, INK);
    const tLines = doc.splitTextToSize(inv.serviceTitle, W); doc.text(tLines, L, y); y += tLines.length * 18 + 6;
  }
  if (inv.intro) {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); hex(doc, INK);
    const iLines = doc.splitTextToSize(inv.intro, W); doc.text(iLines, L, y); y += iLines.length * 14 + 16;
  }

  // Positionen
  y = tableHeader(y);
  let idx = 0;
  for (const line of calc.lines) {
    idx++;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10); hex(doc, INK);
    const descLines = doc.splitTextToSize(line.description || '', 252);
    const noteLines = line.note ? doc.splitTextToSize(line.note, 252) : [];
    const rowH = Math.max(descLines.length * 13 + noteLines.length * 11, 22);
    if (y + rowH + 34 > 750) { y = newPage(true); }
    doc.text(String(idx).padStart(2, '0'), L, y + 14);
    doc.text(descLines, L + 46, y + 14);
    doc.setTextColor(GRAY);
    doc.text(`${fmtQty(line.qty)} ${line.unit || ''}`.trim(), 360, y + 14);
    hex(doc, INK); doc.setFont('helvetica', 'bold');
    const amt = inv.docType === 'storno' ? -line.lineNetCents : line.lineNetCents;
    doc.text(fmtEuro(calc.rate > 0 && inv.vatMode !== 'klein' ? line.lineNetCents : line.lineNetCents), R, y + 14, { align: 'right' });
    if (line.note) { doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); hex(doc, GRAY); doc.text(noteLines, L + 46, y + 14 + descLines.length * 13 - 2); }
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
    y += rowH + 4;
    doc.setDrawColor(LINE); doc.setLineWidth(0.5); doc.line(L, y, R, y);
    y += 6;
  }
  if (!calc.lines.length) { doc.text('— keine Positionen —', L + 46, y + 14); y += 24; }

  if (inv.notes) {
    doc.setFontSize(9.5); hex(doc, LINKBLUE);
    const nLines = doc.splitTextToSize(inv.notes, W); doc.text(nLines, L, y + 12); y += nLines.length * 12 + 16; hex(doc, INK);
  }
  if (y > 690) y = newPage(false);

  // Summen (rechts), §19-Hinweis (links) wie im Original
  const sy = y + 12;
  doc.setFontSize(10);
  if (inv.vatMode === 'klein') {
    doc.setFont('helvetica', 'bold'); hex(doc, GRAY); doc.text('Hinweis:', L, sy + 12);
    doc.setFont('helvetica', 'normal');
    const w = doc.splitTextToSize('Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.', 240);
    doc.text(w, L + 52, sy + 12);
  }
  let ty = sy;
  const totalRow = (labelText, centsValue, opt = {}) => {
    doc.setFont('helvetica', opt.bold ? 'bold' : 'normal'); doc.setFontSize(opt.bold ? 11 : 10);
    hex(doc, opt.bold ? INK : GRAY); doc.text(labelText, 360, ty);
    if (opt.color) doc.setTextColor(opt.color); else if (!opt.bold) hex(doc, INK);
    doc.text(fmtEuro(centsValue), R, ty, { align: 'right' });
    hex(doc, INK); ty += opt.bold ? 18 : 15;
    return ty;
  };
  totalRow('Zwischensumme', inv.docType === 'storno' ? -calc.subtotalNetCents : calc.subtotalNetCents);
  if (calc.discountCents > 0) totalRow(inv.discountPercent ? `Rabatt (${inv.discountPercent}%)` : 'Rabatt', -calc.discountCents);
  if (inv.vatMode !== 'klein') totalRow(`Umsatzsteuer ${calc.rate > 0 ? calc.rate + ' %' : ''}`.trim(), calc.vatCents);
  else totalRow('Umsatzsteuer', 0);
  const grossLabel = calc.remainingUnsignedCents >= 0 && (calc.paidCents > 0 || calc.alreadyInvoicedCents > 0) ? 'GESAMTBETRAG' : 'GESAMTBETRAG';
  totalRow(grossLabel, calc.grossCents, { bold: true });
  doc.setDrawColor(INK); doc.setLineWidth(1.5); doc.line(360, ty - 12, R, ty - 12);
  if (calc.paidCents > 0) {
    let first = true;
    for (const p of inv.payments || []) {
      totalRow(first ? 'bezahlt:' : '', -Number(p.amountCents || 0), { color: '#009300' });
      first = false;
    }
  }
  if (calc.alreadyInvoicedCents > 0) totalRow('bereits abgerechnet:', -calc.alreadyInvoicedCents, { color: '#009300' });
  if (calc.paidCents > 0 || calc.alreadyInvoicedCents > 0) {
    totalRow('RESTBETRAG', calc.remainingCents, { bold: true });
  }
  y = ty + 10;

  // Zahlungsinformation
  if (y > 700) y = newPage(false);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); hex(doc, LINKBLUE);
  doc.text('ZAHLUNGSINFORMATION', L, y); y += 15;
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor('#766e69');
  if (company.iban) {
    const line1 = `Kontoinhaber: ${company.name || 'Zakaria Maat'}  ·  IBAN: ${company.iban}`;
    doc.text(line1, L, y);
    const bicW = doc.getTextWidth(line1) + 18;
    doc.text(`BIC: ${company.bic || ''}`, L, y + 13);
    const vp = `Verwendungszweck: ${inv.number || ''}`;
    doc.setFont('helvetica', 'normal'); doc.text(vp, Math.min(L + bicW, 330), y + 13);
    y += 28;
  }
  if (inv.dueDate) { doc.text(`Bitte überweisen Sie den Betrag bis zum ${fmtDate(inv.dueDate)} unter Angabe des Verwendungszwecks.`, L, y); y += 14; }
  // QR + Website (wie Vorlage)
  if (qr) { try { doc.addImage(qr, 'PNG', R - 38, y - 6, 38, 38); } catch (_) {} }
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); hex(doc, BLUE);
  doc.text('WEBSITE ÖFFNEN', R - 46, y + 28, { align: 'right' });
  hex(doc, INK);

  y += 20; // QR steht rechts, die Gruessformel links daneben - kein grosser Abstand noetig
  if (y > 728) y = newPage(false);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); hex(doc, INK);
  const closingLines = doc.splitTextToSize(company.closing || 'Mit freundlichen Grüßen', W);
  doc.text(closingLines, L, y);
  doc.text(company.name || 'Zakaria Maat', L, y + closingLines.length * 13 + 2);

  // Fusszeile + Seitenzahlen auf JEDER Seite (wie in der Vorlage)
  const pages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i); footer(label.title);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); hex(doc, GRAY);
    doc.text(`Seite ${i}/${pages}`, R, 766, { align: 'right' });
  }
  const buf = doc.output('arraybuffer');
  return new Blob([buf], { type: 'application/pdf' });
}
