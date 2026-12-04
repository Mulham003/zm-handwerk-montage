// Backup & Auto-Sync der Admin-KI: jede Website-Anpassung wird
//  1) lokal als Snapshot gespeichert (Rollback jederzeit, auch offline) und
//  2) bei gesetztem GitHub-Token automatisch in das Pages-Repo committet
//     (site-data.json + history/site-<timestamp>.json) – dadurch sehen ALLE
//     Besucher die Änderung, das Original-CMS bleibt statisch (kein Backend).
//
// Geschäftsdaten, die NIEMALS öffentlich gepusht werden: Buchungen/Termine
// (Kundendaten) bleiben ausschließlich im Admin-Browser (localStorage).
//
// Der Token liegt NUR im lokalen Admin-Browser (zmhw_git_token). Empfohlen:
// Fine-Grained PAT, Zugriff nur auf dieses Repo, Permission "Contents: Read/Write".
import { siteContentStore, servicesStore, reviewsStore, DATA_VERSION } from "@/lib/store";
import { loadPriceOverrides, savePriceOverrides } from "@/lib/pricing";
import { getThemeVars, saveThemeVars, applyStoredTheme } from "@/lib/theme";
import { notifyDataChanged } from "@/lib/aiTools";

const TOKEN_KEY = "zmhw_git_token";
const REPO_KEY = "zmhw_git_repo";
const VERSION_KEY = "zmhw_site_version";
const HISTORY_KEY = "zmhw_site_history";
const DEFAULT_REPO = "zm-handwerk-montage/zm-handwerk-und-montage.github.io";
const BRANCH = "main";
const API = "https://api.github.com";

/* ---------- Konfiguration ---------- */

function lsGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function lsSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore (Quota etc.)
  }
}
function lsDel(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export function hasToken() {
  const t = lsGet(TOKEN_KEY);
  return !!(t && t.length > 20);
}
export function setToken(token) {
  const t = String(token || "").trim();
  if (t) lsSet(TOKEN_KEY, t);
  return t;
}
export function clearToken() {
  lsDel(TOKEN_KEY);
}
export function getRepo() {
  return lsGet(REPO_KEY) || DEFAULT_REPO;
}
export function setRepo(repo) {
  const r = String(repo || "").trim().replace(/^https?:\/\/github\.com\//i, "").replace(/\.git$/i, "");
  if (r && r.includes("/")) lsSet(REPO_KEY, r);
  return getRepo();
}
export function remoteApplied() {
  return Number(lsGet(VERSION_KEY) || 0);
}
function markApplied(version) {
  lsSet(VERSION_KEY, String(Number(version) || Date.now()));
}

/** Token gegen /user prüfen → Login oder Wurf mit Klartext-Fehler. */
export async function testToken() {
  const token = lsGet(TOKEN_KEY);
  if (!token) {
    const e = new Error("Kein Token gespeichert.");
    e.code = "no-token";
    throw e;
  }
  let res;
  try {
    res = await fetch(`${API}/user`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" }
    });
  } catch {
    const e = new Error("Keine Netzwerkverbindung zu GitHub.");
    e.code = "network";
    throw e;
  }
  if (res.status === 401) {
    const e = new Error("Token ungültig oder abgelaufen.");
    e.code = "bad-token";
    throw e;
  }
  if (res.status === 403) {
    const e = new Error("Token ohne Berechtigung (Rate-Limit/Scope).");
    e.code = "forbidden";
    throw e;
  }
  if (!res.ok) {
    const e = new Error(`GitHub: HTTP ${res.status}`);
    e.code = "http";
    throw e;
  }
  const user = await res.json();
  return user.login || "";
}

/* ---------- Daten sammeln & schreiben ---------- */

function stripMeta(item) {
  if (!item || typeof item !== "object") return {};
  const { id, created_date, updated_date, access_token, ...rest } = item;
  return rest;
}

/** Öffentliche Website-Daten als Objekt (KEINE Buchungen/Kundendaten!). */
export function collectSiteData() {
  const contentItem = siteContentStore.all()[0] || null;
  return {
    content: stripMeta(contentItem),
    services: servicesStore.all().map((s) => ({ ...s })),
    reviews: reviewsStore.all().map((r) => ({ ...r })),
    priceOverrides: loadPriceOverrides(),
    theme: getThemeVars() // Design-Farben (leer/null = Standarddesign)
  };
}

/** Rohwerte direkt in die Collections schreiben (inkl. Marker gegen Seed-Reset). */
export function writeSiteData(data) {
  if (!data || typeof data !== "object") return;

  // Inhalte
  const current = siteContentStore.all()[0];
  if (current && data.content) {
    siteContentStore.update(current.id, { ...data.content });
  }

  // Services: Liste komplett ersetzen (IDs bleiben erhalten)
  if (Array.isArray(data.services)) {
    try {
      localStorage.setItem("zmhw_services", JSON.stringify(data.services));
    } catch {
      // ignore
    }
  }

  // Bewertungen komplett ersetzen
  if (Array.isArray(data.reviews)) {
    try {
      localStorage.setItem("zmhw_reviews", JSON.stringify(data.reviews));
    } catch {
      // ignore
    }
  }

  // Preis-Überschreibungen
  savePriceOverrides(data.priceOverrides || {});

  // Design-Farben (theme): Objekt = Palette anwenden & speichern; null = Standard
  if (typeof data.theme !== "undefined") {
    saveThemeVars(data.theme || null);
    applyStoredTheme();
  }

  // Seed-Reset-Marker auf aktuelle DATA_VERSION ziehen, damit beim nächsten
  // Deploy mit erhöhter Version die gepushten Daten nicht überschrieben werden.
  try {
    const meta = JSON.parse(localStorage.getItem("zmhw_meta") || "{}") || {};
    for (const key of ["site_content", "services", "reviews"]) meta[key] = DATA_VERSION;
    localStorage.setItem("zmhw_meta", JSON.stringify(meta));
  } catch {
    // ignore
  }
  notifyDataChanged();
}

/** Snapshot in die lokale Versions-Historie (maximal 30 Einträge). */
export function snapshot(label, source = "ki") {
  const entry = { ts: Date.now(), label: String(label || "Änderung").slice(0, 90), source, data: collectSiteData() };
  let list = [];
  try {
    list = JSON.parse(lsGet(HISTORY_KEY) || "[]") || [];
  } catch {
    list = [];
  }
  list.push(entry);
  lsSet(HISTORY_KEY, JSON.stringify(list.slice(-30)));
  return entry.ts;
}

export function historyLocal() {
  let list = [];
  try {
    list = JSON.parse(lsGet(HISTORY_KEY) || "[]") || [];
  } catch {
    list = [];
  }
  return [...list].reverse();
}

/** Lokalen Snapshot anhand Timestamp anwenden. */
export function restoreSnapshot(ts) {
  const list = historyLocal();
  const e = list.find((x) => Number(x.ts) === Number(ts));
  if (!e) {
    const err = new Error("Snapshot nicht gefunden.");
    err.code = "not-found";
    throw err;
  }
  writeSiteData(e.data);
  return { label: e.label, version: e.ts };
}

/* ---------- GitHub Commits (Git Data API, atomar) ---------- */

function authHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json"
  };
}

async function ghFetch(token, path, init) {
  let res;
  try {
    res = await fetch(`${API}/repos/${getRepo()}${path}`, init ? { ...init, headers: authHeaders(token) } : { headers: authHeaders(token) });
  } catch {
    const e = new Error("Keine Netzwerkverbindung zu GitHub.");
    e.code = "network";
    throw e;
  }
  if (res.status === 401) {
    const e = new Error("Token ungültig oder abgelaufen.");
    e.code = "bad-token";
    throw e;
  }
  if (res.status === 403 || res.status === 404) {
    const e = new Error("Kein Schreibzugriff auf dieses Repo (Token-Scope/Repo/Branch prüfen).");
    e.code = "forbidden";
    throw e;
  }
  if (!res.ok) {
    const e = new Error(`GitHub: HTTP ${res.status}`);
    e.code = "http";
    throw e;
  }
  return res.status === 204 ? null : res.json();
}

/** Sequence: ref → commit → blobs → tree (base) → commit → ref-update. */
async function pushFiles(files, message) {
  const token = lsGet(TOKEN_KEY);
  if (!token) {
    const e = new Error("Kein GitHub-Token gespeichert.");
    e.code = "no-token";
    throw e;
  }
  const ref = await ghFetch(token, `/git/ref/heads/${BRANCH}`);
  const headSha = ref?.object?.sha;
  if (!headSha) {
    const e = new Error("Branch nicht gefunden (main).");
    e.code = "forbidden";
    throw e;
  }
  const commit = await ghFetch(token, `/git/commits/${headSha}`);
  const baseTree = commit?.tree?.sha;

  const tree = [];
  for (const file of files) {
    const blob = await ghFetch(token, "/git/blobs", {
      method: "POST",
      body: JSON.stringify({ content: file.content, encoding: "utf-8" })
    });
    tree.push({ path: file.path, mode: "100644", type: "blob", sha: blob.sha });
  }
  const newTree = await ghFetch(token, "/git/trees", {
    method: "POST",
    body: JSON.stringify({ base_tree: baseTree, tree })
  });
  const newCommit = await ghFetch(token, "/git/commits", {
    method: "POST",
    body: JSON.stringify({ message, tree: newTree.sha, parents: [headSha] })
  });
  await ghFetch(token, `/git/refs/heads/${BRANCH}`, {
    method: "PATCH",
    body: JSON.stringify({ sha: newCommit.sha, force: false })
  });
  return newCommit.sha;
}

/**
 * Daten auf GitHub committen: site-data.json (laden die Besucher) plus
 * eine History-Datei history/site-<ts>.json (Versionsverlauf im Repo).
 * Rückkehr: { sha, version }.
 */
export async function publish(label) {
  const ts = Date.now();
  const data = collectSiteData();
  const payload = {
    version: ts,
    exported_at: new Date().toISOString(),
    label: String(label || "Änderung").slice(0, 90),
    ...data
  };
  const json = JSON.stringify(payload, null, 2);
  const short = json.length < 100000 ? json : JSON.stringify(payload);
  const sha = await pushFiles(
    [
      { path: "site-data.json", content: short },
      { path: `history/site-${ts}.json`, content: json }
    ],
    `ZM Admin-KI: ${payload.label}`
  );
  markApplied(ts);
  return { sha, version: ts };
}

/** Versionsverlauf aus dem Repo (Ordner history/). */
export async function listGithubHistory() {
  const token = lsGet(TOKEN_KEY);
  if (!token) {
    const e = new Error("Kein GitHub-Token gespeichert.");
    e.code = "no-token";
    throw e;
  }
  const items = await ghFetch(token, `/contents/history?ref=${BRANCH}`);
  if (!Array.isArray(items)) return [];
  return items
    .filter((x) => /^site-\d+\.json$/.test(x.name || ""))
    .map((x) => ({ ts: Number(x.name.replace(/\D/g, "")), name: x.name }))
    .sort((a, b) => b.ts - a.ts)
    .slice(0, 20);
}

/** Snapshot aus dem Repo laden und anwenden (Rollback = neuer Commit danach!). */
export async function restoreFromGithub(ts) {
  const token = lsGet(TOKEN_KEY);
  if (!token) {
    const e = new Error("Kein GitHub-Token gespeichert.");
    e.code = "no-token";
    throw e;
  }
  const item = await ghFetch(token, `/contents/history/site-${ts}.json?ref=${BRANCH}`);
  const raw = item?.content
    ? decodeURIComponent(escape(atob(String(item.content).replace(/\n/g, ""))))
    : null;
  const data = raw ? JSON.parse(raw) : null;
  if (!data) {
    const e = new Error("Verlaufsdatei nicht lesbar.");
    e.code = "not-found";
    throw e;
  }
  writeSiteData(data);
  markApplied(data.version || ts);
  return { label: data.label || "GitHub-Verlauf", version: data.version || ts };
}

/**
 * Beim App-Start: gepushte öffentliche Daten einspielen (besonders für Besucher,
 * die die Admin-App nie öffnen). Läuft still, wenn es nichts Neues gibt.
 */
export async function applyRemoteOnBoot() {
  try {
    const res = await fetch(`/site-data.json?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return false;
    const data = await res.json();
    if (!data || !data.version) return false;
    if (Number(data.version) <= remoteApplied()) return false;
    writeSiteData(data);
    markApplied(data.version);
    return true;
  } catch {
    return false;
  }
}

/** Kurzinfo für »github status«. */
export function statusInfo() {
  return {
    token: hasToken(),
    repo: getRepo(),
    localVersions: historyLocal().length,
    appliedVersion: remoteApplied()
  };
}

/** Bequeme Kurzform für Chat-Antworten. */
export function repoShort() {
  return getRepo().split("/").pop() || getRepo();
}
