// Optionaler Ende-zu-Ende-verschlüsselter Geräte-Sync über einen privaten GitHub-Gist.
// Token + Passphrase bleiben ausschließlich lokal (separater localStorage-Schlüssel, nie im Backup).
export const SYNC_KEY = 'zm-rechnung-sync-config-v1';
export const SYNC_FILE = 'zm-rechnung-sync.json';
export const SYNC_DESC = 'ZM Rechnungsapp – verschlüsselter Geräte-Sync';
const PBKDF2_ITER = 200000;
const enc = new TextEncoder();
const dec = new TextDecoder();

export function defaultSyncConfig() {
  return { token: '', passphrase: '', gistId: '', autoPush: true, autoPull: true, lastSyncAt: '' };
}
export function loadSyncConfig(storage = globalThis.localStorage) {
  try {
    const raw = storage && storage.getItem(SYNC_KEY);
    if (raw) { const cfg = JSON.parse(raw); if (cfg && typeof cfg === 'object') return { ...defaultSyncConfig(), ...cfg }; }
  } catch (_) {}
  return defaultSyncConfig();
}
export function saveSyncConfig(cfg, storage = globalThis.localStorage) {
  try { storage.setItem(SYNC_KEY, JSON.stringify({ ...defaultSyncConfig(), ...cfg })); return true; } catch (_) { return false; }
}
export function clearSyncConfig(storage = globalThis.localStorage) {
  try { storage.removeItem(SYNC_KEY); } catch (_) {}
}
export function isSyncConfigured(cfg) { return !!(cfg && cfg.token && cfg.passphrase && cfg.gistId); }

function bytesToB64(bytes) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  return btoa(bin);
}
function b64ToBytes(text) {
  const bin = atob(String(text || ''));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function deriveKey(passphrase, salt, iterations) {
  const material = await crypto.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    material, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'],
  );
}

export async function encryptState(state, passphrase) {
  if (!passphrase || String(passphrase).length < 8) throw new Error('Die Sync-Passphrase muss mindestens 8 Zeichen lang sein.');
  const updatedAt = new Date().toISOString();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt, PBKDF2_ITER);
  const plain = JSON.stringify({ ...state, updatedAt });
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plain));
  return {
    v: 1, alg: 'AES-GCM', kdf: 'PBKDF2-SHA256', iter: PBKDF2_ITER, updatedAt,
    salt: bytesToB64(salt), iv: bytesToB64(iv), data: bytesToB64(new Uint8Array(cipher)),
  };
}

export async function decryptState(payload, passphrase) {
  if (!payload || payload.v !== 1 || !payload.salt || !payload.iv || !payload.data) throw new Error('Ungültige Sync-Datei.');
  try {
    const salt = b64ToBytes(payload.salt), iv = b64ToBytes(payload.iv);
    const key = await deriveKey(passphrase, salt, Number(payload.iter) || PBKDF2_ITER);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, b64ToBytes(payload.data));
    const state = JSON.parse(dec.decode(plain));
    if (!state || !Array.isArray(state.invoices)) throw new Error('Sync-Inhalt unvollständig.');
    return { state, updatedAt: payload.updatedAt || state.updatedAt || '' };
  } catch (e) {
    if (e && /Sync-Inhalt/.test(e.message)) throw e;
    throw new Error('Entschlüsselung fehlgeschlagen – Passphrase prüfen.');
  }
}

async function gh(token, method, path, body) {
  const res = await fetch('https://api.github.com' + path, {
    method,
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    let msg = `GitHub-Fehler ${res.status}`;
    try { const j = await res.json(); if (j && j.message) msg += ': ' + j.message; } catch (_) {}
    if (res.status === 401 || res.status === 403) msg += ' (Token/Rechte prüfen – benötigt Gists: Read and write)';
    const err = new Error(msg); err.status = res.status; throw err;
  }
  if (res.status === 204) return null;
  return res.json();
}

export async function findSyncGist(token) {
  const list = await gh(token, 'GET', '/gists?per_page=100');
  const gist = (Array.isArray(list) ? list : []).find((g) => g && g.files && g.files[SYNC_FILE]);
  return gist ? gist.id : '';
}

export async function pushSync(cfg, state) {
  if (!cfg || !cfg.token) throw new Error('Bitte GitHub-Token eingeben.');
  if (!cfg.passphrase || cfg.passphrase.length < 8) throw new Error('Bitte Sync-Passphrase (mindestens 8 Zeichen) eingeben.');
  const payload = await encryptState(state, cfg.passphrase);
  const files = { [SYNC_FILE]: { content: JSON.stringify(payload) } };
  if (!cfg.gistId) cfg.gistId = await findSyncGist(cfg.token);
  let gist = null;
  if (cfg.gistId) {
    try {
      gist = await gh(cfg.token, 'PATCH', '/gists/' + cfg.gistId, { description: SYNC_DESC, files });
    } catch (e) {
      if (e.status === 404) cfg.gistId = ''; else throw e;
    }
  }
  if (!cfg.gistId) {
    gist = await gh(cfg.token, 'POST', '/gists', { description: SYNC_DESC, public: false, files });
  }
  cfg.gistId = gist.id;
  cfg.lastSyncAt = new Date().toISOString();
  return { gistId: gist.id, updatedAt: payload.updatedAt };
}

export async function pullSync(cfg) {
  if (!cfg || !cfg.token) throw new Error('Bitte GitHub-Token eingeben.');
  if (!cfg.passphrase) throw new Error('Bitte Sync-Passphrase eingeben.');
  if (!cfg.gistId) cfg.gistId = await findSyncGist(cfg.token);
  if (!cfg.gistId) throw new Error('Kein Sync-Gist gefunden – zuerst auf einem Gerät „Verbinden & hochladen“ ausführen.');
  const gist = await gh(cfg.token, 'GET', '/gists/' + cfg.gistId);
  const file = gist && gist.files && gist.files[SYNC_FILE];
  if (!file || !file.content) throw new Error('Im Gist fehlt die Sync-Datei.');
  if (file.truncated) throw new Error('Sync-Datei ist zu groß für GitHub Gist (>1 MB). Bitte Logo verkleinern oder Backup nutzen.');
  let payload;
  try { payload = JSON.parse(file.content); } catch (_) { throw new Error('Sync-Datei im Gist ist beschädigt.'); }
  const { state, updatedAt } = await decryptState(payload, cfg.passphrase);
  cfg.lastSyncAt = new Date().toISOString();
  return { state, updatedAt };
}

export function isRemoteNewer(remoteUpdatedAt, localUpdatedAt) {
  if (!remoteUpdatedAt) return false;
  if (!localUpdatedAt) return true;
  return String(remoteUpdatedAt) > String(localUpdatedAt);
}
