// Zentraler KI-Provider-Manager.
// Grundprinzip: lokal zuerst. Externe Anbieter nur, wenn der Nutzer sie aktiviert hat
// und (bei sensiblen Daten) nach Hinweis/Bestätigung. API-Schlüssel liegen ausschliesslich
// im Speicher dieses Geräts (localStorage), werden nie in den Quellcode geschrieben
// und werden beim Daten-Export standardmässig entfernt.
export const PROVIDER_PRESETS = {
  groq: { id: 'groq', label: 'Groq (kostenloses Kontingent)', baseUrl: 'https://api.groq.com/openai/v1', textModel: 'llama-3.3-70b-versatile', visionModel: 'llama-3.2-90b-vision-preview', audioModel: 'whisper-large-v3-turbo', freeInfo: 'Hersteller bietet ein kostenloses API-Kontingent (Rate-Limits). Kein Zahlungsmittel für die reine Free-Nutzung nötig, Limits separat prüfen.', keyUrl: 'https://console.groq.com/keys' },
  gemini: { id: 'gemini', label: 'Google Gemini (AI Studio, kostenlos)', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', textModel: 'gemini-2.0-flash', visionModel: 'gemini-2.0-flash', audioModel: '', freeInfo: 'Über Google AI Studio mit kostenlosem Kontingent nutzbar (Limits je Modell unterschiedlich).', keyUrl: 'https://aistudio.google.com/apikey' },
  openrouter: { id: 'openrouter', label: 'OpenRouter (Free-Modelle)', baseUrl: 'https://openrouter.ai/api/v1', textModel: 'openrouter/free', visionModel: 'openrouter/free', audioModel: '', freeInfo: 'Mehrere Modelle mit „:free“-Kennzeichnung bzw. kostenlosem Kontingent verfügbar.', keyUrl: 'https://openrouter.ai/keys' },
  huggingface: { id: 'huggingface', label: 'Hugging Face Router', baseUrl: 'https://router.huggingface.co/v1', textModel: '', visionModel: '', audioModel: '', freeInfo: 'Schlüssel im HF-Profil (Access Tokens). Free-Kontingent begrenzt; Modellnamen einzutragen.', keyUrl: 'https://huggingface.co/settings/tokens' },
  openai: { id: 'openai', label: 'OpenAI (kostenpflichtig, optional)', baseUrl: 'https://api.openai.com/v1', textModel: 'gpt-4o-mini', visionModel: 'gpt-4o-mini', audioModel: 'whisper-1', freeInfo: 'Kein Free-Kontingent mehr für neue Accounts – nur nutzen, wenn du bewusst ein Guthaben einsetzt.', keyUrl: 'https://platform.openai.com/api-keys' },
  custom: { id: 'custom', label: 'Eigener OpenAI-kompatibler Endpunkt', baseUrl: '', textModel: '', visionModel: '', audioModel: '', freeInfo: 'Beliebiger Dienst mit OpenAI-kompatibler Chat-API (z. B. lokales Ollama im Netz, LM Studio).', keyUrl: '' },
};

export function defaultAISettings() {
  return {
    mode: 'local', // local | external
    privacyStrict: true, // Kundendaten vor externem Versand anonymisieren
    sendCustomerData: false, // nur nach expliziter Einwilligung
    allowExternalConfirmOnce: true,
    fallbackOrder: ['groq', 'gemini', 'openrouter', 'huggingface', 'openai', 'custom'],
    providers: {}, // id -> { apiKey, baseUrl, textModel, visionModel, audioModel, enabled }
    whisperModel: 'Xenova/whisper-small',
    ocrLangs: 'deu+eng',
    callLog: [], // {date, provider, model, task, ok, detail}
  };
}
export function getProvider(settings, id) {
  const preset = PROVIDER_PRESETS[id] || PROVIDER_PRESETS.custom;
  const saved = (settings.providers || {})[id] || {};
  return {
    id, label: preset.label, keyUrl: preset.keyUrl, freeInfo: preset.freeInfo,
    apiKey: saved.apiKey || '', enabled: saved.enabled !== false,
    baseUrl: (saved.baseUrl || preset.baseUrl || '').replace(/\/$/, ''),
    textModel: saved.textModel ?? preset.textModel,
    visionModel: saved.visionModel ?? preset.visionModel,
    audioModel: saved.audioModel ?? preset.audioModel,
  };
}
function logCall(settings, entry) {
  settings.callLog = [{ date: new Date().toISOString(), ...entry }, ...(settings.callLog || [])].slice(0, 60);
}
async function fetchJson(url, options) {
  const res = await fetch(url, options);
  const txt = await res.text();
  let json = null; try { json = JSON.parse(txt); } catch (_) {}
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(json && json.error && (json.error.message || json.error)) || txt.slice(0, 200)}`);
  return json;
}
/** Verbindungstest: GET /models (funktioniert bei den meisten OpenAI-kompatiblen Diensten) */
export async function testProvider(settings, id) {
  const p = getProvider(settings, id);
  if (!p.baseUrl) throw new Error('Kein Endpunkt eingetragen.');
  const headers = {}; if (p.apiKey) headers.Authorization = `Bearer ${p.apiKey}`;
  const json = await fetchJson(`${p.baseUrl}/models`, { headers });
  const n = Array.isArray(json && json.data) ? json.data.length : null;
  logCall(settings, { provider: id, model: '-', task: 'test', ok: true, detail: n != null ? `${n} Modelle sichtbar` : 'OK' });
  return n != null ? `Verbindung OK – ${n} Modelle gefunden.` : 'Verbindung OK.';
}
function extractJson(text) {
  if (!text) throw new Error('Leere Antwort des Anbieters.');
  const cleaned = String(text).replace(/```(?:json)?/gi, '').trim();
  const start = cleaned.indexOf('{'); const end = cleaned.lastIndexOf('}');
  if (start < 0 || end < 0) throw new Error('Antwort enthält kein JSON.');
  return JSON.parse(cleaned.slice(start, end + 1));
}
function redact(text, settings, ctx) {
  if (!settings.privacyStrict || settings.sendCustomerData) return text;
  let out = String(text || '');
  const names = (ctx.customers || []).map((c) => c.name).filter(Boolean);
  names.forEach((n, i) => { out = out.split(n).join(`[KUNDE${i + 1}]`); });
  out = out.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[E-MAIL]')
    .replace(/(\+49|0049|0)\s?[\d\s\/-]{6,}/g, '[TELEFON]')
    .replace(/DE\d{2}(?:\s?\d{4}){4}\s?\d{2}/g, '[IBAN]')
    .replace(/\b\d{5}\s+[A-ZÄÖÜ][\w\- ]+/g, '[ADRESSE]');
  return out;
}
const SYSTEM = `Du bist ein Assistent fuer Handwerk-Rechnungen (Deutschland, Kleinunternehmer §19 UStG).
Extrahiere aus dem Text/IPUT NUR Informationen, die wirklich genannt werden. Erfinde KEINE
Namen, Adressen, Preise, Leistungen oder Zahlungen. Fehlt etwas, lasse das Feld null/leer und
trage es unter "warnings" ein. Unsicheres unter "uncertain" (Feldname nennen).
Formuliere Leistungsbeschreibungen professionell und kurz. Unterscheide Arbeit, Material und Anfahrt.
Antworte AUSSCHLIESSLICH mit JSON:
{"customerName":string|null,"customerAddress":string|null,"serviceDate":"JJJJ-MM-DD"|null,
"serviceTitle":string|null,"items":[{"description":string,"quantity":number,"unit":string,
"unitPrice":number,"priceType":"netto"|"brutto","category":"arbeit"|"material"|"anfahrt"}],
"payments":[{"amount":number,"note":string}],"discountPercent":number,"notes":string,
"warnings":[string],"uncertain":[string]}`;
async function chatCompletion(p, messages, settings, task) {
  if (!p.baseUrl) throw new Error('Kein Endpunkt konfiguriert.');
  const model = task === 'vision' ? p.visionModel : p.textModel;
  if (!model) throw new Error('Kein Modell für diese Aufgabe eingetragen.');
  const headers = { 'Content-Type': 'application/json' };
  if (p.apiKey) headers.Authorization = `Bearer ${p.apiKey}`;
  const json = await fetchJson(`${p.baseUrl}/chat/completions`, {
    method: 'POST', headers,
    body: JSON.stringify({ model, messages, temperature: 0.1, response_format: { type: 'json_object' } }),
  });
  const content = json && json.choices && json.choices[0] && json.choices[0].message && json.choices[0].message.content;
  const usage = json && json.usage ? ` · Tokens in/out: ${json.usage.prompt_tokens}/${json.usage.completion_tokens}` : '';
  logCall(settings, { provider: p.id, model, task, ok: true, detail: usage || 'OK' });
  return extractJson(content);
}
/**
 * Text -> strukturierter Entwurf über den ersten verfügbaren Anbieter der Fallback-Kette.
 * Wirft, wenn keiner konfiguriert/verfügbar ist (Aufrufer fällt auf lokalen Parser zurück).
 */
export async function extractInvoiceWithAI(settings, text, ctx = {}) {
  const errors = [];
  for (const id of settings.fallbackOrder || []) {
    const p = getProvider(settings, id);
    if (!p.enabled || !p.baseUrl || !p.textModel) continue;
    try {
      const contextHint = ctx.services ? `\nBekannte Leistungskatalog-Einträge (Name = Preis): ${ctx.services.slice(0, 30).map((s) => `${s.name} = ${(s.unitPriceCents / 100).toFixed(2)} €`).join('; ')}` : '';
      const data = await chatCompletion(p, [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: redact(text, settings, ctx) + contextHint },
      ], settings, 'text');
      return { data, provider: p };
    } catch (e) { errors.push(`${p.label}: ${e.message}`); logCall(settings, { provider: id, model: p.textModel, task: 'text', ok: false, detail: e.message }); }
  }
  throw new Error(errors.length ? errors.join(' | ') : 'Kein externer Anbieter konfiguriert.');
}
/** Bilder (Data-URLs) direkt an ein Vision-Modell – nur bei Einwilligung/Aktivierung. */
export async function extractInvoiceFromImagesWithAI(settings, dataUrls, ctx = {}) {
  const errors = [];
  for (const id of settings.fallbackOrder || []) {
    const p = getProvider(settings, id);
    if (!p.enabled || !p.baseUrl || !p.visionModel) continue;
    try {
      const data = await chatCompletion(p, [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: [
          { type: 'text', text: 'Extrahiere aus diesen Bildern die Rechnungsdaten (siehe System-Regeln). Fehlendes kennzeichnen.' },
          ...dataUrls.map((u) => ({ type: 'image_url', image_url: { url: u } })),
        ] },
      ], settings, 'vision');
      return { data, provider: p };
    } catch (e) { errors.push(`${p.label}: ${e.message}`); logCall(settings, { provider: id, model: p.visionModel, task: 'vision', ok: false, detail: e.message }); }
  }
  throw new Error(errors.length ? errors.join(' | ') : 'Kein Vision-Anbieter konfiguriert.');
}
/** Audio-Datei an einen Transkriptions-Endpunkt (z. B. Groq/OpenAI Whisper) – optional. */
export async function transcribeWithAPI(settings, audioBlob, fileName = 'aufnahme.webm', language = '') {
  const errors = [];
  for (const id of settings.fallbackOrder || []) {
    const p = getProvider(settings, id);
    if (!p.enabled || !p.baseUrl || !p.audioModel) continue;
    try {
      const form = new FormData();
      form.append('file', audioBlob, fileName); form.append('model', p.audioModel);
      if (language) form.append('language', language);
      const headers = {}; if (p.apiKey) headers.Authorization = `Bearer ${p.apiKey}`;
      const json = await fetchJson(`${p.baseUrl}/audio/transcriptions`, { method: 'POST', headers, body: form });
      logCall(settings, { provider: id, model: p.audioModel, task: 'audio', ok: true, detail: 'Transkript erhalten' });
      return { text: (json && json.text) || '', provider: p };
    } catch (e) { errors.push(`${p.label}: ${e.message}`); logCall(settings, { provider: id, model: p.audioModel, task: 'audio', ok: false, detail: e.message }); }
  }
  throw new Error(errors.length ? errors.join(' | ') : 'Kein Audio-Anbieter konfiguriert.');
}
export function sanitizeSettingsForExport(settings) {
  const copy = JSON.parse(JSON.stringify(settings || {}));
  for (const k of Object.keys(copy.providers || {})) { if (copy.providers[k]) copy.providers[k].apiKey = ''; }
  return copy;
}
