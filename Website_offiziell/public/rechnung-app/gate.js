// Auth-Gate für die Rechnungsapp (/rechnung-app/).
// Teilt die Admin-Session mit dem Admin-Bereich (/admin) über dieselben
// localStorage-Keys wie src/lib/auth.js:
//   zmhw_admin_session · zmhw_admin_pw_override · zmhw_admin_fails
// Ohne gültige Session wird die App hinter einem Passwort-Overlay verborgen
// (CSS-Klasse "gate-locked" auf <html>, bereits im HTML gesetzt).
//
// Hinweis: Reine Client-Security ohne Server – schützt vor Gelegenheitszugriffen,
// nicht gegen technisch versierte Nutzer mit DevTools-Zugriff am Gerät.

const SESSION_KEY = "zmhw_admin_session";
const PW_OVERRIDE_KEY = "zmhw_admin_pw_override";
const FAILS_KEY = "zmhw_admin_fails";

const SESSION_HOURS = 12;   // absolute Obergrenze
const IDLE_MINUTES = 60;    // Ablauf bei Untätigkeit
const MAX_FAILS = 5;
const FAIL_WINDOW_MS = 10 * 60 * 1000;
const LOCK_MS = 10 * 60 * 1000;
const KDF_ROUNDS = 6000;

// Standard-Passwort-Hash – Spiegel von ADMIN_PASSWORD_HASH in src/lib/auth.js.
// (Dort ist die Quelle; wird das Passwort dort geändert, muss dieser Wert mitgezogen werden.)
const ADMIN_PASSWORD_HASH = "b9dbc06644c523eb21df8df6c1f7b0c31b8960054d9dd808afeb2bc670486479";

/* ---------- Hash (Web Crypto, wie auth.js) ---------- */

function sha256Hex(text) {
  return crypto.subtle
    .digest("SHA-256", new TextEncoder().encode(text))
    .then((buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join(""));
}

async function stretchedHash(password, salt, rounds = KDF_ROUNDS) {
  let h = await sha256Hex(`${salt}:${password}`);
  for (let i = 0; i < rounds; i++) h = await sha256Hex(`${h}:${salt}:${i}`);
  return h;
}

/* ---------- Session & Brute-Force (identische Logik zu auth.js) ---------- */

function readSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || "null") || null;
  } catch {
    return null;
  }
}

function isAdmin() {
  const s = readSession();
  if (!s || typeof s.until !== "number" || typeof s.active !== "number") return false;
  if (s.until < Date.now()) return false;
  return Date.now() - s.active < IDLE_MINUTES * 60 * 1000;
}

/** Verlängert die Inaktivitäts-Frist (bei echter Nutzeraktion) – wie touchAdminSession(). */
function touchSession() {
  try {
    const s = readSession();
    if (!s || typeof s.until !== "number" || s.until < Date.now()) return;
    if (Date.now() - s.active >= IDLE_MINUTES * 60 * 1000) return;
    s.active = Date.now();
    localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  } catch {
    // ignore
  }
}

function readFails() {
  try {
    const f = JSON.parse(localStorage.getItem(FAILS_KEY) || "null") || { count: 0, first: 0, lockUntil: 0 };
    if (f.first && Date.now() - f.first > FAIL_WINDOW_MS) return { count: 0, first: 0, lockUntil: f.lockUntil };
    return f;
  } catch {
    return { count: 0, first: 0, lockUntil: 0 };
  }
}

function adminLockSeconds() {
  return Math.max(0, Math.ceil(((readFails().lockUntil || 0) - Date.now()) / 1000));
}

function failAttemptsLeft() {
  return Math.max(0, MAX_FAILS - readFails().count);
}

function recordFail() {
  try {
    const f = readFails();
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
}

async function verifyPassword(password) {
  // 1) Eigenes Passwort (per »Passwort ändern« im Admin gesetzt)
  const ow = JSON.parse(localStorage.getItem(PW_OVERRIDE_KEY) || "null");
  if (ow?.salt && ow?.hash) return (await stretchedHash(password, ow.salt)) === ow.hash;
  // 2) Standard-Passwort (gespiegelter Hash aus src/lib/auth.js)
  if (ADMIN_PASSWORD_HASH) return (await sha256Hex(password)) === ADMIN_PASSWORD_HASH;
  return false;
}

/* ---------- Gate-UI ---------- */

const GATE_STYLE = `
#gateOverlay{position:fixed;inset:0;z-index:100;background:rgba(20,30,40,.82);
  display:flex;align-items:center;justify-content:center;padding:18px}
#gateOverlay[hidden]{display:none}
.gate-card{background:var(--card,#fff);border-radius:var(--radius,14px);
  box-shadow:var(--shadow,0 2px 10px rgba(29,39,51,.25));padding:24px;max-width:400px;width:100%}
.gate-card h2{font-size:18px;margin:0 0 6px;color:var(--ink,#1d2733)}
.gate-desc{color:var(--gray,#66727e);font-size:13px;margin:0 0 14px}
.gate-card label{display:block;font-size:13px;color:var(--gray,#66727e);margin-bottom:4px}
#gatePw{width:100%;font-size:16px;padding:9px 10px;border:1px solid var(--line,#c6ccd2);border-radius:8px}
#gateError{color:var(--red,#c9211e);font-size:13px;margin-top:8px;white-space:pre-line}
#gateLockInfo{color:var(--gray,#66727e);font-size:12px;margin-top:6px}
#gateSubmit{width:100%;margin-top:12px}
html.gate-locked main,html.gate-locked .bottomnav,html.gate-locked header{visibility:hidden}
`;

let gateEl = null;

function buildGate() {
  const style = document.createElement("style");
  style.textContent = GATE_STYLE;
  document.head.appendChild(style);

  const overlay = document.createElement("div");
  overlay.id = "gateOverlay";
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="gate-card">
      <h2>🔒 Admin-Zugang</h2>
      <p class="gate-desc">Diese Rechnungsapp ist passwortgeschützt. Bitte Admin-Passwort eingeben.</p>
      <label for="gatePw">Passwort</label>
      <input type="password" id="gatePw" placeholder="Passwort eingeben"
             autocomplete="current-password" maxlength="128">
      <div id="gateError" hidden></div>
      <div id="gateLockInfo" hidden></div>
      <button id="gateSubmit" class="btn green">Zugang freigeben</button>
    </div>`;
  document.body.insertBefore(overlay, document.body.firstChild);

  const input = overlay.querySelector("#gatePw");
  const submit = overlay.querySelector("#gateSubmit");
  const error = overlay.querySelector("#gateError");
  const lockInfo = overlay.querySelector("#gateLockInfo");

  const updateLockInfo = () => {
    const s = adminLockSeconds();
    if (s > 0) {
      const min = Math.ceil(s / 60);
      lockInfo.hidden = false;
      lockInfo.textContent = `Zu viele Fehlversuche – gesperrt für ${min} Minute${min === 1 ? "" : "n"}.\nمحاولات خاطئة كثيرة — مغلق لمدة ${min} دقيقة.`;
      submit.disabled = true;
    } else {
      lockInfo.hidden = true;
      submit.disabled = false;
    }
  };

  let pending = false;
  const doLogin = async () => {
    if (pending) return;
    if (adminLockSeconds() > 0) {
      updateLockInfo();
      input.value = "";
      return;
    }
    if (!window.crypto?.subtle) {
      error.hidden = false;
      error.textContent = "Sichere Verbindung erforderlich (HTTPS), um das Passwort zu prüfen.";
      return;
    }
    pending = true;
    submit.disabled = true;
    submit.textContent = "Prüfe …";
    try {
      if (await verifyPassword(String(input.value || ""))) {
        localStorage.setItem(
          SESSION_KEY,
          JSON.stringify({ active: Date.now(), until: Date.now() + SESSION_HOURS * 60 * 60 * 1000 })
        );
        localStorage.removeItem(FAILS_KEY);
        unlock();
        return;
      }
    } catch {
      error.hidden = false;
      error.textContent = "Anmeldung fehlgeschlagen. Bitte Browserspeicher zulassen und erneut versuchen.";
      return;
    } finally {
      pending = false;
      input.value = "";
      submit.textContent = "Zugang freigeben";
      updateLockInfo();
    }
    recordFail();
    input.value = "";
    input.focus();
    const left = failAttemptsLeft();
    error.hidden = false;
    error.textContent =
      left > 0 && left < MAX_FAILS
        ? `Passwort falsch (${left} Versuch${left === 1 ? "" : "e"} übrig, danach Sperre).\nكلمة السر خاطئة (${left} محاولات متبقية).`
        : "Passwort falsch.\nكلمة السر خاطئة.";
    updateLockInfo();
  };

  submit.addEventListener("click", doLogin);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      doLogin();
    }
  });

  setInterval(() => {
    if (!overlay.hidden && !pending && !lockInfo.hidden) updateLockInfo();
  }, 1000);
  return { show: () => { updateLockInfo(); overlay.hidden = false; input.focus(); }, hide: () => { error.hidden = true; input.value = ""; overlay.hidden = true; } };
}

/* ---------- Sperren / Freigeben ---------- */

function lockGate() {
  document.documentElement.classList.add("gate-locked");
  if (!gateEl) gateEl = buildGate();
  gateEl.show();
}

function unlock() {
  document.documentElement.classList.remove("gate-locked");
  if (gateEl) gateEl.hide();
}

/* ---------- Start ---------- */

if (isAdmin()) unlock();
else lockGate();
window.addEventListener("pointerdown", touchSession, { passive: true });
window.addEventListener("keydown", touchSession, { passive: true });

// Regelmäßig prüfen: Session abgelaufen (12 h / 60 min Untätigkeit) → wieder sperren
setInterval(() => {
  if (document.documentElement.classList.contains("gate-locked")) {
    if (isAdmin()) unlock(); // z. B. in anderem Tab eingeloggt
    return;
  }
  if (!isAdmin()) lockGate();
}, 30 * 1000);
