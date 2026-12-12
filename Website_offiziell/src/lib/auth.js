// Lokale Admin-Authentifizierung – ersetzt die Base44-Auth (Login/Register/Google).
// Das Admin-Passwort schützt nur den Verwaltungsbereich im selben Browser
// (Daten liegen im localStorage). Kein Server, keine Benutzerkonten.
//
// Sicherheits-Maßnahmen (statisch, ohne Server):
//  • Brute-Force-Schutz: max. 5 Fehlversuche in 10 Min → 10 Min Login-Sperre
//  • Session läuft nach 12 h endgültig ab (absolute)
//  • Session läuft nach 60 min Inaktivität ab (idle) – renewed bei Nutzung
//  • Eigenes Passwort pro Browser möglich (»Passwort ändern« im Admin):
//    gespeichert als gesalzener SHA-256-Hash mit 6000-facher Iteration
//  • /admin & /login sind noindex + blocked in robots.txt (nicht in Google)
import { createHash } from "@/lib/hash";

// Standard-Passwort: (privat – nur Zakaria kennt es, es steht NICHT hier im Code)
// Eigenes Passwort setzen: in einer Konsole/AI Ihrer Wahl
//   sha256("<NeuesPasswort>") berechnen und ADMIN_PASSWORD_HASH ersetzen.
// Einfacher Weg: ADMIN_PASSWORD unten setzen (Passwort steht dann im Code) und
// ADMIN_PASSWORD_HASH auf "" belassen. Besser: »Passwort«-Dialog im Admin nutzen
// (gespeichertes Eigen-Passwort ist per Gerät gesalzen+gestreckt und nie im Code).
export const ADMIN_PASSWORD = "";
export const ADMIN_PASSWORD_HASH = "b9dbc06644c523eb21df8df6c1f7b0c31b8960054d9dd808afeb2bc670486479";

const SESSION_KEY = "zmhw_admin_session";
const PW_OVERRIDE_KEY = "zmhw_admin_pw_override";
const FAILS_KEY = "zmhw_admin_fails";

const SESSION_HOURS = 12;          // absolute Obergrenze
const IDLE_MINUTES = 60;           // Ablauf bei Untätigkeit
const MAX_FAILS = 5;
const FAIL_WINDOW_MS = 10 * 60 * 1000;
const LOCK_MS = 10 * 60 * 1000;
const KDF_ROUNDS = 6000;

function sha256Hex(text) {
  return createHash("sha256").update(text).digest("hex");
}

/* ---------- gestreckter Passwort-Hash (salt + 6000 Iterationen) ---------- */

function stretchedHash(password, salt, rounds = KDF_ROUNDS) {
  let h = sha256Hex(`${salt}:${password}`);
  for (let i = 0; i < rounds; i++) h = sha256Hex(`${h}:${salt}:${i}`);
  return h;
}

function randomSalt() {
  try {
    const b = new Uint8Array(16);
    window.crypto.getRandomValues(b);
    return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  } catch {
    return String(Date.now()) + Math.random().toString(36).slice(2);
  }
}

/* eigenes Passwort (pro Browser) setzen – gegen verlorenes Standard-Passwort */
export function setAdminPassword(currentPassword, newPassword) {
  if (!verifyPassword(currentPassword)) return { ok: false, error: "wrong-current" };
  const pw = String(newPassword || "");
  if (pw.length < 8) return { ok: false, error: "too-short" };
  try {
    const salt = randomSalt();
    localStorage.setItem(PW_OVERRIDE_KEY, JSON.stringify({ salt, hash: stretchedHash(pw, salt) }));
    return { ok: true };
  } catch {
    return { ok: false, error: "storage" };
  }
}

export function hasPasswordOverride() {
  try {
    return Boolean(JSON.parse(localStorage.getItem(PW_OVERRIDE_KEY) || "null"));
  } catch {
    return false;
  }
}

function verifyPassword(password) {
  const ow = hasPasswordOverride() ? JSON.parse(localStorage.getItem(PW_OVERRIDE_KEY)) : null;
  if (ow?.salt && ow?.hash) return stretchedHash(password, ow.salt) === ow.hash;
  return Boolean(
    ADMIN_PASSWORD
      ? password === ADMIN_PASSWORD
      : ADMIN_PASSWORD_HASH && sha256Hex(password) === ADMIN_PASSWORD_HASH
  );
}

/* ---------- Brute-Force-Schutz ---------- */

function readFails() {
  try {
    const f = JSON.parse(localStorage.getItem(FAILS_KEY) || "null") || { count: 0, first: 0, lockUntil: 0 };
    if (f.first && Date.now() - f.first > FAIL_WINDOW_MS) return { count: 0, first: 0, lockUntil: f.lockUntil };
    return f;
  } catch {
    return { count: 0, first: 0, lockUntil: 0 };
  }
}

export function adminLockSeconds() {
  const lockUntil = readFails().lockUntil || 0;
  return Math.max(0, Math.ceil((lockUntil - Date.now()) / 1000));
}

export function failAttemptsLeft() {
  return Math.max(0, MAX_FAILS - readFails().count);
}

/** Deutsch + Arabisch: Was zeigt der Login nach Fehlversuch/Sperre? */
export function loginStatusMessage() {
  const lockS = adminLockSeconds();
  if (lockS > 0) {
    const min = Math.ceil(lockS / 60);
    return `Zu viele Fehlversuche – Login gesperrt für ${min} Minute${min === 1 ? "" : "n"}.\nمحاولات خاطئة كثيرة — الدخول مغلق لمدة ${min} دقيقة.`;
  }
  const left = failAttemptsLeft();
  if (left < MAX_FAILS) {
    return `Passwort falsch (${left} Versuch${left === 1 ? "" : "e"} übrig, danach Sperre).\nكلمة السر خاطئة (${left} محاولات متبقية ثم الإغلاق).`;
  }
  return `Passwort falsch.\nكلمة السر خاطئة.`;
}

/* ---------- Session (12 h absolut + 60 min Untätigkeit) ---------- */

function readSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null") || null;
  } catch {
    return null;
  }
}

export function isAdmin() {
  const s = readSession();
  if (!s || typeof s.until !== "number" || typeof s.active !== "number") return false;
  if (s.until < Date.now()) return false;
  return Date.now() - s.active < IDLE_MINUTES * 60 * 1000;
}

/** Nur-Prüfung: räumt abgelaufene Sessions weg, verlängert NICHT (für Intervall-Check). */
export function refreshAdminSession() {
  try {
    const s = readSession();
    if (!s) return false;
    if (typeof s.until !== "number" || s.until < Date.now()) {
      localStorage.removeItem(SESSION_KEY);
      return false;
    }
    if (Date.now() - s.active > IDLE_MINUTES * 60 * 1000) {
      localStorage.removeItem(SESSION_KEY);
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/** Verlängert die Inaktivitäts-Frist (bei echter Nutzeraktion wie Klick/Taste). */
export function touchAdminSession() {
  try {
    const s = readSession();
    if (!s) return false;
    s.active = Date.now();
    localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}

export function loginAdmin(password) {
  if (adminLockSeconds() > 0) return false;
  const ok = verifyPassword(String(password || ""));
  if (!ok) {
    try {
      let f = readFails();
      f.count += 1;
      f.first = f.first || Date.now();
      if (f.count >= MAX_FAILS) {
        f.lockUntil = Date.now() + LOCK_MS;
        f.count = 0;
        f.first = 0;
      }
      localStorage.setItem(FAILS_KEY, JSON.stringify(f));
    } catch {
      // ignore
    }
    return false;
  }
  try {
    localStorage.removeItem(FAILS_KEY);
    localStorage.setItem(SESSION_KEY, JSON.stringify({ active: Date.now(), until: Date.now() + SESSION_HOURS * 60 * 60 * 1000 }));
  } catch {
    // ignore
  }
  return true;
}

export function logoutAdmin() {
  localStorage.removeItem(SESSION_KEY);
}
