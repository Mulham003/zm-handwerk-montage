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
export const DATA_VERSION = 8;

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
// Bewertungen: nur echte 4- und 5-Sterne-Bewertungen von MyHammer mit echtem Text.
// <4 Sterne ignoriert, keine Fakes oder erfundene Einträge.
const REVIEWS_SEED = [
  {
    id: "review-myhammer-001",
    created_date: "2026-12-03T08:00:00Z",
    updated_date: "2026-12-03T08:00:00Z",
    name: "Philipp",
    location: "Berlin",
    rating: 5,
    text: "Schnell verfügbar und sehr gute zügige Arbeit.",
    service: "Allgemein",
    source: "MyHammer"
  },
  {
    id: "review-myhammer-002",
    created_date: "2026-12-03T08:00:00Z",
    updated_date: "2026-12-03T08:00:00Z",
    name: "Kiymet Yavuz",
    location: "Berlin",
    rating: 5,
    text: "Ich bin sehr zufrieden mit der geleisteten Arbeit! Die Schranktür im Flur war komplett gebrochen und wurde fachmännisch und zuverlässig repariert. Der Handwerker war äußerst pünktlich, freundlich und professionell. Er hat uns sehr gut beraten und die Arbeit zu unserer vollsten Zufriedenheit erledigt. Alles lief reibungslos und das Ergebnis ist hervorragend. Absolut empfehlenswert – vielen Dank für den tollen Service!",
    service: "Montage & Möbelaufbau",
    source: "MyHammer"
  },
  {
    id: "review-myhammer-003",
    created_date: "2026-11-24T08:00:00Z",
    updated_date: "2026-11-24T08:00:00Z",
    name: "Olaf",
    location: "Berlin",
    rating: 5,
    text: "War sehr freundlich, hat sehr gut gearbeitet und mich gut beraten. Hat gut geholfen, danke",
    service: "Allgemein",
    source: "MyHammer"
  },
  {
    id: "review-myhammer-004",
    created_date: "2026-11-22T08:00:00Z",
    updated_date: "2026-11-22T08:00:00Z",
    name: "Niebuhr",
    location: "Berlin",
    rating: 4,
    text: "Es ist ein freundlicher Zeitgenosse mit einer Menge Ahnung. Leider kam dieser Auftrag nicht zu Stande, da der Verursacher den Schaden selbst repariert hat. Jedoch werden wir für andere Projekte wieder Kontakt aufnehmen. Ich würde ihn Stand jetzt weiter empfehlen",
    service: "Allgemein",
    source: "MyHammer"
  },
  {
    id: "review-myhammer-005",
    created_date: "2026-11-10T08:00:00Z",
    updated_date: "2026-11-10T08:00:00Z",
    name: "Charles Yunck",
    location: "Berlin",
    rating: 4,
    text: "Gute Arbeit. Es gibt nur einen Punktabzug weil der Termin zwei mal verschoben wurde.",
    service: "Allgemein",
    source: "MyHammer"
  },
  {
    id: "review-myhammer-006",
    created_date: "2026-10-26T08:00:00Z",
    updated_date: "2026-10-26T08:00:00Z",
    name: "Angelique",
    location: "Berlin",
    rating: 5,
    text: "Ein wirklich sehr zuverlässiger, kompetenter und freundlicher Mensch!",
    service: "Allgemein",
    source: "MyHammer"
  },
  {
    id: "review-myhammer-007",
    created_date: "2026-10-14T08:00:00Z",
    updated_date: "2026-10-14T08:00:00Z",
    name: "Klaus-Peter",
    location: "Berlin",
    rating: 5,
    text: "alles zur Zufriedenheit erledigt. kompetente, saubere und schnelle Arbeit.",
    service: "Allgemein",
    source: "MyHammer"
  },
  {
    id: "review-myhammer-008",
    created_date: "2026-10-11T08:00:00Z",
    updated_date: "2026-10-11T08:00:00Z",
    name: "Susanne",
    location: "Berlin",
    rating: 5,
    text: "Sehr gute Arbeit Klare Weiterempfehlung!",
    service: "Allgemein",
    source: "MyHammer"
  },
  {
    id: "review-myhammer-009",
    created_date: "2026-10-09T08:00:00Z",
    updated_date: "2026-10-09T08:00:00Z",
    name: "Schrodi",
    location: "Potsdam",
    rating: 5,
    text: "Super engagiert und sehr ordentliche Ausführung ohne Schmutzentwicklung!",
    service: "Allgemein",
    source: "MyHammer"
  },
  {
    id: "review-myhammer-010",
    created_date: "2026-09-13T08:00:00Z",
    updated_date: "2026-09-13T08:00:00Z",
    name: "Ilya Martynov",
    location: "Berlin",
    rating: 5,
    text: "Problem wurde schnell und zuverlässig behoben. Sehr zufrieden!",
    service: "Allgemein",
    source: "MyHammer"
  },
  {
    id: "review-myhammer-011",
    created_date: "2026-09-09T08:00:00Z",
    updated_date: "2026-09-09T08:00:00Z",
    name: "Berthold Litfin",
    location: "Berlin",
    rating: 5,
    text: "Hat alles erledigt",
    service: "Allgemein",
    source: "MyHammer"
  },
  {
    id: "review-myhammer-012",
    created_date: "2026-09-07T08:00:00Z",
    updated_date: "2026-09-07T08:00:00Z",
    name: "Gerard Bökenkamp",
    location: "Berlin",
    rating: 5,
    text: "Sehr schnell und freundlich.",
    service: "Allgemein",
    source: "MyHammer"
  },
  {
    id: "review-myhammer-013",
    created_date: "2026-08-14T08:00:00Z",
    updated_date: "2026-08-14T08:00:00Z",
    name: "Veronika Winkler",
    location: "Berlin",
    rating: 5,
    text: "Sehr schnelle und professionelle Unterstützung! Immer wieder gerne!",
    service: "Allgemein",
    source: "MyHammer"
  },
  {
    id: "review-myhammer-014",
    created_date: "2026-08-13T08:00:00Z",
    updated_date: "2026-08-13T08:00:00Z",
    name: "Peter Sebastian",
    location: "Potsdam",
    rating: 5,
    text: "Alles sehr schnell und kompetent erledigt. Danke",
    service: "Allgemein",
    source: "MyHammer"
  },
  {
    id: "review-myhammer-015",
    created_date: "2026-08-13T08:00:00Z",
    updated_date: "2026-08-13T08:00:00Z",
    name: "Frank",
    location: "Berlin",
    rating: 5,
    text: "Sehr freundlich und kompetent. Durch einen Fehler meinerseits konnte der Auftrag nicht begonnen werden. Wird zu einem späteren Zeitpunkt auf jeden Fall nachgeholt. Nochmal Entschuldigung für meinen Fehler. Mfg",
    service: "Allgemein",
    source: "MyHammer"
  }
];

export const servicesStore = collection("services", SERVICES_SEED, true);
export const siteContentStore = collection("site_content", SITE_CONTENT_SEED, true);
export const reviewsStore = collection("reviews", REVIEWS_SEED, true);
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
