// Lokale KI, die direkt auf dem iPhone laeuft (kein Server, kein Schluessel noetig):
//  - Whisper (Transformers.js / ONNX, WASM) fuer Sprache -> Text (Deutsch/Arabisch, mehrsprachig)
//  - Tesseract.js (WASM) fuer OCR von Fotos/Screenshots
//  - PDF.js fuer die Textebene von PDFs
// Alles wird erst beim ersten Nutzen geladen (CDN) und danach vom Browser gecacht.
// Fallback: Browser-Spracherkennung (Apple) fuer Live-Diktat, wenn vorhanden.
let whisperPipeline = null;
let whisperModelUsed = '';
export async function transcribeLocalWhisper(audioBlob, model, onProgress) {
  const { pipeline, env } = await import('https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2');
  env.allowRemoteModels = true;
  if (!whisperPipeline || whisperModelUsed !== model) {
    onProgress && onProgress('Whisper-Modell wird geladen (einmalig, danach offline verfügbar) …');
    whisperPipeline = await pipeline('automatic-speech-recognition', model, {
      progress_callback: (p) => {
        if (p && p.status === 'progress' && p.file && p.progress != null) onProgress && onProgress(`Modell lädt: ${p.file} ${Math.round(p.progress)}%`);
      },
    });
    whisperModelUsed = model;
  }
  onProgress && onProgress('Audio wird entschlüsselt …');
  const audio = await decodeTo16kMono(audioBlob);
  onProgress && onProgress('Whisper transkribiert auf diesem Gerät … (kleine Modelle auf dem iPhone langsam, aber offline)');
  const out = await whisperPipeline(audio, { chunk_length_s: 30, stride_length_s: 5 });
  return ((out && out.text) || '').trim();
}
async function decodeTo16kMono(blob) {
  const buf = await blob.arrayBuffer();
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC();
  const decoded = await ctx.decodeAudioData(buf.slice(0));
  try { await ctx.close(); } catch (_) {}
  const targetRate = 16000;
  const length = Math.ceil(decoded.duration * targetRate);
  const offline = new OfflineAudioContext(1, length, targetRate);
  const src = offline.createBufferSource(); src.buffer = decoded; src.connect(offline.destination); src.start();
  const rendered = await offline.startRendering();
  return rendered.getChannelData(0);
}
/** Live-Diktat über die eingebaute Spracherkennung (iOS Safari: webkitSpeechRecognition). */
export function startBrowserDictation(lang, onResult, onEnd, onError) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { onError && onError('In diesem Browser ist keine Live-Spracherkennung verfügbar. Bitte Aufnahme-Button (Whisper lokal) oder eine Audiodatei nutzen.'); return null; }
  const rec = new SR();
  rec.lang = lang || 'de-DE';
  rec.interimResults = true; rec.continuous = true; rec.maxAlternatives = 1;
  let finalText = '';
  rec.onresult = (e) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) finalText += e.results[i][0].transcript + ' ';
      else interim += e.results[i][0].transcript;
    }
    onResult && onResult((finalText + interim).trim());
  };
  rec.onerror = (e) => onError && onError('Spracherkennung: ' + e.error);
  rec.onend = () => onEnd && onEnd(finalText.trim());
  rec.start();
  return rec;
}
export async function ocrImage(imageBlob, langs, onProgress) {
  onProgress && onProgress('OCR wird geladen …');
  const Tesseract = await import('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.0/dist/tesseract.min.js').catch(async () => {
    return await import('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.0');
  });
  const langStr = langs && langs.includes('ara') ? 'ara+deu+eng' : (langs || 'deu+eng');
  const worker = await Tesseract.createWorker(langStr, 1, {
    logger: (m) => { if (m.status === 'recognizing text' && m.progress != null) onProgress && onProgress(`Texterkennung ${Math.round(m.progress * 100)}% …`); },
  });
  try {
    const { data } = await worker.recognize(imageBlob);
    return (data && data.text) || '';
  } finally { try { await worker.terminate(); } catch (_) {} }
}
export async function extractPdfText(file) {
  const pdfjs = await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.2.174/build/pdf.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.2.174/build/pdf.worker.mjs';
  const buf = await file.arrayBuffer();
  const task = pdfjs.getDocument({ data: buf });
  const pdf = await task.promise;
  let text = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const tc = await page.getTextContent();
    text += tc.items.map((it) => ('str' in it ? it.str : '')).join(' ') + '\n';
  }
  return text.trim();
}
export async function recordAudio(onBlob) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mime = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/mpeg'].find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  const chunks = [];
  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
  rec.onstop = () => {
    stream.getTracks().forEach((t) => t.stop());
    const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
    onBlob(blob);
  };
  rec.start();
  return rec;
}
