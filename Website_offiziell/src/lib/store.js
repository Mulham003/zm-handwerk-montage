// Lokales Daten-Backend: Alle Daten liegen im Browser (localStorage).
// Ersetzt das frühere Base44-Backend komplett – kein Server, keine SDK-Abhängigkeit.
// Hinweis: Buchungen und Inhalte sind pro Browser/Gerät gespeichert.
import { SERVICES } from "@/lib/services";
import { SITE_DEFAULTS } from "@/lib/siteDefaults";

const PREFIX = "zmhw_";

// Versionsnummer der mitgelieferten Startdaten (Seeds). Wird erhöht, sobald sich
// SERVICES oder SITE_DEFAULTS im Code ändern – bereits angelegte Browser-Daten
// werden dann automatisch auf den neuen Stand gesetzt (einmalige Migration).
// Achtung: Individuelle Admin-Änderungen an diesen Bereichen gehen dabei verloren.
export const DATA_VERSION = 5;

function makeId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}

function nowIso() {
  return new Date().toISOString();
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch (err) {
    // localStorage voll (z. B. große Bilder) – Fehler weiterreichen
    throw err;
  }
}

function readMeta() {
  return readJson("meta", {});
}

function writeMeta(meta) {
  writeJson("meta", meta);
}

/**
 * Eine "Collection" mit CRUD – Ein- und Ausgabe identisch zum früheren Base44-Entity-Pattern.
 * seed: Liste, die beim ersten Zugriff angelegt wird.
 * versioned: true → Seed wird automatisch aktualisiert, sobald DATA_VERSION im Code steigt.
 */
function collection(key, seed = [], versioned = false) {
  function all() {
    const value = readJson(key, null);
    const meta = readMeta();
    const stale = versioned && meta[key] !== DATA_VERSION;
    if (value === null || stale) {
      writeJson(key, seed);
      if (versioned) {
        meta[key] = DATA_VERSION;
        writeMeta(meta);
      }
      return seed;
    }
    return value;
  }

  function persist(list) {
    writeJson(key, list);
  }

  function list(sortField = "-created_date", limit = 100) {
    const items = [...all()];
    const desc = String(sortField).startsWith("-");
    const field = String(sortField).replace(/^-/, "") || "created_date";
    items.sort((a, b) => {
      const av = a[field] ?? "";
      const bv = b[field] ?? "";
      if (av === bv) return 0;
      const result = av > bv ? 1 : -1;
      return desc ? -result : result;
    });
    return items.slice(0, limit);
  }

  function create(data) {
    const item = {
      ...data,
      id: makeId(),
      created_date: nowIso(),
      updated_date: nowIso()
    };
    persist([...all(), item]);
    return item;
  }

  function update(id, data) {
    const items = all();
    const index = items.findIndex((x) => x.id === id);
    if (index === -1) throw new Error("Eintrag nicht gefunden.");
    const updated = { ...items[index], ...data, id, updated_date: nowIso() };
    items[index] = updated;
    persist(items);
    return updated;
  }

  function remove(id) {
    persist(all().filter((x) => x.id !== id));
  }

  function get(id) {
    return all().find((x) => x.id === id) || null;
  }

  function filter(predicate) {
    return all().filter(predicate);
  }

  return { all, list, create, update, remove, get, filter };
}

// Seeds
const SERVICES_SEED = SERVICES.map((s, i) => ({ ...s, id: "seed-service-" + (i + 1), created_date: nowIso(), updated_date: nowIso() }));
const SITE_CONTENT_SEED = [{ ...SITE_DEFAULTS, id: "seed-site-content", created_date: nowIso(), updated_date: nowIso() }];
// Bewertungen bewusst leer: echte Kundenbewertungen werden im Admin-Bereich angelegt,
// damit keine erfundenen Bewertungen auf der Website stehen.
const REVIEWS_SEED = [];

export const servicesStore = collection("services", SERVICES_SEED, true);
export const siteContentStore = collection("site_content", SITE_CONTENT_SEED, true);
export const reviewsStore = collection("reviews", REVIEWS_SEED);
export const bookingsStore = collection("bookings", []);
export const blockedSlotsStore = collection("blocked_slots", []);

/** Buchung anlegen – ersetzt die frühere Base44-Serverfunktion "SubmitBooking". */
export function createBooking(payload) {
  const { date, slot, ...rest } = payload;
  return bookingsStore.create({
    ...rest,
    appointment_date: date,
    slot_start: slot,
    appointment_time: slotLabelOf(slot),
    status: "pending",
    access_token: makeToken()
  });
}

function slotLabelOf(slot) {
  const [h, m] = String(slot).split(":").map(Number);
  const end = String(h + 2).padStart(2, "0") + ":" + String(m).padStart(2, "0");
  return `${slot}–${end}`;
}

function makeToken() {
  return (window.crypto?.randomUUID ? window.crypto.randomUUID() : makeId()).replace(/-/g, "");
}

export function findBookingByToken(token) {
  return bookingsStore.all().find((b) => b.access_token === token) || null;
}

/** Buchung per Kunden-Link stornieren (24-h-Regel), ersetzt "BookingSelfService". */
export function cancelBookingByToken(token) {
  const booking = findBookingByToken(token);
  if (!booking) throw new Error("Termin nicht gefunden.");
  if (booking.status === "cancelled") return { booking, lateCancel: false };
  const start = new Date(`${booking.appointment_date}T${booking.slot_start || "10:00"}:00`).getTime();
  const lateCancel = start - Date.now() < 24 * 60 * 60 * 1000;
  const updated = bookingsStore.update(booking.id, {
    status: "cancelled",
    cancellation_note: lateCancel
      ? "Vom Kunden storniert (unter 24 h – Ausfallgebühr 25 €)"
      : "Vom Kunden storniert"
  });
  return { booking: updated, lateCancel };
}

/** Admin-Operationen auf Terminen – ersetzt "AdminBookingOps" (ohne E-Mail-/Kalender-Versand). */
export const bookingOps = {
  cancelBooking(id, note) {
    return bookingsStore.update(id, {
      status: "cancelled",
      cancellation_note: note || "Vom Betrieb abgesagt"
    });
  },
  proposeDelay(id, minutes) {
    return bookingsStore.update(id, { status: "delay_proposed", delay_minutes: Number(minutes) || 0 });
  },
  proposeReschedule(id, date, slot) {
    return bookingsStore.update(id, {
      status: "reschedule_proposed",
      proposed_date: date,
      proposed_slot: slot,
      delay_minutes: 0
    });
  },
  setStatus(id, status) {
    if (!["pending", "confirmed", "completed", "cancelled"].includes(status)) {
      throw new Error("Ungültiger Status.");
    }
    return bookingsStore.update(id, { status });
  },
  block(date, scope, slot, reason) {
    const created = [];
    const dates = scope === "week" ? Array.from({ length: 7 }, (_, i) => addDays(date, i)) : [date];
    for (const d of dates) {
      created.push(blockedSlotsStore.create({ date: d, slot: scope === "slot" ? slot : "", reason: reason || "" }));
    }
    return created;
  },
  unblock(id) {
    blockedSlotsStore.remove(id);
  }
};

function addDays(dateStr, days) {
  const d = new Date(dateStr + "T12:00:00");
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

/** Verfügbarkeit für den öffentlichen Kalender – ersetzt "GetAvailability". */
export function getAvailability(fromDate, days) {
  const to = addDays(fromDate, days);
  const bookings = bookingsStore
    .all()
    .filter((b) => b.appointment_date >= fromDate && b.appointment_date <= to && b.status !== "cancelled")
    .map((b) => ({ date: b.appointment_date, slot: b.slot_start || "" }));
  const blocked = blockedSlotsStore
    .all()
    .filter((x) => x.date >= fromDate && x.date <= to);
  return {
    taken: bookings,
    blockedSlots: blocked.filter((x) => x.slot).map((x) => ({ date: x.date, slot: x.slot })),
    blockedDays: blocked.filter((x) => !x.slot).map((x) => x.date)
  };
}
