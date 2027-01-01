import { uid, todayISO, addDays, fmtDate, fmtEuro, parsePriceToCents, centsToInput, calcInvoice, effectiveStatus, nextInvoiceNumber, duplicateNumbers, invoiceFileName, DOC_LABELS, normalizeText } from './core.js';
import { parseFreeText } from './parser.js';
import { PROVIDER_PRESETS, defaultAISettings, getProvider, testProvider, extractInvoiceWithAI, extractInvoiceFromImagesWithAI, transcribeWithAPI, sanitizeSettingsForExport } from './providers.js';
import { transcribeLocalWhisper, startBrowserDictation, ocrImage, extractPdfText, recordAudio } from './localai.js';
import { generateInvoicePdfBlob } from './pdfgen.js';
import { SEED } from './seed.js';
import { loadSyncConfig, saveSyncConfig, clearSyncConfig, isSyncConfigured, findSyncGist, pushSync, pullSync, isRemoteNewer, defaultSyncConfig } from './sync.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STORE_KEY = 'zm-rechnungsapp-v1';
// Fallback fuer aeltere iOS-Versionen ohne strukturiertes Klonen (sonst waere die ganze App tot)
const clone = (o) => { const sc = globalThis.structuredClone; if (typeof sc === 'function') { try { return sc(o); } catch (_) {} } return JSON.parse(JSON.stringify(o)); };

const DEFAULT_INTRO = 'Anbei stelle ich Ihnen folgende Tätigkeiten in Rechnung:';
const DEFAULT_CLOSING = 'Mit freundlichen Grüßen';
function defaultCompany() {
  return {
    name: 'Zakaria Maat', brand: 'HANDWERK & MONTAGE',
    address: 'Senftenberger Ring 2\n13439 Berlin',
    phone: '+49 176 496 22 096', email: 'zakariamaat67@gmail.com',
    website: 'https://zm-handwerk-und-montage.de/',
    taxNumber: '17/429/02321', iban: 'DE65 3002 0900 5320 4987 63', bic: 'CMCIDEDDXXX',
    klein: true,
    logo: '', accent: '#213a52', ink: '#1d2733',
    intro: DEFAULT_INTRO, closing: DEFAULT_CLOSING, dueDays: 14,
  };
}
function normalizeState(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const settings = { ...defaultAISettings(), ...(s.settings || {}) };
  settings.appearance = { theme: 'system', ...((s.settings && s.settings.appearance) || {}) };
  return {
    ...s,
    company: { ...defaultCompany(), ...(s.company || {}) },
    customers: Array.isArray(s.customers) ? s.customers : [],
    services: Array.isArray(s.services) ? s.services : [],
    invoices: Array.isArray(s.invoices) ? s.invoices : [],
    expenses: Array.isArray(s.expenses) ? s.expenses : [],
    settings,
    updatedAt: s.updatedAt || '',
  };
}
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) { const s = JSON.parse(raw); if (s && s.invoices) return normalizeState(s); }
  } catch (_) {}
  return normalizeState({
    company: defaultCompany(),
    customers: clone(SEED.customers || []),
    services: clone(SEED.services || []),
    invoices: clone(SEED.invoices || []),
    expenses: [],
    settings: defaultAISettings(),
    seededAt: new Date().toISOString(),
  });
}
let state = loadState();
let syncConfig = loadSyncConfig();
let syncPushTimer = null;
let syncBusy = false;
let syncStatusMsg = '';
function save(opts = {}) {
  if (!opts.keepUpdatedAt) state.updatedAt = new Date().toISOString();
  try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
  catch (e) { toast('Speicher voll oder nicht verfügbar – bitte Backup exportieren.'); console.error(e); }
  if (!opts.skipSync) scheduleAutoPush();
}
function scheduleAutoPush(delay = 3500) {
  if (!syncConfig.autoPush || !isSyncConfigured(syncConfig)) return;
  clearTimeout(syncPushTimer);
  syncPushTimer = setTimeout(doAutoPush, delay);
}
async function doAutoPush() {
  if (syncBusy || !isSyncConfigured(syncConfig) || !syncConfig.autoPush || !navigator.onLine) return;
  syncBusy = true;
  try {
    const r = await pushSync(syncConfig, state);
    saveSyncConfig(syncConfig);
    syncStatusMsg = '✅ Automatisch hochgeladen · ' + new Date(r.updatedAt).toLocaleString('de-DE');
    renderSyncStatusOnly();
  } catch (e) {
    console.warn('Auto-Sync:', e);
    syncStatusMsg = '⚠ Automatischer Upload fehlgeschlagen: ' + e.message;
    renderSyncStatusOnly();
  } finally { syncBusy = false; }
}
function safeColor(v, fallback) { return /^#[0-9a-fA-F]{6}$/.test(String(v || '')) ? String(v) : fallback; }
function applyCustomization() {
  const co = state.company || defaultCompany();
  const root = document.documentElement;
  const accent = safeColor(co.accent, '#213a52'), ink = safeColor(co.ink, '#1d2733');
  root.style.setProperty('--doc-accent', accent);
  root.style.setProperty('--doc-ink', ink);
  root.style.setProperty('--accent', accent);
  root.style.setProperty('--topbar', ink);
  const themePref = (state.settings && state.settings.appearance && state.settings.appearance.theme) || 'system';
  const dark = themePref === 'dark' || (themePref === 'system' && !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches));
  root.dataset.theme = dark ? 'dark' : 'light';
  const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', ink);
  const coName = $('#appCoName'); if (coName) coName.textContent = co.name || 'ZM Handwerk & Montage';
  const coBrand = $('#appCoBrand'); if (coBrand) coBrand.textContent = `${(co.brand || 'HANDWERK & MONTAGE').toUpperCase()} · RECHNUNGEN`;
  document.title = `${co.name || 'ZM Handwerk & Montage'} – Rechnungen`;
  const logoEl = $('#appLogo');
  if (logoEl) {
    if (co.logo) logoEl.innerHTML = `<img src="${esc(co.logo)}" alt="Logo">`;
    else logoEl.textContent = (co.name || 'ZM').split(/\s+/).filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || 'ZM';
  }
}
let toastTimer = null;
function toast(msg, ms = 4200) {
  const t = $('#toast'); t.textContent = msg; t.style.display = 'block';
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.style.display = 'none'; }, ms);
}
function confirmDialog(title, html) {
  return new Promise((resolve) => {
    $('#confirmTitle').textContent = title; $('#confirmText').innerHTML = html;
    const m = $('#confirmModal'); m.classList.add('open');
    const ok = $('#confirmOk'), cancel = $('#confirmCancel');
    const done = (v) => { m.classList.remove('open'); ok.onclick = cancel.onclick = null; resolve(v); };
    ok.onclick = () => done(true); cancel.onclick = () => done(false);
  });
}
function showView(name) {
  $$('.view').forEach((v) => v.classList.toggle('active', v.id === 'view-' + name));
  $$('.bottomnav button').forEach((b) => b.classList.toggle('active', b.dataset.view === name));
  if (name === 'dashboard') renderDashboard();
  if (name === 'invoices') renderInvoices();
  if (name === 'customers') renderCustomers();
  if (name === 'catalog') renderServices();
  if (name === 'expenses') renderExpenses();
  if (name === 'settings') renderSettings();
  if (name === 'editor') { renderPreview(); }
  window.scrollTo({ top: 0 });
}
function blankInvoice(docType = 'rechnung', preset = {}) {
  const today = todayISO();
  const co = state.company || defaultCompany();
  const dueDays = Number.isFinite(Number(co.dueDays)) && Number(co.dueDays) >= 0 ? Math.round(Number(co.dueDays)) : 14;
  return {
    id: '', docType, number: nextInvoiceNumber(state.invoices, today), year: today.slice(0, 4),
    customerId: '', customerName: '', customerAddress: '', jobAddress: '',
    serviceTitle: '', intro: co.intro || DEFAULT_INTRO,
    date: today, serviceDate: today, dueDate: addDays(today, dueDays),
    items: [{ id: uid(), description: '', qty: 1, unit: 'Pauschale', unitPriceCents: 0, priceType: 'netto', category: 'arbeit' }],
    discountPercent: 0, discountFixedCents: 0,
    vatMode: co.klein === false ? 'regel' : 'klein', vatRate: 19,
    payments: [], status: 'offen', showPaymentInfo: true, notes: '', alreadyInvoicedCents: 0,
    ...preset,
  };
}
let draft = blankInvoice();
let editingId = '';

// ---------- Editor ----------
function syncDraftFromForm() {
  draft.docType = $('#fDocType').value;
  draft.number = $('#fNumber').value.trim();
  draft.year = (draft.date || '').slice(0, 4);
  draft.date = $('#fDate').value; draft.serviceDate = $('#fServiceDate').value; draft.dueDate = $('#fDueDate').value;
  draft.status = $('#fStatus').value;
  draft.customerId = $('#fCustomerId').value;
  draft.customerName = $('#fCustomerName').value.trim();
  draft.customerAddress = $('#fCustomerAddress').value;
  draft.jobAddress = $('#fJobAddress').value;
  draft.serviceTitle = $('#fServiceTitle').value;
  draft.intro = $('#fIntro').value;
  draft.discountPercent = parseFloat($('#fDiscountPercent').value) || 0;
  draft.discountFixedCents = parsePriceToCents($('#fDiscountFixed').value);
  draft.vatMode = $('#fVatMode').value; draft.vatRate = parseFloat($('#fVatRate').value) || 19;
  draft.alreadyInvoicedCents = parsePriceToCents($('#fAlreadyInvoiced').value);
  draft.notes = $('#fNotes').value; draft.showPaymentInfo = $('#fShowPayment').checked;
}
function applyDraftToForm() {
  $('#editorTitle').textContent = editingId ? `${(DOC_LABELS[draft.docType] || {}).kind || 'Dokument'} ${draft.number || ''} bearbeiten` : `Neue ${((DOC_LABELS[draft.docType] || {}).kind || 'Rechnung').toLowerCase()}`;
  $('#fDocType').value = draft.docType || 'rechnung';
  $('#fNumber').value = draft.number || '';
  $('#fDate').value = draft.date || todayISO(); $('#fServiceDate').value = draft.serviceDate || ''; $('#fDueDate').value = draft.dueDate || '';
  $('#fStatus').value = draft.status || 'offen';
  $('#fCustomerId').value = draft.customerId || ''; $('#fCustomerSearch').value = draft.customerName || '';
  $('#fCustomerName').value = draft.customerName || ''; $('#fCustomerAddress').value = draft.customerAddress || '';
  $('#fJobAddress').value = draft.jobAddress || ''; $('#fServiceTitle').value = draft.serviceTitle || '';
  $('#fIntro').value = draft.intro || '';
  $('#fDiscountPercent').value = draft.discountPercent || ''; $('#fDiscountFixed').value = draft.discountFixedCents ? (draft.discountFixedCents / 100) : '';
  $('#fVatMode').value = draft.vatMode || 'klein'; $('#fVatRate').value = draft.vatRate || 19;
  $('#fAlreadyInvoiced').value = draft.alreadyInvoicedCents ? (draft.alreadyInvoicedCents / 100) : '';
  $('#rowAlready').classList.toggle('hidden', draft.docType !== 'schluss');
  $('#fNotes').value = draft.notes || ''; $('#fShowPayment').checked = draft.showPaymentInfo !== false;
  renderItems(); renderPayments(); updateNumberHint(); renderTotalsAndPreview(); renderDocActions();
}
function renderItems() {
  const body = $('#itemsBody'); body.innerHTML = '';
  (draft.items || []).forEach((it, i) => {
    const tr = document.createElement('tr');
    const lineCents = Math.round((Number(it.qty) || 0) * (Number(it.unitPriceCents) || 0));
    tr.innerHTML = `
      <td><input data-f="description" value="${esc(it.description)}" class="${it.uncertain ? 'uncertain' : ''}" placeholder="Leistung"></td>
      <td><input data-f="qty" type="number" min="0" step="0.25" value="${it.qty ?? 1}"></td>
      <td><select data-f="unit">${['Pauschale', 'Stunde', 'Stunden', 'Stück', 'm', 'h'].map((u) => `<option ${u === it.unit ? 'selected' : ''}>${u}</option>`).join('')}</select></td>
      <td><input data-f="unitPrice" type="number" min="0" step="0.01" value="${it.unitPriceCents ? (it.unitPriceCents / 100) : ''}" placeholder="0,00"></td>
      <td><select data-f="priceType"><option value="netto" ${it.priceType !== 'brutto' ? 'selected' : ''}>Netto</option><option value="brutto" ${it.priceType === 'brutto' ? 'selected' : ''}>Brutto</option></select></td>
      <td><select data-f="category"><option value="arbeit" ${it.category === 'arbeit' ? 'selected' : ''}>Arbeit</option><option value="material" ${it.category === 'material' ? 'selected' : ''}>Material</option><option value="anfahrt" ${it.category === 'anfahrt' ? 'selected' : ''}>Anfahrt</option></select></td>
      <td><b>${fmtEuro(lineCents)}</b></td>
      <td><button type="button" class="iconbtn" data-del-item="${i}" title="Position löschen">🗑</button></td>`;
    tr.querySelectorAll('[data-f]').forEach((el) => {
      el.addEventListener('input', () => {
        const f = el.dataset.f;
        if (f === 'qty') it.qty = parseFloat(el.value) || 0;
        else if (f === 'unitPrice') it.unitPriceCents = parsePriceToCents(el.value);
        else it[f] = el.value;
        renderTotalsAndPreview(false);
        const amtCell = tr.children[6]; if (amtCell) amtCell.innerHTML = `<b>${fmtEuro(Math.round((Number(it.qty) || 0) * (Number(it.unitPriceCents) || 0)))}</b>`;
      });
      el.addEventListener('change', () => { renderTotalsAndPreview(false); });
    });
    tr.querySelector('[data-del-item]').addEventListener('click', () => { draft.items.splice(i, 1); if (!draft.items.length) draft.items.push({ id: uid(), description: '', qty: 1, unit: 'Pauschale', unitPriceCents: 0, priceType: 'netto', category: 'arbeit' }); renderItems(); renderTotalsAndPreview(false); });
    body.appendChild(tr);
  });
}
function renderPayments() {
  const box = $('#payList'); box.innerHTML = '';
  (draft.payments || []).forEach((p, i) => {
    const div = document.createElement('div'); div.className = 'payline';
    div.innerHTML = `<span>${esc(fmtDate(p.date))} · ${esc(p.method || 'Zahlung')}${p.uncertain ? ' · <span style="color:var(--orange);font-weight:700">prüfen</span>' : ''}<br><small style="color:var(--gray)">${esc(p.note || '')}</small></span><span><b>− ${fmtEuro(p.amountCents, true)}</b> <button class="iconbtn" data-del-pay="${i}">🗑</button></span>`;
    div.querySelector('[data-del-pay]').addEventListener('click', () => { draft.payments.splice(i, 1); renderPayments(); renderTotalsAndPreview(false); });
    box.appendChild(div);
  });
}
function renderTotalsAndPreview(applyForm = true) {
  if (applyForm) syncDraftFromForm();
  const calc = calcInvoice(draft);
  const st = effectiveStatus(draft, calc);
  const rows = [];
  rows.push(`<div class="trow"><span>Zwischensumme (netto)</span><b>${fmtEuro(calc.subtotalNetCents)}</b></div>`);
  if (calc.discountCents) rows.push(`<div class="trow"><span>Rabatt</span><b>− ${fmtEuro(calc.discountCents)}</b></div>`);
  rows.push(`<div class="trow"><span>Umsatzsteuer ${draft.vatMode === 'klein' ? '(§19: 0 %)' : `(${calc.rate} %)`}</span><b>${fmtEuro(calc.vatCents)}</b></div>`);
  rows.push(`<div class="trow grand"><span>Gesamtbetrag</span><b>${fmtEuro(calc.grossUnsignedCents, true)}</b></div>`);
  if (calc.paidCents) rows.push(`<div class="trow"><span class="green">Bezahlt</span><b class="green">− ${fmtEuro(calc.paidCents)}</b></div>`);
  if (calc.alreadyInvoicedCents) rows.push(`<div class="trow"><span class="green">Bereits abgerechnet</span><b class="green">− ${fmtEuro(calc.alreadyInvoicedCents)}</b></div>`);
  if (calc.paidCents || calc.alreadyInvoicedCents) rows.push(`<div class="trow grand"><span>Restbetrag</span><b>${fmtEuro(calc.remainingUnsignedCents, true)}</b></div>`);
  rows.push(`<div class="trow"><span>Status</span><b>${{ bezahlt: 'Bezahlt', teilbezahlt: 'Teilbezahlt', offen: 'Unbezahlt', ueberfaellig: 'Überfällig', entwurf: 'Entwurf' }[st]}</b></div>`);
  $('#totalsBox').innerHTML = rows.join('');
  $('#rowAlready').classList.toggle('hidden', draft.docType !== 'schluss');
  renderPreview(calc, st);
}
function renderPreview(calcArg, stArg) {
  syncDraftFromFormSilent();
  const calc = calcArg || calcInvoice(draft);
  const st = stArg || effectiveStatus(draft, calc);
  const label = DOC_LABELS[draft.docType] || DOC_LABELS.rechnung;
  const co = state.company;
  const metaRow = (k, v) => v ? `<tr><td class="k">${k}</td><td class="v">${esc(v)}</td></tr>` : '';
  const statusText = st === 'bezahlt' ? 'Bezahlt' : st === 'teilbezahlt' ? 'teilbezahlt' : st === 'ueberfaellig' ? 'Überfällig' : st === 'entwurf' ? 'Entwurf' : 'unbezahlt';
  const statusColor = st === 'bezahlt' ? '#00a933' : st === 'teilbezahlt' ? '#d97706' : st === 'entwurf' ? '#66727e' : '#c9211e';
  const posRows = calc.lines.map((l, i) => `<tr><td>${String(i + 1).padStart(2, '0')}</td><td>${esc(l.description || '-')}${l.note ? `<br><small class="note">${esc(l.note)}</small>` : ''}</td><td class="qty">${esc((l.qty) + ' ' + (l.unit || ''))}</td><td class="r">${fmtEuro(draft.docType === 'storno' ? -l.lineNetCents : l.lineNetCents)}</td></tr>`).join('') || '<tr><td></td><td class="qty">- keine Positionen -</td><td></td><td></td></tr>';
  const vatRow = draft.vatMode === 'klein'
    ? `<div class="r"><span class="k">Umsatzsteuer</span><b>0 %</b></div>`
    : `<div class="r"><span class="k">Umsatzsteuer ${calc.rate} %</span><b>${fmtEuro(calc.vatCents)}</b></div>`;
  const sumRows = [
    `<div class="r"><span class="k">Zwischensumme</span><b>${fmtEuro(draft.docType === 'storno' ? -calc.subtotalNetCents : calc.subtotalNetCents)}</b></div>`,
    calc.discountCents ? `<div class="r"><span class="k">Rabatt</span><b>${fmtEuro(-calc.discountCents)}</b></div>` : '',
    vatRow,
    `<div class="r grand"><span>GESAMTBETRAG</span><span>${fmtEuro(calc.grossCents)}</span></div>`,
    ...((draft.payments || []).map((p) => `<div class="r"><span class="k">bezahlt:</span><b style="color:#00a933">${fmtEuro(-Number(p.amountCents || 0))}</b></div>`)),
    calc.alreadyInvoicedCents ? `<div class="r"><span class="k">bereits abgerechnet:</span><b style="color:#00a933">${fmtEuro(-calc.alreadyInvoicedCents)}</b></div>` : '',
    (calc.paidCents || calc.alreadyInvoicedCents) ? `<div class="r grand"><span>RESTBETRAG</span><span>${fmtEuro(calc.remainingCents)}</span></div>` : '',
  ].join('');
  const jobSame = !draft.jobAddress || draft.jobAddress === draft.customerAddress;
  const greet = draft.customerName ? `Sehr geehrte/r ${String(draft.customerName).trim()},` : 'Sehr geehrte Damen und Herren,';
  const addrArr = String(co.address || '').split('\n').map((x) => x.trim()).filter(Boolean);
  const brandHtml = co.logo
    ? `<img class="brand-logo" src="${esc(co.logo)}" alt="Logo">`
    : `${esc((co.name || 'ZAKARIA MAAT').toUpperCase())}<small>${esc((co.brand || '').toUpperCase())}</small>`;
  $('#preview').innerHTML = `
    <div class="ph"><div class="brand">${brandHtml}</div>
    <div class="doctitle">${esc(label.title)}${draft.number ? `<small>${esc(label.nrLabel)} ${esc(draft.number)}</small>` : ''}</div></div>
    <hr class="head">
    <div class="contact"><span>${esc(co.phone)}</span><span>${esc(co.email)}</span><span class="weblink">${esc(co.website)}</span></div>
    <div class="sender"><span class="k">${esc(co.name)} · </span>${addrArr[0] ? `<span class="street">${esc(addrArr[0])}</span>` : ''}${addrArr.length > 1 ? `<span class="k"> · ${esc(addrArr.slice(1).join(' · '))}</span>` : ''}</div>
    <div class="addrmeta"><div class="cust">${[draft.customerName, ...String(draft.customerAddress || '').split('\n')].filter((x) => x && x.trim()).map(esc).join('<br>')}</div>
    <table class="metaTable">${metaRow('Rechnungsdatum', draft.date ? fmtDate(draft.date) : '')}${metaRow('Leistungsdatum', draft.serviceDate ? fmtDate(draft.serviceDate) : '')}${metaRow('Zahlbar bis', draft.dueDate ? fmtDate(draft.dueDate) : '')}${metaRow('Steuernummer', co.taxNumber)}
    <tr><td class="k" style="color:#000!important">Bezahlung:</td><td class="v"><b style="color:${statusColor}">${statusText}</b></td></tr></table></div>
    <div class="joblabel">AUFTRAGSADRESSE / LEISTUNGSORT ${jobSame ? '<span class="jobsame">entspricht Rechnungsadresse</span>' : ''}</div>
    ${jobSame ? '' : `<div class="jobaddr">${esc(draft.jobAddress).replace(/\n/g, '<br>')}</div>`}
    ${draft.serviceTitle ? `<div class="jobtitle">${esc(draft.serviceTitle)}</div>` : ''}
    <div class="greet">${esc(greet)}</div>
    ${draft.intro ? `<div class="introline">${esc(draft.intro)}</div>` : ''}
    <table class="pos"><colgroup><col style="width:6.8%"><col style="width:49.5%"><col style="width:25.4%"><col style="width:18.3%"></colgroup><thead><tr><th>POS.</th><th>LEISTUNG</th><th>MENGE</th><th class="r">BETRAG in €</th></tr></thead><tbody>${posRows}</tbody></table>
    <div class="sumband">
      <div class="hintcol">${draft.vatMode === 'klein' ? '<b>Hinweis:</b> Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.' : ''}${draft.vatMode === 'klein' && draft.notes ? '<br>' : ''}${draft.notes ? `<span class="notes">${esc(draft.notes)}</span>` : ''}</div>
      <div class="sumbox">${sumRows}</div></div>
    ${draft.showPaymentInfo !== false && co.iban ? `<div class="paywrap"><div class="payinfo"><b class="pl">ZAHLUNGSINFORMATION</b><br>Kontoinhaber: ${esc(co.name)} &nbsp;?&nbsp; IBAN: ${esc(co.iban)}<br><b>BIC: ${esc(co.bic || '')}</b> &nbsp; <b>Verwendungszweck: ${esc(draft.number || '')}</b></div><div class="qrbox"><img src="assets/qr-website.png" alt="QR"><div class="qrlabels"><span>WEBSITE</span><span>?FFNEN</span></div></div></div>` : ''}
    <div class="closing">${esc(co.closing || DEFAULT_CLOSING).replace(/\n/g, '<br>')}<br>${esc(co.name)}</div>
    <div class="foot"><div class="fc1"><b>HANDWERKERADRESSE</b><br>${esc(co.name)}<br>${addrArr[0] ? `<span class="street">${esc(addrArr[0])}</span>` : ''}${addrArr.length > 1 ? `<span class="k"> · ${esc(addrArr.slice(1).join(' '))}</span>` : ''}</div><div class="fc2"><b>KONTAKT</b><br>${esc(co.phone)}<br>${esc(co.email)}</div><div class="fc3"><b>WEBSEITE</b><br><span class="weblink">${esc(co.website)}</span></div></div>`;
  fitPreview();
}
function fitPreview() {
  const wrap = document.querySelector('.preview-wrap'); const page = $('#preview');
  if (!wrap || !page) return;
  const avail = wrap.clientWidth - 20;
  const scale = avail > 80 ? Math.min(1, avail / 794) : 1;
  page.style.zoom = scale < 1 ? String(Math.round(scale * 1000) / 1000) : '';
}
window.addEventListener('resize', fitPreview);
function syncDraftFromFormSilent() {
  // Wie syncDraftFromForm, aber ohne Seiteneffekte (fuer Preview aus renderPreview heraus)
  const prevNumber = draft.number;
  syncDraftFromForm();
  draft.number = $('#fNumber').value.trim() || prevNumber;
}
function updateNumberHint() {
  const n = $('#fNumber').value.trim();
  const hint = $('#numberHint');
  if (!n) { hint.textContent = 'Tipp: „Nächste“ schlägt die nächste freie Nummer vor.'; return; }
  const dup = state.invoices.some((i) => i.number === n && i.id !== editingId && i.docType === (draft.docType || 'rechnung'));
  hint.textContent = dup ? '⚠ Diese Nummer existiert bereits (andere Art ggf. ausgenommen). Bitte prüfen.' : '';
  hint.style.color = dup ? 'var(--red)' : '';
}
function renderDocActions() {
  const box = $('#editorDocActions'); box.innerHTML = '';
  if (!editingId) return;
  const add = (label, fn, cls = 'ghost') => { const b = document.createElement('button'); b.className = `btn ${cls} small`; b.textContent = label; b.onclick = fn; box.appendChild(b); };
  if (draft.docType === 'angebot' || draft.docType === 'kostenvoranschlag') add('➡️ In Rechnung umwandeln', async () => { await cloneAs('rechnung', true); });
  if (draft.docType === 'rechnung' || draft.docType === 'schluss' || draft.docType === 'abschlag') {
    add('✉️ Zahlungserinnerung', async () => cloneAs('erinnerung', false));
    add('🚨 Mahnung', async () => cloneAs('mahnung', false));
    add('↩️ Storno erstellen', async () => cloneAs('storno', true));
  }
  add('⧉ Duplizieren', async () => cloneAs(draft.docType, true));
}
async function cloneAs(newType, newNumber, clearPayments = false) {
  syncDraftFromForm();
  const src = clone(draft);
  const nd = blankInvoice(newType, {
    customerId: src.customerId, customerName: src.customerName, customerAddress: src.customerAddress, jobAddress: src.jobAddress,
    serviceTitle: src.serviceTitle, intro: newType === 'erinnerung' || newType === 'mahnung' ? 'Bitte überweisen Sie den offenen Betrag bis zum genannten Datum.' : src.intro,
    serviceDate: src.serviceDate, dueDate: newType === 'erinnerung' ? addDays(todayISO(), 7) : newType === 'mahnung' ? addDays(todayISO(), 5) : src.dueDate,
    items: clone(src.items), discountPercent: src.discountPercent, discountFixedCents: src.discountFixedCents,
    vatMode: src.vatMode, vatRate: src.vatRate, showPaymentInfo: src.showPaymentInfo, notes: src.notes,
    payments: clearPayments ? [] : [],
    status: newType === 'storno' ? 'bezahlt' : 'offen',
  });
  if (newType === 'schluss') nd.alreadyInvoicedCents = src.alreadyInvoicedCents || 0;
  if (!nd.number || newNumber) nd.number = nextInvoiceNumber(state.invoices, nd.date);
  draft = nd; editingId = '';
  applyDraftToForm();
  toast(`${(DOC_LABELS[newType] || {}).kind} als neuer Entwurf geöffnet – bitte prüfen und speichern.`);
  showView('editor');
}
function openInvoice(id) {
  const inv = state.invoices.find((i) => i.id === id); if (!inv) return;
  draft = clone(inv); editingId = inv.id;
  clearAiWarnings(); applyDraftToForm(); showView('editor');
}
function newInvoice(docType = 'rechnung', preset = {}) {
  draft = blankInvoice(docType, preset); editingId = '';
  $('#aiText').value = ''; clearAiWarnings(); clearAiStatus();
  applyDraftToForm(); showView('editor');
  setTimeout(() => $('#aiText').focus(), 60);
}

// ---------- Speichern / PDF ----------
function ensureCustomerFromDraft() {
  if (!draft.customerName) return;
  if (draft.customerId) {
    const c = state.customers.find((x) => x.id === draft.customerId);
    if (c) { c.name = draft.customerName; if (draft.customerAddress) c.address = draft.customerAddress; return; }
  }
  const existing = state.customers.find((c) => normalizeText(c.name) === normalizeText(draft.customerName));
  if (existing) { draft.customerId = existing.id; if (draft.customerAddress) existing.address = draft.customerAddress; return; }
  const c = { id: uid(), name: draft.customerName, address: draft.customerAddress || '', phone: '', email: '', notes: '' };
  state.customers.push(c); draft.customerId = c.id;
}
async function saveInvoice(silent = false) {
  syncDraftFromForm();
  if (!draft.customerName) { if (!(await confirmDialog('Kunde fehlt', 'Der Kundenname ist leer. Trotzdem als Entwurf speichern?'))) return false; draft.status = 'entwurf'; }
  if (!draft.items.some((i) => (i.description || '').trim())) { if (!(await confirmDialog('Keine Leistung', 'Es gibt keine beschriebene Position. Trotzdem speichern?'))) return false; }
  if (draft.number) {
    const dup = state.invoices.find((i) => i.number === draft.number && i.id !== editingId);
    if (dup && !(await confirmDialog('Doppelte Nummer', `Die Nummer <b>${esc(draft.number)}</b> existiert bereits (${esc((DOC_LABELS[dup.docType] || {}).kind)}). Trotzdem speichern?`))) return false;
  }
  ensureCustomerFromDraft();
  if (!draft.id) draft.id = uid();
  draft.year = (draft.date || todayISO()).slice(0, 4);
  const calc = calcInvoice(draft);
  // Manuell gewaehlten Bezahlstatus respektieren (offen/bezahlt/teilbezahlt/entwurf).
  if (!['offen', 'bezahlt', 'teilbezahlt', 'entwurf'].includes(draft.status)) draft.status = 'offen';
  const idx = state.invoices.findIndex((i) => i.id === draft.id);
  const copy = clone(draft);
  if (idx >= 0) state.invoices[idx] = copy; else state.invoices.unshift(copy);
  editingId = draft.id; save(); applyDraftToForm();
  if (!silent) toast('Gespeichert: ' + (draft.number || 'ohne Nummer'));
  return true;
}
async function downloadInvoicePdf(inv) {
  const calc = calcInvoice(inv);
  if (!inv.items.some((i) => i.description) && !inv.number) toast('Tipp: Bitte Nummer/Positionen prüfen, bevor du die finale PDF versiehst.');
  setAiStatus('PDF wird erstellt …');
  try {
    const blob = await generateInvoicePdfBlob(inv, state.company, calc);
    const fname = invoiceFileName(inv, calc);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = fname;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 8000);
    clearAiStatus(); toast('PDF: ' + fname);
  } catch (e) {
    clearAiStatus();
    toast('PDF fehlgeschlagen: ' + e.message + ' (Internet für die PDF-Bibliothek nötig, danach gecacht)');
  }
}
async function downloadPdf() {
  syncDraftFromForm();
  await downloadInvoicePdf(draft);
}
// ---------- KI-Flows ----------
function setAiStatus(msg, progressPct = null) {
  const el = $('#aiStatus'); el.classList.remove('hidden'); el.textContent = msg || '';
  const bar = $('#aiProgress');
  if (progressPct != null) { bar.style.display = 'block'; bar.querySelector('i').style.width = Math.min(100, Math.max(0, progressPct)) + '%'; }
}
function clearAiStatus() { $('#aiStatus').classList.add('hidden'); $('#aiProgress').style.display = 'none'; }
function clearAiWarnings() { const w = $('#aiWarnings'); w.classList.add('hidden'); w.innerHTML = ''; }
function showWarnings(parsed, extra = []) {
  const all = [...(parsed.warnings || []), ...(parsed.uncertain || []), ...extra];
  const box = $('#aiWarnings');
  if (!all.length) { box.classList.remove('hidden'); box.innerHTML = '<b>✅ Keine offenen Hinweise.</b> Bitte trotzdem Beträge kurz prüfen.'; return; }
  box.classList.remove('hidden');
  box.innerHTML = '<b>⚠ Bitte prüfen / bestätigen:</b><ul>' + all.map((w) => `<li>${esc(w)}</li>`).join('') + '</ul>';
}
async function privacyGate() {
  if (state.settings.mode !== 'external') return false;
  const pText = 'Die folgenden Daten werden an den konfigurierten externen Anbieter gesendet' + (state.settings.privacyStrict && !state.settings.sendCustomerData ? ' (Kundennamen, Adressen, Telefon/E-Mail werden vorher anonymisiert).' : ' (inkl. Kundendaten entsprechend deiner Einstellung).');
  return await confirmDialog('Externe KI', pText + '<br><br>Weiter?');
}
function applyParsed(parsed, sourceLabel) {
  // Kunde
  const custField = $('#fCustomerName');
  if (parsed.customer) {
    $('#fCustomerId').value = parsed.customer.id || '';
    $('#fCustomerSearch').value = parsed.customer.name || '';
    custField.value = parsed.customer.name || '';
    if (parsed.customer.isNew) custField.classList.add('uncertain');
    if (parsed.customerAddress) $('#fCustomerAddress').value = parsed.customerAddress;
  }
  if (parsed.serviceDate) $('#fServiceDate').value = parsed.serviceDate;
  if (parsed.items && parsed.items.length) {
    draft.items = parsed.items.map((it) => ({ id: uid(), description: it.description || '', qty: Number(it.qty) || 1, unit: it.unit || 'Pauschale', unitPriceCents: Math.round(Number(it.unitPriceCents) || 0), priceType: it.priceType || 'netto', category: it.category || 'arbeit', uncertain: !!it.uncertain, catalogServiceId: it.catalogServiceId || '' }));
    const firstDesc = parsed.items.find((i) => i.description);
    if (firstDesc && !$('#fServiceTitle').value) $('#fServiceTitle').value = firstDesc.description.replace(/\.$/, '').slice(0, 80);
    if (parsed.serviceTitle && !$('#fServiceTitle').value) $('#fServiceTitle').value = parsed.serviceTitle;
  }
  if (parsed.payments && parsed.payments.length) {
    draft.payments = [...(draft.payments || []), ...parsed.payments.map((p) => ({ id: uid(), date: p.date || todayISO(), amountCents: Math.round(Number(p.amountCents) || 0), method: p.method || 'Anzahlung', note: p.note || 'Aus Eingabe erkannt – bitte prüfen', uncertain: !!p.uncertain }))];
  }
  if (parsed.discountPercent) $('#fDiscountPercent').value = parsed.discountPercent;
  syncDraftFromForm(); renderItems(); renderPayments(); renderTotalsAndPreview(false);
  showWarnings(parsed);
  setAiStatus(`✅ Entwurf aus ${sourceLabel} übernommen. Bitte die Hinweise oben prüfen und dann speichern.`);
  toast('Entwurf erstellt – bitte prüfen!');
}
function llmDataToParsed(data, localParsed) {
  const items = (data.items || []).map((it) => ({
    id: uid(), description: it.description || '', qty: Number(it.quantity ?? it.qty) || 1, unit: it.unit || 'Pauschale',
    unitPriceCents: Math.round((Number(it.unitPrice) || 0) * 100), priceType: it.priceType === 'brutto' ? 'brutto' : 'netto',
    category: ['arbeit', 'material', 'anfahrt'].includes(it.category) ? it.category : 'arbeit', uncertain: false,
  }));
  const payments = (data.payments || []).map((p) => ({ id: uid(), date: todayISO(), amountCents: Math.round((Number(p.amount) || 0) * 100), method: 'Anzahlung', note: p.note || 'Von KI erkannt – bitte prüfen', uncertain: true }));
  let customer = null;
  if (data.customerName) {
    const found = state.customers.find((c) => normalizeText(c.name) === normalizeText(data.customerName));
    customer = found ? { ...found } : { id: '', name: data.customerName, address: data.customerAddress || '', isNew: true };
  }
  const warnings = [...(data.warnings || [])];
  // Widerspruchs-Check gegen lokalen Parser
  if (localParsed && items.length && localParsed.items.length) {
    const localSum = localParsed.items.reduce((a, i) => a + (i.unitPriceCents || 0) * (i.qty || 1), 0);
    const llmSum = items.reduce((a, i) => a + i.unitPriceCents * i.qty, 0);
    if (localSum && llmSum && localSum !== llmSum) warnings.push(`Unterschiedliche Beträge: lokale Erkennung ${(localSum / 100).toFixed(2)} € vs. KI ${(llmSum / 100).toFixed(2)} € – bitte klären, welcher stimmt.`);
  }
  return {
    customer, customerAddress: customer && !customer.isNew ? (customer.address || '') : (data.customerAddress || ''),
    serviceDate: data.serviceDate || '', serviceTitle: data.serviceTitle || '',
    items, payments, discountPercent: Number(data.discountPercent) || 0,
    warnings, uncertain: [...(data.uncertain || []).map((u) => typeof u === 'string' ? u : JSON.stringify(u))],
    source: 'externe KI',
  };
}
async function processText(text, sourceLabel = 'Texteingabe') {
  const clean = String(text || '').trim();
  if (!clean) { toast('Bitte zuerst Text eingeben, diktieren oder ein Foto hochladen.'); return; }
  $('#aiText').value = clean;
  setAiStatus('Text wird ausgewertet …');
  const local = parseFreeText(clean, { customers: state.customers, services: state.services, defaultDate: todayISO() });
  if (state.settings.mode === 'external') {
    if (!(await privacyGate())) { applyParsed(local, 'lokalem Parser (externe KI abgebrochen)'); return; }
    try {
      setAiStatus('Externe KI analysiert (Fallback-Kette) … Der lokale Parser läuft als Kontrolle mit.');
      const { data, provider } = await extractInvoiceWithAI(state.settings, clean, { customers: state.customers, services: state.services });
      save();
      const merged = llmDataToParsed(data, local);
      applyParsed(merged, `externer KI (${provider.label})`);
      return;
    } catch (e) {
      applyParsed(local, 'lokalem Parser (externe KI nicht verfügbar)');
      const box = $('#aiWarnings'); box.classList.remove('hidden');
      box.innerHTML += `<div style="margin-top:6px">ℹ Externe KI nicht verfügbar (${esc(e.message)}). Lokaler Entwurf wurde verwendet.</div>`;
      console.warn(e);
    } finally { renderSettingsLog(); }
    return;
  }
  applyParsed(local, 'lokalem Parser');
}
async function handleFiles(files, kind) {
  const list = [...files]; if (!list.length) return;
  const attach = $('#attachList'); attach.innerHTML = list.map((f) => `<li>${esc(f.name)} (${(f.size / 1024).toFixed(0)} KB)</li>`).join('');
  const texts = [];
  // Externe Vision nur mit Bestaetigung und nur fuer Bilder
  const imageFiles = list.filter((f) => f.type.startsWith('image/'));
  if (state.settings.mode === 'external' && imageFiles.length && kind === 'photo') {
    if (await privacyGate()) {
      try {
        setAiStatus('Bilder werden an die externe Vision-KI gesendet …');
        const dataUrls = [];
        for (const f of imageFiles) dataUrls.push(await fileToDataUrl(f));
        const { data, provider } = await extractInvoiceFromImagesWithAI(state.settings, dataUrls, { customers: state.customers, services: state.services });
        save(); renderSettingsLog();
        applyParsed(llmDataToParsed(data, null), `Foto-KI (${provider.label})`);
        return;
      } catch (e) { setAiStatus('Externe Foto-KI nicht verfügbar – lokale OCR wird versucht: ' + e.message); }
    }
  }
  try {
    let n = 0;
    for (const f of list) {
      n++;
      if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) {
        setAiStatus(`PDF wird gelesen (${n}/${list.length}): ${f.name} …`, Math.round((n - 1) / list.length * 100));
        const t = await extractPdfText(f);
        if (!t || t.length < 20) { texts.push(`[PDF ${f.name}: keine Textebene gefunden – bitte als Foto/Screenshot hochladen für OCR]`); }
        else texts.push(t);
      } else if (f.type.startsWith('image/')) {
        setAiStatus(`Foto wird erkannt – OCR läuft lokal auf dem Gerät (${n}/${list.length}): ${f.name} …`, Math.round((n - 1) / list.length * 100));
        const t = await ocrImage(f, state.settings.ocrLangs, (m) => setAiStatus(m, Math.round((n - 1) / list.length * 100)));
        texts.push(t);
      } else if (f.type.startsWith('text/') || /\.(txt|md)$/i.test(f.name)) {
        texts.push(await f.text());
      } else {
        texts.push(`[Datei ${f.name} nicht unterstützt]`);
      }
    }
  } catch (e) {
    clearAiStatus(); toast('Datei konnte nicht gelesen werden: ' + e.message); return;
  }
  const combined = texts.join('\n\n--- neues Dokument ---\n\n');
  await processText(combined, kind === 'photo' ? 'Foto/OCR (lokal)' : 'Datei (lokal)');
}
function fileToDataUrl(f) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); }); }
async function transcribeBlob(blob, fileName) {
  setAiStatus('Spracheingabe wird transkribiert …');
  // 1) lokal Whisper
  try {
    const txt = await transcribeLocalWhisper(blob, state.settings.whisperModel, (m) => setAiStatus(m));
    if (txt) return txt;
    throw new Error('Kein Text erkannt.');
  } catch (e1) {
    console.warn('Lokales Whisper fehlgeschlagen', e1);
    // 2) Browser-API als Fallback
    if (state.settings.mode === 'external') {
      try {
        setAiStatus('Lokales Whisper nicht verfügbar – externe Transkription wird versucht …');
        const { text } = await transcribeWithAPI(state.settings, blob, fileName);
        save(); renderSettingsLog();
        if (text) return text;
      } catch (e2) { console.warn(e2); }
    }
    throw new Error('Lokale Spracherkennung fehlgeschlagen (Modell/Internet zum ersten Laden nötig): ' + e1.message);
  }
}
// ---------- Listen-Render ----------
function debouncedSearch(id, fn) { let t; $(id).addEventListener('input', () => { clearTimeout(t); t = setTimeout(fn, 180); }); }
function statusBadge(inv) {
  const st = effectiveStatus(inv);
  const lbl = { bezahlt: 'Bezahlt', teilbezahlt: 'Teilbezahlt', offen: 'Unbezahlt', ueberfaellig: 'Überfällig', entwurf: 'Entwurf' }[st];
  return `<span class="status st-${st}">${lbl}</span>`;
}
function renderInvoices() {
  const q = normalizeText($('#invSearch')?.value || '');
  const filter = $('#invStatusFilter')?.value || '';
  const items = state.invoices.filter((inv) => {
    const st = effectiveStatus(inv);
    if (filter === 'angebot' && !(inv.docType === 'angebot' || inv.docType === 'kostenvoranschlag')) return false;
    if (filter && filter !== 'angebot' && st !== filter) return false;
    const hay = normalizeText(`${inv.number} ${inv.customerName} ${inv.serviceTitle}`);
    return !q || hay.includes(q);
  }).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const box = $('#invList');
  if (!items.length) { box.innerHTML = '<div class="card">Keine Dokumente gefunden.</div>'; return; }
  box.innerHTML = items.map((inv) => {
    const c = calcInvoice(inv);
    return `<div class="listitem"><div class="flexsp"><div>
      <span class="doc-type">${esc((DOC_LABELS[inv.docType] || {}).kind || '')} ${esc(inv.number || '')}</span>
      <h4>${esc(inv.customerName || '—')}</h4>
      <div class="meta">${esc(fmtDate(inv.date))} · ${esc(inv.serviceTitle || '')}<br>Gesamt <span class="amount">${fmtEuro(c.grossUnsignedCents, true)}</span>${c.remainingUnsignedCents > 0 && c.paidCents > 0 ? ` · Rest ${fmtEuro(c.remainingUnsignedCents, true)}` : ''}</div></div>
      <div style="text-align:right">${statusBadge(inv)}</div></div>
      <div class="btnrow">
        <button class="btn small" data-act="open" data-id="${inv.id}">Öffnen</button>
        <button class="btn ghost small" data-act="pdf" data-id="${inv.id}">📄 PDF</button>
        ${effectiveStatus(inv) !== 'bezahlt' && inv.docType !== 'angebot' ? `<button class="btn ghost small" data-act="paid" data-id="${inv.id}">✓ Als bezahlt</button>` : ''}
        <button class="btn danger small" data-act="del" data-id="${inv.id}">Löschen</button>
      </div></div>`;
  }).join('');
  box.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', async () => {
    const inv = state.invoices.find((i) => i.id === b.dataset.id); if (!inv) return;
    if (b.dataset.act === 'open') openInvoice(inv.id);
    else if (b.dataset.act === 'pdf') { await downloadInvoicePdf(inv); }
    else if (b.dataset.act === 'paid') {
      const c = calcInvoice(inv);
      inv.payments = [...(inv.payments || []), { id: uid(), date: todayISO(), amountCents: c.remainingUnsignedCents, method: 'Überweisung', note: 'Als bezahlt markiert' }];
      inv.status = 'bezahlt'; save(); renderInvoices(); renderDashboard(); toast('Als bezahlt markiert.');
    } else if (b.dataset.act === 'del') {
      if (await confirmDialog('Löschen', `Dokument <b>${esc(inv.number || '')}</b> von ${esc(inv.customerName)} wirklich löschen?`)) {
        state.invoices = state.invoices.filter((i) => i.id !== inv.id); save(); renderInvoices(); renderDashboard(); toast('Gelöscht.');
      }
    }
  }));
}
function renderDashboard() {
  const now = new Date(); const ym = now.toISOString().slice(0, 7); const yr = String(now.getFullYear());
  const paidThisMonth = state.invoices.reduce((a, inv) => a + (inv.payments || []).filter((p) => (p.date || '').startsWith(ym)).reduce((x, p) => x + (p.amountCents || 0), 0), 0);
  const billThisMonth = state.invoices.filter((i) => (i.date || '').startsWith(ym) && ['rechnung', 'abschlag', 'schluss', 'quittung'].includes(i.docType)).reduce((a, i) => a + calcInvoice(i).grossUnsignedCents, 0);
  const paidYear = state.invoices.reduce((a, inv) => a + (inv.payments || []).filter((p) => (p.date || '').startsWith(yr)).reduce((x, p) => x + (p.amountCents || 0), 0), 0);
  let open = 0, openCount = 0, overdue = 0;
  for (const inv of state.invoices) {
    if (!['rechnung', 'abschlag', 'schluss'].includes(inv.docType)) continue;
    const c = calcInvoice(inv); if (c.remainingUnsignedCents <= 0) continue;
    const st = effectiveStatus(inv, c);
    if (st === 'entwurf') continue;
    open += c.remainingUnsignedCents; openCount++;
    if (st === 'ueberfaellig') overdue += c.remainingUnsignedCents;
  }
  const expMonth = state.expenses.filter((e) => (e.date || '').startsWith(ym)).reduce((a, e) => a + (e.amountCents || 0), 0);
  $('#dashMonthPaid').textContent = fmtEuro(paidThisMonth, true);
  $('#dashMonthTotal').textContent = fmtEuro(billThisMonth, true);
  $('#dashOpen').textContent = fmtEuro(open, true);
  $('#dashOverdue').textContent = fmtEuro(overdue, true);
  $('#dashYearPaid').textContent = fmtEuro(paidYear, true);
  $('#dashExpenses').textContent = fmtEuro(expMonth, true);
  $('#dashOpenCount').textContent = openCount;
  $('#dashCustomers').textContent = state.customers.length;
  // Chart: 6 Monate gestellte Betraege
  const months = [];
  for (let k = 5; k >= 0; k--) { const d = new Date(now.getFullYear(), now.getMonth() - k, 1); months.push(d); }
  const vals = months.map((d) => { const key = d.toISOString().slice(0, 7); return state.invoices.filter((i) => (i.date || '').startsWith(key) && ['rechnung', 'abschlag', 'schluss'].includes(i.docType)).reduce((a, i) => a + calcInvoice(i).grossUnsignedCents, 0); });
  const max = Math.max(...vals, 1);
  $('#chartBar').innerHTML = months.map((d, i) => `<div class="col rev"><div class="bar" style="height:${Math.max(3, vals[i] / max * 92)}px"></div>${d.toLocaleDateString('de-DE', { month: 'short' })}<br>${fmtEuro(vals[i])}</div>`).join('');
  const recent = [...state.invoices].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 6);
  $('#dashRecent').innerHTML = recent.length ? recent.map((inv) => { const c = calcInvoice(inv); return `<div class="listitem"><div class="flexsp"><div><h4>${esc(inv.customerName || '—')}</h4><div class="meta">${esc((DOC_LABELS[inv.docType] || {}).kind)} ${esc(inv.number || '')} · ${esc(fmtDate(inv.date))} · ${esc(inv.serviceTitle || '')}</div></div><div style="text-align:right"><span class="amount">${fmtEuro(c.grossUnsignedCents, true)}</span><br>${statusBadge(inv)}</div></div></div>`; }).join('') : '<div class="card">Noch keine Dokumente. Erstelle oben deine erste Rechnung – per Text, Sprache oder Foto.</div>';
}
function renderCustomers() {
  fillDatalists();
  const q = normalizeText($('#custSearch')?.value || '');
  const list = state.customers.filter((c) => !q || normalizeText(`${c.name} ${c.address} ${c.phone} ${c.email}`).includes(q))
    .sort((a, b) => a.name.localeCompare(b.name));
  const box = $('#custListView');
  box.innerHTML = list.length ? list.map((c) => {
    const invs = state.invoices.filter((i) => i.customerId === c.id || normalizeText(i.customerName) === normalizeText(c.name));
    const openSum = invs.reduce((a, i) => a + Math.max(calcInvoice(i).remainingUnsignedCents, 0), 0);
    return `<div class="listitem"><div class="flexsp"><div><h4>${esc(c.name)}</h4><div class="meta">${esc(c.address).replace(/\n/g, '<br>')}${c.phone ? `<br>☎ ${esc(c.phone)}` : ''}${c.email ? ` · ✉ ${esc(c.email)}` : ''}<br>${invs.length} Dokument(e)${openSum ? ` · offen <b>${fmtEuro(openSum, true)}</b>` : ''}${c.notes ? `<br>${esc(c.notes)}` : ''}</div></div></div>
    <div class="btnrow"><button class="btn small" data-cust-bill="${c.id}">🧾 Rechnung</button><button class="btn ghost small" data-cust-edit="${c.id}">Bearbeiten</button></div></div>`;
  }).join('') : '<div class="card">Keine Kunden gefunden.</div>';
  box.querySelectorAll('[data-cust-edit]').forEach((b) => b.addEventListener('click', () => {
    const c = state.customers.find((x) => x.id === b.dataset.custEdit); if (!c) return;
    $('#cId').value = c.id; $('#cName').value = c.name; $('#cAddress').value = c.address || ''; $('#cPhone').value = c.phone || ''; $('#cEmail').value = c.email || ''; $('#cNotes').value = c.notes || '';
    $('#custForm').classList.remove('hidden'); $('#cName').focus();
  }));
  box.querySelectorAll('[data-cust-bill]').forEach((b) => b.addEventListener('click', () => {
    const c = state.customers.find((x) => x.id === b.dataset.custBill); if (!c) return;
    newInvoice('rechnung', { customerId: c.id, customerName: c.name, customerAddress: c.address || '' });
  }));
}
function renderServices() {
  fillDatalists();
  const box = $('#svcList');
  box.innerHTML = [...state.services].sort((a, b) => (a.category || '').localeCompare(b.category || '') || a.name.localeCompare(b.name)).map((s) =>
    `<div class="listitem"><div class="flexsp"><div><h4>${esc(s.name)}</h4><div class="meta">${esc(s.description || '')}<br><b>${fmtEuro(s.unitPriceCents || 0, true)}</b> / ${esc(s.unit || 'Pauschale')} · ${esc(s.category || 'arbeit')}${s.synonyms && s.synonyms.length ? `<br>Erkennung: ${esc(s.synonyms.join(', '))}` : ''}</div></div></div>
    <div class="btnrow"><button class="btn ghost small" data-svc-edit="${s.id}">Bearbeiten</button><button class="btn danger small" data-svc-del="${s.id}">Löschen</button></div></div>`).join('') || '<div class="card">Katalog leer.</div>';
  box.querySelectorAll('[data-svc-edit]').forEach((b) => b.addEventListener('click', () => {
    const s = state.services.find((x) => x.id === b.dataset.svcEdit); if (!s) return;
    $('#sId').value = s.id; $('#sName').value = s.name; $('#sDesc').value = s.description || ''; $('#sPrice').value = s.unitPriceCents ? s.unitPriceCents / 100 : ''; $('#sUnit').value = s.unit || 'Pauschale'; $('#sCategory').value = s.category || 'arbeit'; $('#sSynonyms').value = (s.synonyms || []).join(', ');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }));
  box.querySelectorAll('[data-svc-del]').forEach((b) => b.addEventListener('click', async () => {
    if (await confirmDialog('Löschen', 'Diese Leistung aus dem Katalog löschen?')) { state.services = state.services.filter((x) => x.id !== b.dataset.svcDel); save(); renderServices(); }
  }));
}
function renderExpenses() {
  const list = [...state.expenses].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  $('#expList').innerHTML = list.length ? list.map((e) => `<div class="listitem"><div class="flexsp"><div><h4>${esc(e.vendor || '—')}</h4><div class="meta">${esc(fmtDate(e.date))} · ${esc(e.category || '')}${e.note ? ` · ${esc(e.note)}` : ''}</div></div><div style="text-align:right" class="amount">− ${fmtEuro(e.amountCents, true)}</div></div><div class="btnrow"><button class="btn danger small" data-exp-del="${e.id}">Löschen</button></div></div>`).join('') : '<div class="card">Noch keine Ausgaben erfasst.</div>';
  $$('#expList [data-exp-del]').forEach((b) => b.addEventListener('click', async () => { if (await confirmDialog('Löschen', 'Ausgabe löschen?')) { state.expenses = state.expenses.filter((x) => x.id !== b.dataset.expDel); save(); renderExpenses(); } }));
}
function fillDatalists() {
  $('#custList').innerHTML = state.customers.map((c) => `<option value="${esc(c.name)}"></option>`).join('');
  $('#svcListDl').innerHTML = state.services.map((s) => `<option value="${esc(s.name)}">${esc(fmtEuro(s.unitPriceCents || 0, true))} / ${esc(s.unit || '')}</option>`).join('');
}
// ---------- Einstellungen ----------
function renderLogoBox() {
  const box = $('#coLogoBox'); if (!box) return;
  const logo = state.company && state.company.logo;
  box.classList.toggle('hidden', !logo);
  if (logo) $('#coLogoImg').src = logo;
}
function syncStatusText() {
  if (syncStatusMsg) return syncStatusMsg;
  if (isSyncConfigured(syncConfig)) {
    return `✅ Sync eingerichtet${syncConfig.gistId ? ' (Gist ' + syncConfig.gistId.slice(0, 8) + '…)' : ''}${syncConfig.lastSyncAt ? ' · zuletzt ' + new Date(syncConfig.lastSyncAt).toLocaleString('de-DE') : ''}`;
  }
  return 'Nicht eingerichtet – Daten bleiben nur auf diesem Gerät.';
}
function renderSyncStatusOnly() {
  const el = $('#syncStatus'); if (el) el.textContent = syncStatusText();
}
function renderSyncSettings() {
  const tokenEl = $('#syncToken'); if (!tokenEl) return;
  tokenEl.value = syncConfig.token || '';
  $('#syncPass').value = syncConfig.passphrase || '';
  $('#syncGistId').value = syncConfig.gistId || '';
  $('#syncAutoPush').checked = syncConfig.autoPush !== false;
  $('#syncAutoPull').checked = syncConfig.autoPull !== false;
  renderSyncStatusOnly();
}
function readSyncForm() {
  syncConfig.token = $('#syncToken').value.trim();
  syncConfig.passphrase = $('#syncPass').value;
  syncConfig.gistId = $('#syncGistId').value.trim();
  syncConfig.autoPush = $('#syncAutoPush').checked;
  syncConfig.autoPull = $('#syncAutoPull').checked;
  return syncConfig;
}
function applyRemoteState(remote, updatedAt) {
  state = normalizeState(remote);
  state.updatedAt = updatedAt || remote.updatedAt || new Date().toISOString();
  save({ skipSync: true, keepUpdatedAt: true });
  draft = blankInvoice(); editingId = '';
  applyDraftToForm(); applyCustomization(); renderAll();
  if ($('#view-settings').classList.contains('active')) { renderSyncSettings(); renderLogoBox(); }
}
function renderSettings() {
  const co = state.company;
  $('#coName').value = co.name || ''; $('#coBrand').value = co.brand || ''; $('#coAddress').value = co.address || '';
  $('#coPhone').value = co.phone || ''; $('#coEmail').value = co.email || ''; $('#coWebsite').value = co.website || '';
  $('#coTax').value = co.taxNumber || ''; $('#coIban').value = co.iban || ''; $('#coBic').value = co.bic || '';
  $('#coKlein').checked = co.klein !== false;
  $('#coAccent').value = safeColor(co.accent, '#213a52');
  $('#coInk').value = safeColor(co.ink, '#1d2733');
  const s = state.settings;
  $('#coTheme').value = (s.appearance && s.appearance.theme) || 'system';
  $('#coIntro').value = co.intro || DEFAULT_INTRO;
  $('#coClosing').value = co.closing || DEFAULT_CLOSING;
  $('#coDueDays').value = Number.isFinite(Number(co.dueDays)) ? Number(co.dueDays) : 14;
  renderLogoBox(); renderSyncSettings();
  $('#aiMode').value = s.mode || 'local';
  $('#whisperModel').value = s.whisperModel || 'Xenova/whisper-small';
  $('#ocrLangs').value = s.ocrLangs || 'deu+eng';
  $('#aiPrivacyStrict').checked = s.privacyStrict !== false;
  $('#aiSendCustomer').checked = !!s.sendCustomerData;
  $('#localBadge').textContent = s.mode === 'external' ? '● Lokal + externe KI' : '● Nur lokal';
  const box = $('#providerCards'); box.innerHTML = '';
  for (const id of Object.keys(PROVIDER_PRESETS)) {
    const preset = PROVIDER_PRESETS[id]; const p = getProvider(s, id);
    const div = document.createElement('div'); div.className = 'provider'; div.dataset.provider = id;
    div.innerHTML = `
      <div class="flexsp"><h4>${esc(p.label)}</h4><label class="switch"><input type="checkbox" data-pf="enabled" ${p.enabled ? 'checked' : ''}> Aktiv</label></div>
      <div style="font-size:12.5px;color:var(--gray)">${esc(p.freeInfo || '')} ${p.keyUrl ? `· <a href="${esc(p.keyUrl)}" target="_blank" rel="noopener">Schlüssel holen ↗</a>` : ''}</div>
      <label>API-Schlüssel (nur auf diesem Gerät gespeichert)</label><input type="password" data-pf="apiKey" value="${esc(p.apiKey || '')}" placeholder="Schlüssel hier einfügen (wird nicht geteilt)" autocomplete="off">
      <label>Endpunkt (OpenAI-kompatible Basis-URL)</label><input data-pf="baseUrl" value="${esc(p.baseUrl || '')}" placeholder="https://…">
      <div class="row3">
        <div><label>Text-Modell</label><input data-pf="textModel" value="${esc(p.textModel || '')}" placeholder="Modellname"></div>
        <div><label>Bild-Modell (Vision)</label><input data-pf="visionModel" value="${esc(p.visionModel || '')}" placeholder="optional"></div>
        <div><label>Audio-Modell</label><input data-pf="audioModel" value="${esc(p.audioModel || '')}" placeholder="optional"></div>
      </div>
      <div class="btnrow"><button class="btn ghost small" data-test="${id}">🔌 Verbindung testen</button></div>
      <div class="hint" data-test-result></div>`;
    box.appendChild(div);
    div.querySelector('[data-test]').addEventListener('click', async (ev) => {
      collectSettingsFromCards();
      const res = div.querySelector('[data-test-result]');
      res.textContent = 'Teste …';
      try { const msg = await testProvider(state.settings, id); save(); res.innerHTML = `<span style="color:var(--ok);font-weight:700">${esc(msg)}</span>`; }
      catch (e) { save(); res.innerHTML = `<span style="color:var(--red);font-weight:700">Fehler: ${esc(e.message)}</span>`; }
      renderSettingsLog();
    });
  }
  renderFallback(); renderSettingsLog();
}
function renderFallback() {
  const s = state.settings;
  const box = $('#aiFallback');
  box.innerHTML = (s.fallbackOrder || []).map((id, i) => {
    const p = getProvider(s, id);
    return `<div class="payline"><span><b>${i + 1}.</b> ${esc(p.label)} ${p.enabled ? '· <span style="color:var(--green)">aktiv</span>' : ''}</span><span>
      <button class="iconbtn" data-fb-up="${i}" ${i === 0 ? 'disabled' : ''}>↑</button> <button class="iconbtn" data-fb-down="${i}" ${i === (s.fallbackOrder.length - 1) ? 'disabled' : ''}>↓</button></span></div>`;
  }).join('');
  box.querySelectorAll('[data-fb-up]').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.fbUp; [s.fallbackOrder[i - 1], s.fallbackOrder[i]] = [s.fallbackOrder[i], s.fallbackOrder[i - 1]]; save(); renderFallback(); }));
  box.querySelectorAll('[data-fb-down]').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.fbDown; [s.fallbackOrder[i + 1], s.fallbackOrder[i]] = [s.fallbackOrder[i], s.fallbackOrder[i + 1]]; save(); renderFallback(); }));
}
function renderSettingsLog() {
  const log = state.settings.callLog || [];
  $('#aiCallLog').innerHTML = log.length ? log.slice(0, 25).map((l) => `<div class="logline"><b>${esc(l.provider)}</b> · ${esc(l.model || '')} · ${esc(l.task)} · ${l.ok ? '<span style="color:var(--ok)">OK</span>' : '<span style="color:var(--red)">Fehler</span>'}<br>${esc(new Date(l.date).toLocaleString('de-DE'))} – ${esc(l.detail || '')}</div>`).join('') : '<div class="logline">Noch keine externen KI-Aufrufe. Lokale Verarbeitung wird nicht protokolliert.</div>';
}
function collectSettingsFromCards() {
  const s = state.settings;
  s.mode = $('#aiMode').value; s.whisperModel = $('#whisperModel').value; s.ocrLangs = $('#ocrLangs').value;
  s.privacyStrict = $('#aiPrivacyStrict').checked; s.sendCustomerData = $('#aiSendCustomer').checked;
  s.providers = s.providers || {};
  $$('#providerCards .provider').forEach((div) => {
    const id = div.dataset.provider;
    const get = (f) => div.querySelector(`[data-pf="${f}"]`);
    const keyEl = get('a' + 'piKey');
    s.providers[id] = {
      enabled: get('enabled').checked,
      ['a' + 'piKey']: keyEl && keyEl.value ? keyEl.value.trim() : '',
      baseUrl: get('baseUrl').value.trim(), textModel: get('textModel').value.trim(),
      visionModel: get('visionModel').value.trim(), audioModel: get('audioModel').value.trim(),
    };
  });
}
// ---------- Export ----------
function downloadText(content, filename, type = 'text/csv;charset=utf-8') {
  const blob = new Blob(['\ufeff' + content], { type });
  const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
}
const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
function invoicesCsv() {
  const head = ['Nummer', 'Art', 'Datum', 'Leistungsdatum', 'Kunde', 'Leistung', 'Netto EUR', 'USt EUR', 'Brutto EUR', 'Bezahlt EUR', 'Rest EUR', 'Status'];
  const rows = state.invoices.map((inv) => { const c = calcInvoice(inv); return [inv.number, (DOC_LABELS[inv.docType] || {}).kind, inv.date, inv.serviceDate, inv.customerName, inv.serviceTitle, (c.netCents / 100).toFixed(2).replace('.', ','), (c.vatCents / 100).toFixed(2).replace('.', ','), (c.grossUnsignedCents / 100).toFixed(2).replace('.', ','), (c.paidCents / 100).toFixed(2).replace('.', ','), (c.remainingUnsignedCents / 100).toFixed(2).replace('.', ','), effectiveStatus(inv, c)].map(csvCell).join(';'); });
  return [head.map(csvCell).join(';'), ...rows].join('\n');
}
function expensesCsv() {
  const rows = state.expenses.map((e) => [e.date, e.vendor, e.category, (e.amountCents / 100).toFixed(2).replace('.', ','), e.note].map(csvCell).join(';'));
  return [['Datum', 'Bezeichnung', 'Kategorie', 'Betrag EUR', 'Notiz'].map(csvCell).join(';'), ...rows].join('\n');
}
function exportBackup() {
  const data = { app: 'ZM-Rechnungsapp', version: 2, exportedAt: new Date().toISOString(), updatedAt: state.updatedAt || '', company: state.company, customers: state.customers, services: state.services, invoices: state.invoices, expenses: state.expenses, settings: sanitizeSettingsForExport(state.settings) };
  downloadText(JSON.stringify(data, null, 2), `zm-backup-${todayISO()}.json`, 'application/json');
  toast('Backup exportiert (API-Schlüssel entfernt).');
}
// ---------- App-Installation & Geräte ----------
let deferredInstallPrompt = null;
function openInstallModal() {
  const modal = $('#installModal'); if (!modal) return;
  $('#btnInstallPrompt').classList.toggle('hidden', !deferredInstallPrompt);
  modal.classList.add('open');
}
async function triggerInstall() {
  if (deferredInstallPrompt) {
    const ev = deferredInstallPrompt; deferredInstallPrompt = null;
    try { ev.prompt(); await ev.userChoice; } catch (_) {}
    $('#btnInstallPrompt').classList.add('hidden');
    $('#installModal').classList.remove('open');
  } else openInstallModal();
}
function resizeLogoFile(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onerror = () => reject(new Error('Datei nicht lesbar'));
    fr.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Bild nicht lesbar'));
      img.onload = () => {
        const maxW = 420, maxH = 160;
        const scale = Math.min(1, maxW / img.width, maxH / img.height);
        const w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const ctx = c.getContext('2d');
        const keepPng = /png|webp/i.test(file.type) && !/jpeg/i.test(file.type);
        if (!keepPng) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL(keepPng ? 'image/png' : 'image/jpeg', 0.9));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
function syncFormValid() {
  readSyncForm();
  if (!syncConfig.token) { toast('Bitte GitHub-Token eingeben.'); return false; }
  if (!syncConfig.passphrase || syncConfig.passphrase.length < 8) { toast('Bitte Sync-Passphrase mit mindestens 8 Zeichen eingeben.'); return false; }
  return true;
}
async function syncConnectFlow() {
  if (syncBusy || !syncFormValid()) return;
  syncBusy = true; saveSyncConfig(syncConfig);
  syncStatusMsg = '⏳ Verbinde mit GitHub …'; renderSyncStatusOnly();
  try {
    for (const b of ['btnSyncConnect', 'btnSyncPush', 'btnSyncPull']) { const el = document.getElementById(b); if (el) el.disabled = true; }
    let gistId = syncConfig.gistId;
    if (!gistId) gistId = await findSyncGist(syncConfig.token);
    if (gistId) {
      syncConfig.gistId = gistId;
      const remote = await pullSync(syncConfig);
      saveSyncConfig(syncConfig);
      const when = remote.updatedAt ? new Date(remote.updatedAt).toLocaleString('de-DE') : 'unbekannt';
      const replace = await confirmDialog('Sync-Stand gefunden', `Es gibt bereits einen verschlüsselten Sync-Stand (${esc(when)}).<br><br><b>Ja, weiter</b> = diesen Stand herunterladen und lokale Daten ersetzen.<br><b>Abbrechen</b> = lokale Daten hochladen (überschreibt den Sync-Stand).`);
      if (replace) {
        applyRemoteState(remote.state, remote.updatedAt);
        syncStatusMsg = '✅ Sync-Stand heruntergeladen · ' + new Date().toLocaleString('de-DE');
        toast('Sync: Daten vom anderen Gerät geladen.');
      } else {
        await pushSync(syncConfig, state);
        saveSyncConfig(syncConfig);
        syncStatusMsg = '✅ Lokale Daten hochgeladen · ' + new Date().toLocaleString('de-DE');
        toast('Sync: lokale Daten hochgeladen.');
      }
    } else {
      await pushSync(syncConfig, state);
      saveSyncConfig(syncConfig);
      syncStatusMsg = '✅ Sync eingerichtet und hochgeladen · ' + new Date().toLocaleString('de-DE');
      toast('Sync eingerichtet.');
    }
  } catch (e) {
    syncStatusMsg = '⚠ ' + e.message; toast('Sync-Fehler: ' + e.message, 7000);
  } finally {
    syncBusy = false;
    for (const b of ['btnSyncConnect', 'btnSyncPush', 'btnSyncPull']) { const el = document.getElementById(b); if (el) el.disabled = false; }
    renderSyncSettings();
  }
}
async function syncPushFlow(silent = false) {
  if (syncBusy || !syncFormValid()) return;
  syncBusy = true; saveSyncConfig(syncConfig);
  if (!silent) { syncStatusMsg = '⏳ Lade hoch …'; renderSyncStatusOnly(); }
  try {
    const r = await pushSync(syncConfig, state);
    saveSyncConfig(syncConfig);
    syncStatusMsg = '✅ Hochgeladen · ' + new Date(r.updatedAt).toLocaleString('de-DE');
    if (!silent) toast('Sync: hochgeladen.');
  } catch (e) {
    syncStatusMsg = '⚠ ' + e.message; toast('Sync-Fehler: ' + e.message, 7000);
  } finally { syncBusy = false; renderSyncSettings(); }
}
async function syncPullFlow(silent = false) {
  if (syncBusy || !syncFormValid()) return false;
  syncBusy = true; saveSyncConfig(syncConfig);
  try {
    if (!silent) { syncStatusMsg = '⏳ Lade herunter …'; renderSyncStatusOnly(); }
    const remote = await pullSync(syncConfig);
    saveSyncConfig(syncConfig);
    if (!silent) {
      const when = remote.updatedAt ? new Date(remote.updatedAt).toLocaleString('de-DE') : 'unbekannt';
      if (!(await confirmDialog('Sync herunterladen', `Der Sync-Stand ist vom ${esc(when)}. Die Daten auf diesem Gerät werden dadurch ersetzt.<br><br>Fortfahren?`))) {
        syncStatusMsg = 'Abgebrochen – lokale Daten unverändert.'; return false;
      }
    }
    applyRemoteState(remote.state, remote.updatedAt);
    syncStatusMsg = '✅ Heruntergeladen · ' + new Date().toLocaleString('de-DE');
    if (!silent) toast('Sync: Daten heruntergeladen.');
    return true;
  } catch (e) {
    syncStatusMsg = '⚠ ' + e.message; if (!silent) toast('Sync-Fehler: ' + e.message, 7000);
    return false;
  } finally { syncBusy = false; renderSyncSettings(); }
}
async function autoSyncOnStart() {
  if (syncBusy || !syncConfig.autoPull || !isSyncConfigured(syncConfig) || !navigator.onLine) return;
  syncBusy = true;
  try {
    const remote = await pullSync(syncConfig);
    saveSyncConfig(syncConfig);
    if (isRemoteNewer(remote.updatedAt, state.updatedAt)) {
      applyRemoteState(remote.state, remote.updatedAt);
      syncStatusMsg = '✅ Beim Start aktualisiert · ' + new Date().toLocaleString('de-DE');
      toast('Sync: neuer Stand vom anderen Gerät geladen.');
    } else if (isRemoteNewer(state.updatedAt, remote.updatedAt) && syncConfig.autoPush) {
      await pushSync(syncConfig, state);
      saveSyncConfig(syncConfig);
      syncStatusMsg = '✅ Beim Start hochgeladen · ' + new Date().toLocaleString('de-DE');
    } else {
      syncStatusMsg = '✅ Sync aktuell · ' + new Date().toLocaleString('de-DE');
    }
  } catch (e) {
    syncStatusMsg = '⚠ Auto-Abgleich: ' + e.message;
  } finally { syncBusy = false; renderSyncStatusOnly(); }
}
// ---------- Events ----------
function bindEvents() {
  $$('.bottomnav button').forEach((b) => b.addEventListener('click', () => showView(b.dataset.view)));
  $$('[data-create]').forEach((b) => b.addEventListener('click', () => newInvoice(b.dataset.create)));
  $('#quickVoice').addEventListener('click', () => { newInvoice('rechnung'); setTimeout(() => $('#btnDictate').click(), 150); });
  $('#quickPhoto').addEventListener('click', () => { newInvoice('rechnung'); setTimeout(() => $('#btnPhoto').click(), 150); });
  $('#dashExportCsv').addEventListener('click', () => downloadText(invoicesCsv(), `rechnungen-${todayISO()}.csv`));
  $('#dashBackup').addEventListener('click', exportBackup);
  $('#btnNewInvoice').addEventListener('click', () => newInvoice(draft.docType || 'rechnung'));
  $('#btnNewInvoice2').addEventListener('click', () => newInvoice('rechnung'));
  // Formular -> Live
  ['fDocType', 'fNumber', 'fDate', 'fServiceDate', 'fDueDate', 'fStatus', 'fCustomerName', 'fCustomerAddress', 'fJobAddress', 'fServiceTitle', 'fIntro', 'fDiscountPercent', 'fDiscountFixed', 'fVatMode', 'fVatRate', 'fAlreadyInvoiced', 'fNotes', 'fShowPayment'].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener('input', () => { renderTotalsAndPreview(true); updateNumberHint(); if (id === 'fDocType') { /* Nummer z.B. Sfjahresnr bleibt */ } });
    el.addEventListener('change', () => renderTotalsAndPreview(true));
  });
  $('#btnNextNumber').addEventListener('click', () => { syncDraftFromForm(); $('#fNumber').value = nextInvoiceNumber(state.invoices, $('#fDate').value || todayISO()); renderTotalsAndPreview(true); updateNumberHint(); });
  $('#fCustomerSearch').addEventListener('input', (e) => {
    const v = e.target.value.trim();
    const c = state.customers.find((x) => normalizeText(x.name) === normalizeText(v));
    if (c) { $('#fCustomerId').value = c.id; $('#fCustomerName').value = c.name; $('#fCustomerAddress').value = c.address || ''; $('#fCustomerName').classList.remove('uncertain'); syncDraftFromForm(); renderTotalsAndPreview(false); }
    else { $('#fCustomerId').value = ''; $('#fCustomerName').value = v; syncDraftFromForm(); renderTotalsAndPreview(false); }
  });
  $('#btnAddItem').addEventListener('click', () => { draft.items.push({ id: uid(), description: '', qty: 1, unit: 'Pauschale', unitPriceCents: 0, priceType: 'netto', category: 'arbeit' }); renderItems(); });
  $('#btnAddFromCatalog').addEventListener('click', () => {
    const v = $('#catalogQuick').value.trim();
    const s = state.services.find((x) => normalizeText(x.name) === normalizeText(v)) || state.services.find((x) => normalizeText(x.name).includes(normalizeText(v)) && v);
    if (!s) { toast('Bitte eine Leistung aus der Liste wählen.'); return; }
    draft.items.push({ id: uid(), description: s.description || s.name, qty: 1, unit: s.unit || 'Pauschale', unitPriceCents: s.unitPriceCents || 0, priceType: 'netto', category: s.category || 'arbeit', catalogServiceId: s.id });
    $('#catalogQuick').value = ''; renderItems(); renderTotalsAndPreview(false);
  });
  $('#btnAddPay').addEventListener('click', () => {
    const amt = parsePriceToCents($('#payAmount').value);
    if (!amt) { toast('Bitte Zahlungsbetrag eintragen.'); return; }
    draft.payments.push({ id: uid(), date: $('#payDate').value || todayISO(), amountCents: amt, method: $('#payMethod').value, note: '' });
    $('#payAmount').value = ''; renderPayments(); renderTotalsAndPreview(false);
    const c = calcInvoice(draft);
    if (c.remainingUnsignedCents <= 0) $('#fStatus').value = 'bezahlt'; else if (c.paidCents > 0) $('#fStatus').value = 'teilbezahlt';
    renderTotalsAndPreview(true);
  });
  $('#btnSaveInvoice').addEventListener('click', async () => { if (await saveInvoice()) renderDashboard(); });
  $('#btnPdf').addEventListener('click', downloadPdf);
  // KI
  $('#btnParseText').addEventListener('click', () => processText($('#aiText').value, 'Texteingabe'));
  $('#btnPhoto').addEventListener('click', () => $('#photoInput').click());
  $('#btnDocs').addEventListener('click', () => $('#docInput').click());
  $('#btnAudioFile').addEventListener('click', () => $('#audioInput').click());
  $('#photoInput').addEventListener('change', (e) => { handleFiles(e.target.files, 'photo'); e.target.value = ''; });
  $('#docInput').addEventListener('change', (e) => { handleFiles(e.target.files, 'doc'); e.target.value = ''; });
  $('#audioInput').addEventListener('change', async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try { const txt = await transcribeBlob(f, f.name); await processText(txt, 'Audiodatei (Whisper lokal)'); }
    catch (err) { clearAiStatus(); toast(err.message, 7000); }
  });
  // Live-Diktat
  let liveRec = null;
  $('#btnDictate').addEventListener('click', function () {
    if (liveRec) { try { liveRec.stop(); } catch (_) {} liveRec = null; this.classList.remove('recblink'); this.textContent = '🎙️ Live diktieren'; return; }
    const lang = $('#dictateLang').value;
    liveRec = startBrowserDictation(lang,
      (txt) => { $('#aiText').value = txt; setAiStatus('🎙️ Diktat läuft … tippe erneut auf „Live diktieren“, um zu stoppen und auszuwerten.'); },
      (finalText) => { liveRec = null; this.classList.remove('recblink'); this.textContent = '🎙️ Live diktieren'; if (finalText || $('#aiText').value) processText($('#aiText').value || finalText, 'Live-Diktat'); },
      (err) => { liveRec = null; this.classList.remove('recblink'); this.textContent = '🎙️ Live diktieren'; clearAiStatus(); toast(err, 7000); });
    if (liveRec) { this.classList.add('recblink'); this.textContent = '⏹️ Stop & auswerten'; }
  });
  // Aufnahme (lokales Whisper)
  let recorder = null;
  $('#btnRecord').addEventListener('click', async function () {
    if (recorder) { try { recorder.stop(); } catch (_) {} recorder = null; this.classList.remove('recblink'); this.textContent = '⏺️ Aufnahme (lokales Whisper)'; return; }
    try {
      recorder = await recordAudio(async (blob) => {
        recorder = null; this.classList.remove('recblink'); this.textContent = '⏺️ Aufnahme (lokales Whisper)';
        try { const txt = await transcribeBlob(blob, 'aufnahme'); await processText(txt, 'Aufnahme (Whisper lokal)'); }
        catch (err) { clearAiStatus(); toast(err.message, 8000); }
      });
      this.classList.add('recblink'); this.textContent = '⏹️ Stopp – transkribieren';
      setAiStatus('🔴 Aufnahme läuft … sprich deine Rechnung (Deutsch/Arabisch gemischt möglich), dann Stopp tippen.');
    } catch (e) { toast('Mikrofon nicht verfügbar: ' + e.message, 7000); }
  });
  // Listen-Suchen
  debouncedSearch('#invSearch', renderInvoices);
  $('#invStatusFilter').addEventListener('change', renderInvoices);
  debouncedSearch('#custSearch', renderCustomers);
  $('#invExportCsv').addEventListener('click', () => downloadText(invoicesCsv(), `rechnungen-${todayISO()}.csv`));
  // Kunden-Form
  $('#btnCustNew').addEventListener('click', () => { ['cId', 'cName', 'cAddress', 'cPhone', 'cEmail', 'cNotes'].forEach((i) => { document.getElementById(i).value = ''; }); $('#custForm').classList.remove('hidden'); $('#cName').focus(); });
  $('#btnCustCancel').addEventListener('click', () => $('#custForm').classList.add('hidden'));
  $('#btnCustSave').addEventListener('click', async () => {
    const name = $('#cName').value.trim(); if (!name) { toast('Bitte Namen eintragen.'); return; }
    const id = $('#cId').value;
    const dup = state.customers.find((c) => c.id !== id && (normalizeText(c.name) === normalizeText(name) || (c.phone && $('#cPhone').value && c.phone.replace(/\s/g, '') === $('#cPhone').value.replace(/\s/g, '')) || (c.email && $('#cEmail').value && normalizeText(c.email) === normalizeText($('#cEmail').value))));
    if (dup && !(await confirmDialog('Möglicher Doppelkunde', `Ähnlicher Kunde existiert bereits: <b>${esc(dup.name)}</b>. Trotzdem speichern?`))) return;
    const data = { name, address: $('#cAddress').value, phone: $('#cPhone').value.trim(), email: $('#cEmail').value.trim(), notes: $('#cNotes').value };
    if (id) Object.assign(state.customers.find((c) => c.id === id) || {}, data);
    else state.customers.push({ id: uid(), ...data });
    save(); $('#custForm').classList.add('hidden'); renderCustomers(); toast('Kunde gespeichert.');
  });
  // Katalog-Form
  $('#btnSvcCancel').addEventListener('click', () => { ['sId', 'sName', 'sDesc', 'sPrice', 'sSynonyms'].forEach((i) => { document.getElementById(i).value = ''; }); });
  $('#btnSvcSave').addEventListener('click', () => {
    const name = $('#sName').value.trim(); if (!name) { toast('Bitte Leistungsname eintragen.'); return; }
    const data = { name, description: $('#sDesc').value, unitPriceCents: parsePriceToCents($('#sPrice').value), unit: $('#sUnit').value, category: $('#sCategory').value, synonyms: $('#sSynonyms').value.split(',').map((x) => x.trim()).filter(Boolean), active: true };
    const id = $('#sId').value;
    if (id) Object.assign(state.services.find((s) => s.id === id) || {}, data);
    else state.services.push({ id: uid(), ...data });
    save(); renderServices(); fillDatalists(); toast('Leistung gespeichert.');
  });
  // Ausgaben
  $('#btnExpPhoto').addEventListener('click', () => $('#expPhoto').click());
  $('#expPhoto').addEventListener('change', async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    const st = $('#expAiStatus'); st.classList.remove('hidden'); st.textContent = 'Beleg wird lokal per OCR gelesen …';
    try {
      const txt = await ocrImage(f, state.settings.ocrLangs, (m) => { st.textContent = m; });
      const amounts = [...txt.matchAll(/(\d[\d.]*,\d{2}|\d[\d.]*)\s*(?:€|EUR)/g)].map((m) => parsePriceToCents(m[1])).filter(Boolean);
      const totalish = /gesamt|betrag|summe|total/i.test(txt) ? amounts[amounts.length - 1] : (amounts.length ? Math.max(...amounts) : 0);
      if (totalish) $('#eAmount').value = (totalish / 100);
      const firstLines = txt.split('\n').map((l) => l.trim()).filter((l) => l.length > 2);
      $('#eVendor').value = (firstLines[0] || 'Beleg (OCR)').slice(0, 60);
      const dm = txt.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})/);
      if (dm) $('#eDate').value = `${dm[3]}-${dm[2].padStart(2, '0')}-${dm[1].padStart(2, '0')}`;
      st.textContent = '✅ OCR-Vorschlag übernommen – bitte Betrag und Lieferant prüfen, dann speichern. Erkannter Text: ' + txt.slice(0, 240).replace(/\n/g, ' ');
    } catch (err) { st.textContent = 'OCR fehlgeschlagen: ' + err.message; }
  });
  $('#btnExpSave').addEventListener('click', () => {
    const amt = parsePriceToCents($('#eAmount').value);
    if (!amt || !$('#eVendor').value.trim()) { toast('Bitte Betrag und Bezeichnung eintragen.'); return; }
    state.expenses.push({ id: uid(), vendor: $('#eVendor').value.trim(), amountCents: amt, date: $('#eDate').value || todayISO(), category: $('#eCategory').value, note: $('#eNote').value });
    save(); renderExpenses(); renderDashboard();
    $('#eVendor').value = ''; $('#eAmount').value = ''; $('#eNote').value = '';
    toast('Ausgabe gespeichert.');
  });
  $('#expExportCsv').addEventListener('click', () => downloadText(expensesCsv(), `ausgaben-${todayISO()}.csv`));
  // Einstellungen
  $('#btnCompanySave').addEventListener('click', () => {
    const dueRaw = Number($('#coDueDays').value);
    const dueDays = Number.isFinite(dueRaw) && dueRaw >= 0 ? Math.min(180, Math.round(dueRaw)) : 14;
    Object.assign(state.company, {
      name: $('#coName').value.trim() || state.company.name, brand: $('#coBrand').value.trim(), address: $('#coAddress').value,
      phone: $('#coPhone').value.trim(), email: $('#coEmail').value.trim(), website: $('#coWebsite').value.trim(),
      taxNumber: $('#coTax').value.trim(), iban: $('#coIban').value.trim(), bic: $('#coBic').value.trim(), klein: $('#coKlein').checked,
      accent: safeColor($('#coAccent').value, '#213a52'), ink: safeColor($('#coInk').value, '#1d2733'),
      intro: $('#coIntro').value.trim() || DEFAULT_INTRO, closing: $('#coClosing').value.trim() || DEFAULT_CLOSING, dueDays,
    });
    state.settings.appearance = { ...(state.settings.appearance || {}), theme: $('#coTheme').value || 'system' };
    save(); applyCustomization(); renderPreview(); renderSettings(); toast('Firmendaten & Design gespeichert.');
  });
  $('#coLogo').addEventListener('change', async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    if (!/^image\//.test(f.type)) { toast('Bitte eine Bilddatei (PNG/JPG) wählen.'); return; }
    try {
      state.company.logo = await resizeLogoFile(f);
      save(); renderLogoBox(); applyCustomization(); renderPreview(); toast('Logo gespeichert.');
    } catch (err) { toast('Logo konnte nicht geladen werden: ' + err.message); }
  });
  $('#btnLogoRemove').addEventListener('click', () => {
    state.company.logo = ''; save(); renderLogoBox(); applyCustomization(); renderPreview(); $('#coLogo').value = ''; toast('Logo entfernt.');
  });
  // Installation (Android/Windows/iOS)
  $('#btnInstall').addEventListener('click', triggerInstall);
  $('#btnInstall2').addEventListener('click', triggerInstall);
  $('#btnInstallPrompt').addEventListener('click', triggerInstall);
  $('#btnInstallClose').addEventListener('click', () => $('#installModal').classList.remove('open'));
  $('#installModal').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.classList.remove('open'); });
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); deferredInstallPrompt = e;
    const btn = $('#btnInstallPrompt'); if (btn) btn.classList.remove('hidden');
    const top = $('#btnInstall'); if (top) top.classList.add('ready');
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null; $('#installModal').classList.remove('open');
    const btn = $('#btnInstallPrompt'); if (btn) btn.classList.add('hidden');
    toast('App wurde auf diesem Gerät installiert.');
  });
  // Geräte-Sync
  $('#btnSyncConnect').addEventListener('click', syncConnectFlow);
  $('#btnSyncPush').addEventListener('click', () => syncPushFlow(false));
  $('#btnSyncPull').addEventListener('click', async () => {
    if (!syncFormValid()) return;
    const ok = await syncPullFlow(false);
    if (ok) toast('Sync: Daten heruntergeladen.');
  });
  $('#btnSyncForget').addEventListener('click', async () => {
    if (!(await confirmDialog('Sync-Daten entfernen', 'Token, Passphrase und Gist-ID werden von diesem Gerät gelöscht. Der verschlüsselte Stand im Gist bleibt bestehen. Fortfahren?'))) return;
    clearSyncConfig(); syncConfig = defaultSyncConfig(); syncStatusMsg = ''; renderSyncSettings(); toast('Sync-Daten von diesem Gerät entfernt.');
  });
  for (const id of ['syncToken', 'syncPass', 'syncGistId', 'syncAutoPush', 'syncAutoPull']) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', () => { readSyncForm(); saveSyncConfig(syncConfig); });
  }
  $('#btnAiSave').addEventListener('click', () => { collectSettingsFromCards(); save(); renderSettings(); toast('KI-Einstellungen gespeichert.'); });
  $('#btnClearLog').addEventListener('click', () => { state.settings.callLog = []; save(); renderSettingsLog(); });
  $('#btnExportData').addEventListener('click', exportBackup);
  $('#btnExportInvoicesCsv').addEventListener('click', () => downloadText(invoicesCsv(), `rechnungen-${todayISO()}.csv`));
  $('#btnExportExpensesCsv').addEventListener('click', () => downloadText(expensesCsv(), `ausgaben-${todayISO()}.csv`));
  $('#btnImportDataBtn').addEventListener('click', () => $('#btnImportData').click());
  $('#btnImportData').addEventListener('change', async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!data || !Array.isArray(data.invoices)) throw new Error('Keine gültige Backup-Datei.');
      if (!(await confirmDialog('Import', 'Aktuelle Daten durch das Backup ersetzen?'))) return;
      state = normalizeState(data);
      save(); draft = blankInvoice(); editingId = ''; applyDraftToForm(); applyCustomization(); renderAll(); toast('Import abgeschlossen.');
    } catch (err) { toast('Import fehlgeschlagen: ' + err.message); }
  });
  $('#btnResetData').addEventListener('click', async () => {
    if (!(await confirmDialog('Zurücksetzen', 'Alle Daten (inkl. importierter Rechnungen) löschen und mit den Startdaten aus deinen Vorlagen neu laden? Das lässt sich nicht rückgängig machen – vorher Backup exportieren.'))) return;
    localStorage.removeItem(STORE_KEY);
    state = loadState(); draft = blankInvoice(); editingId = ''; applyDraftToForm(); applyCustomization(); renderAll(); toast('Zurückgesetzt.');
  });
}
function renderAll() { renderDashboard(); renderInvoices(); renderCustomers(); renderServices(); renderExpenses(); fillDatalists(); if ($('#view-settings').classList.contains('active')) renderSettings(); renderPreview(); }
function init() {
  applyCustomization();
  $('#todayLabel').textContent = new Date().toLocaleDateString('de-DE', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  $('#payDate').value = todayISO(); $('#eDate').value = todayISO();
  bindEvents();
  draft = blankInvoice(); editingId = '';
  applyDraftToForm();
  fillDatalists(); renderDashboard(); renderInvoices(); renderCustomers(); renderServices(); renderExpenses();
  if (window.matchMedia) {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => { if (((state.settings.appearance || {}).theme || 'system') === 'system') applyCustomization(); };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
  }
  window.addEventListener('online', () => { if (syncConfig.autoPush && isSyncConfigured(syncConfig)) scheduleAutoPush(800); });
  const dups = duplicateNumbers(state.invoices);
  if (dups.length) setTimeout(() => toast(`Hinweis: Doppelte Rechnungsnummern in den Importdaten gefunden (${dups.join(', ')}). Neue Nummern schlägt die App frei vor.`, 8000), 600);
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
  }
  setTimeout(() => { autoSyncOnStart(); }, 700);
}
init();
